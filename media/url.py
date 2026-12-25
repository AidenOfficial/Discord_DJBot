import copy
import gc
import threading
import logging
import os
import time
import hashlib
import traceback
from PIL import Image
import yt_dlp as youtube_dl
import glob
from io import BytesIO
from urllib.parse import urlparse
import base64
import html

from bot.discord_format import chat_text
from constants import tr_cli as tr
from media import artwork, bilibili, failure, same_song, song_name
import variables as var
from media.item import BaseItem, asked_by, item_builders, item_loaders, item_id_generators, ValidationFailedError, \
    PreparationFailedError, BlockedHereError, DownloadStopped, validation_guild
from bot.limits import limits_for
import util
from util import format_time

log = logging.getLogger("bot")


def url_item_builder(**kwargs):
    return URLItem(kwargs['url'])


def url_item_loader(_dict):
    return URLItem("", _dict)


def url_item_id_generator(**kwargs):
    return hashlib.md5(kwargs['url'].encode()).hexdigest()


item_builders['url'] = url_item_builder
item_loaders['url'] = url_item_loader
item_id_generators['url'] = url_item_id_generator


class URLItem(BaseItem):
    # prepare() 里"有没有人在下载"的检查和登记要一步完成
    _claim_lock = threading.Lock()

    def __init__(self, url, from_dict=None):
        self.validating_lock = threading.Lock()
        if from_dict is None:
            super().__init__()
            self.url = url if url[-1] != "/" else url[:-1]
            self.title = ""
            self.duration = 0
            self.id = hashlib.md5(url.encode()).hexdigest()
            self.path = var.tmp_folder + self.id
            self.thumbnail = ""
            self.keywords = ""
            self.artwork = ""
            self.artwork_done = False  # 曲库查过了(不管查没查到)
            self.artist = ""
            self.album = ""
            self.track = None  # 曲库里的正式歌名;None = 还没查过,'' = 查过但没匹配到
            self.shazam = ''  # 听歌识曲:'' = 不需要,'pending' = 等音频下载好,'done' = 试过了
            self.uploader = ''  # 频道 / UP 主
            self.recog = None  # 歌名是谁认的、有多可信(media/same_song.py)
            self.vid = same_song.vid_of(self.url)  # 哪个视频,不管链接怎么写
        else:
            super().__init__(from_dict)
            self.url = from_dict['url']
            self.duration = from_dict['duration']
            self.path = from_dict['path']
            self.title = from_dict['title']
            self.thumbnail = from_dict['thumbnail']
            # 高清封面来源(见 media/artwork.py)和匹配到的歌手/专辑;旧记录没有
            self.artwork = from_dict.get('artwork', '')
            self.artwork_done = from_dict.get('artwork_done', False)
            self.artist = from_dict.get('artist', '')
            self.album = from_dict.get('album', '')
            self.track = from_dict.get('track')
            self.shazam = from_dict.get('shazam')  # 旧记录没有(None):见 artwork._done
            self.uploader = from_dict.get('uploader', '')
            self.recog = from_dict.get('recog')
            self.vid = from_dict.get('vid') or same_song.vid_of(self.url)
            if not self.title:  # 以前没读信息就存下来的:重新校验,把歌名补上
                self.ready = 'pending'

        self.downloading = False
        self._preparing = False  # prepare() 已认领(可能还在校验,downloading 尚未置位)
        # Fraction in [0.0, 1.0] of the current download, updated by the
        # yt-dlp progress hook so other threads can report progress.
        self.progress = 0.0
        # Set by the player when a stream-while-downloading attempt failed
        # (e.g. a container that cannot be decoded before it is complete);
        # from then on this item waits for the full download.
        self.no_stream = False
        self.type = "url"
        # 准备进度(Web 界面的"还要等多久"用):
        #   pending -> fetching_info -> starting -> downloading -> ready / failed
        self.stage = 'ready' if self.ready == 'yes' else 'pending'
        self.stage_since = time.time()
        self.speed = 0.0            # 字节/秒
        self.downloaded_bytes = 0
        self.total_bytes = 0
        self.download_eta = None    # 下载完整个文件还要几秒(yt-dlp 估算)
        # 校验时读到的 yt-dlp 信息,开始下载时直接复用,省掉第二次读取(实测 B 站约 4 秒)
        self._info = None
        self._info_at = 0.0
        self._info_cookies = []
        self._failed_at = 0.0       # 上次校验失败(self.failure)的时间
        same_song.revived(self.id)  # 并掉清理过的视频又有人点了:又能给它存封面和歌词

    def uri(self):
        return self.path

    def is_ready(self):
        if self.downloading or self.ready != 'yes':
            return False
        if self.ready == 'yes' and not os.path.exists(self.path):
            self.log.info(
                "url: music file missed for %s" % self.format_debug_string())
            self.ready = 'validated'
            return False

        return True

    def validate(self):
        asked_at = time.time()
        try:
            self.validating_lock.acquire()
            if self.failure is not None and self._failed_at >= asked_at:
                # 等锁的时候另一个线程刚校验失败:结论一样,不用再读一遍
                raise self.failure
            # 本服务器封禁了这个链接:条目是各服务器共用的,下载好了也不能在这里放(全局封禁见下面)
            guild_id = validation_guild()
            if guild_id and var.store is not None \
                    and var.store.has_rule('url_ban', self.url, guild_id, include_global=False):
                raise BlockedHereError(reason='banned')
            if self.ready in ['yes', 'validated']:
                artwork.ensure(self)
                return True
            if self.downloading:
                # 正在下载(!repeat、重复点同一链接、切换播放模式都会再校验一次)。
                # 下面那段会把带 .incomplete 标记的文件当成崩溃残留删掉,
                # 而那正是边下边播正在写、ffmpeg 正在读的文件。
                # (只看 downloading:库里残留的 'preparing' 是上次崩溃留下的,照常清理。)
                return True

            # if self.ready == 'failed':
            #     self.validating_lock.release()
            #     return False
            #
            cached = os.path.exists(self.path)
            if cached:
                if os.path.exists(self._incomplete_marker_path()):
                    # A stream-while-downloading (nopart) download died before
                    # completing, leaving a truncated file at the final path.
                    # Discard it and fall through to a fresh validation.
                    self._discard_incomplete_download()
                    cached = False
                elif self.keywords and self.ready != 'pending':
                    # 信息还没读过的(曲库清空过)要往下走,不然存进去的没有歌名。
                    # 不能看标题:它可能只是歌单里存的占位;keywords 读到信息时才有
                    self.ready = "yes"
                    artwork.ensure(self)
                    return True

            # Check if this url is banned globally (the bot owner's /globalban)
            if var.store is not None and var.store.has_rule('url_ban', self.url):
                raise ValidationFailedError(reason='banned')

            # 入口查过,但条目可能是以前存下来的(个人歌单、重启恢复的队列):要联网之前再查一次
            if not util.is_public_url(self.url):
                raise ValidationFailedError(reason='unreadable')

            # avoid multiple process validating in the meantime
            info = self._get_info_from_url()

            if not info:
                return False

            # Check if the song is too long and is not whitelisted
            # 限额现在各服务器相同;以后按服务器分档时,超长要改成只在本服务器拒绝(BlockedHereError)
            max_duration = limits_for(guild_id).max_track_seconds
            if max_duration and \
                    not (var.store is not None and var.store.has_rule('url_whitelist', self.url)) and \
                    self.duration > max_duration:
                log.info(
                    "url: " + util.for_log(self.url) + " has a duration of " + str(self.duration / 60) + " min -- too long")
                raise ValidationFailedError(reason='too_long', duration=format_time(self.duration),
                                            max=format_time(max_duration))
            else:
                cached = cached and os.path.exists(self.path)
                self.ready = "yes" if cached else "validated"
                self.version += 1  # notify wrapper to save me
                if cached:
                    self._set_stage('ready')
                    artwork.ensure(self)  # 等着听歌识曲的,音频已经有了
                return True
        except ValidationFailedError as e:
            if not isinstance(e, BlockedHereError):  # 只在一个服务器封禁的,别的服务器还能放
                self.failure, self._failed_at = e, time.time()
                # 断网、要登录……只是这次没读到信息,已有的音频别跟着删
                e.keep_files = os.path.exists(self.path) and e.reason not in ('banned', 'too_long', 'collection')
            raise
        finally:
            self.validating_lock.release()

    # Run in a other thread
    def prepare(self):
        # 以前这里是两个 assert:清理线程把 ready 从 yes 改回 validated、
        # 或上一次下载失败留下 failed 时,AssertionError 会直接打死下载线程。
        if self.is_ready():
            return True
        with URLItem._claim_lock:
            # 以前先查 downloading、过了校验才在 _download() 里置位,
            # 两个线程能同时通过检查,对同一个文件各下一遍
            if self.downloading or getattr(self, '_preparing', False):
                return True  # 另一个线程正在下载,主循环会轮询 is_ready()
            self._preparing = True
        try:
            if self.ready != 'validated':
                self.validate()
                if self.is_ready():
                    return True
            return self._download()
        finally:
            self._preparing = False

    # 各阶段最近的典型耗时(指数平均),用来在拿不到下载速度时估算"还要多久"
    typical_secs = {'fetching_info': 4.5, 'starting': 1.0}

    def _set_stage(self, stage):
        if self.stage != stage:
            now = time.time()
            finished = self.stage
            if finished in self.typical_secs and stage not in ('failed',):
                spent = now - self.stage_since
                if 0 < spent < 120:
                    URLItem.typical_secs[finished] = self.typical_secs[finished] * 0.7 + spent * 0.3
            self.stage = stage
            self.stage_since = now

    def eta_estimate(self):
        """还在读信息 / 建连接时,按近期典型耗时粗估开播还要几秒。"""
        left = 0.0
        elapsed = time.time() - self.stage_since
        if self.stage in ('pending', 'fetching_info'):
            done = elapsed if self.stage == 'fetching_info' else 0
            left += max(0.5, self.typical_secs['fetching_info'] - done) + self.typical_secs['starting']
        elif self.stage == 'starting':
            left += max(0.3, self.typical_secs['starting'] - elapsed)
        else:
            return None
        return left + 0.5  # 缓冲 30 秒音频 + ffmpeg 启动,实测约 0.3-0.5 秒

    INFO_REUSE_SECONDS = 1800  # 信息里的音频直链会过期(B 站约 2 小时,YouTube 约 6 小时),留足余量

    def _get_info_from_url(self):
        self.log.info("url: fetching metadata of url %s " % util.for_log(self.url))
        self._set_stage('fetching_info')
        ydl_opts = {
            'noplaylist': True,
            # 播放列表/合集链接只读目录,不逐条解析(别人的 feed 可以塞上万条),下面直接拒绝
            'extract_flat': 'in_playlist',
            'playlist_items': '1',
            # 和下载用同一个格式:读到的信息里选好的就是要下载的音频流,下载时可以直接复用。
            # (用默认格式会选成"视频+音频",复用时把视频流/直链带进下载,实测 B 站返回 403)
            'format': 'bestaudio/best',
        }

        cookie = var.config.get('youtube_dl', 'cookie_file')
        if cookie:
            ydl_opts['cookiefile'] = var.config.get('youtube_dl', 'cookie_file')

        user_agent = var.config.get('youtube_dl', 'user_agent')
        if user_agent:
            youtube_dl.utils.std_headers['User-Agent'] = var.config.get('youtube_dl', 'user_agent')\

        succeed = False
        error = ''
        with youtube_dl.YoutubeDL(ydl_opts) as ydl:
            attempts = var.config.getint('bot', 'download_attempts')
            for i in range(attempts):
                try:
                    info = ydl.extract_info(self.url, download=False)
                except youtube_dl.utils.DownloadError as e:
                    error = str(e)
                    continue
                except Exception:
                    self.log.warning("url: metadata extraction crashed for %s", util.for_log(self.url), exc_info=True)
                    continue
                if not info:
                    continue
                if info.get('_type') in ('playlist', 'multi_video'):
                    self._set_stage('failed')
                    self.log.info("url: %s is a playlist, refusing it as a single item", util.for_log(self.url))
                    raise ValidationFailedError(reason='collection')
                # 直播/首映/部分 B 站条目没有时长或标题,yt-dlp 给 None;
                # 以前直接拿 None 去和 max_duration 比较,TypeError 打死线程。
                try:
                    self.duration = int(info.get('duration') or 0)
                except (TypeError, ValueError):
                    self.duration = 0
                self.title = str(info.get('title') or '').strip() or self.url
                self.keywords = self.title
                self.uploader = str(info.get('uploader') or info.get('channel') or '')
                self.vid = same_song.vid_of(self.url, info) or self.vid
                if info.get('_type', 'video') == 'video':
                    # 直链可能绑定了读取时拿到的 cookie(B 站 buvid 等),一起留着给下载用
                    self._info, self._info_at = info, time.time()
                    self._info_cookies = list(ydl.cookiejar)
                artwork.ensure(self, info)  # 后台找专辑封面,不耽误下载
                self._set_stage('pending')
                succeed = True
                return True

        if not succeed:
            reason = failure.classify(error)
            # 断网或视频没了,但音频在、歌单里也存着标题:照样能放。要登录的(年龄限制等)和新歌一样不放。
            # 放在标 failed 之前判断:播放循环看到 failed 就把它移出队列了
            if self.title and reason != 'login' and os.path.exists(self.path):
                self.log.warning("url: could not read %s (%s), using the cached audio", util.for_log(self.url), reason)
                self.duration = int(util.get_media_duration(self.path)) or self.duration
                self.keywords = self.title
                return True
            self.ready = 'failed'
            self._set_stage('failed')
            self.log.error("url: error while fetching info from the URL")
            raise ValidationFailedError(reason=reason)

    def _incomplete_marker_path(self):
        return self.path + ".incomplete"

    def _discard_incomplete_download(self):
        for f in glob.glob(self.path + "*"):
            try:
                os.remove(f)
            except OSError:
                pass

    def playable_from(self, playhead, buffer_secs):
        """True if enough of this item is on disk to start (or continue)
        playback at `playhead` with `buffer_secs` seconds of safety margin.
        Used by the player for stream-while-downloading."""
        if self.ready == 'yes':
            return True
        if self.no_stream or not self.downloading or not self.duration:
            return False
        if not os.path.exists(self.path):
            return False
        downloaded_secs = (self.progress or 0.0) * self.duration
        # near the end of the file the margin cannot be satisfied anymore
        return downloaded_secs >= min(self.duration - 1, playhead + buffer_secs)

    @staticmethod
    def _enforce_cache_limit():
        # 按 LRU 把缓存压到 tmp_folder_max_size 以内(不碰固定/队列中/下载中的条目)
        try:
            from bot import cache_store
            cache_store.enforce_size_limit()
        except Exception:
            log.warning("url: cache size enforcement failed", exc_info=True)

    @staticmethod
    def _max_download_bytes():
        """单个文件的下载上限(字节);max_download_mb <= 0 表示不限。"""
        mb = var.config.getint('bot', 'max_download_mb', fallback=300)
        return mb * 1024 * 1024 if mb > 0 else 0

    def _download(self):
        self._enforce_cache_limit()

        # 先清上一次的中止原因,再标"正在下载":标上之后别的线程(same_song 并掉它)才会来叫停
        self._download_abort = self._abort_reason = None
        self.downloading = True
        same_song.download_starting(self)
        self.progress = 0.0
        self.speed = 0.0
        self.downloaded_bytes = self.total_bytes = 0
        self.download_eta = None
        self._download_cap = self._max_download_bytes()
        self._download_deadline = time.time() + max(3600, 3 * (self.duration or 0))
        base_path = var.tmp_folder + self.id
        save_path = base_path

        # Download only if music is not existed
        self.ready = "preparing"
        self._set_stage('starting')

        # Stream-while-downloading needs the file to grow in place at its
        # final path (no .part + rename), so ffmpeg can read it while yt-dlp
        # is still writing. A marker file flags the download as incomplete so
        # a crash can never leave a truncated file that looks finished.
        # media.bilibili writes to the final path even when streaming is off,
        # so the marker is always needed.
        streaming = var.config.getboolean('bot', 'stream_while_downloading',
                                          fallback=False)
        try:
            open(base_path + ".incomplete", 'w').close()
            marked = True
        except OSError:
            streaming = marked = False

        self.log.info("bot: downloading url (%s) %s " % (util.for_log(self.title), util.for_log(self.url)))
        # 封面不用 yt-dlp 的 writethumbnail 在下载前同步抓取(会推迟音频开始下载),
        # 由 media/artwork.py 在后台线程准备
        ydl_opts = {
            'format': 'bestaudio/best',
            'outtmpl': base_path,
            'noplaylist': True,
            'playlist_items': '1',
            'updatetime': False,
            'verbose': var.config.getboolean('debug', 'youtube_dl'),
            'progress_hooks': [self._ydl_progress_hook],
            # B 站 CDN 会在传输中途断开长连接(实测 "22089194 bytes read, 51358771 more expected"),
            # 让 yt-dlp 自己多续传几次
            'retries': 15,
            'socket_timeout': 20,
        }
        if streaming:
            ydl_opts['nopart'] = True
        if self._download_cap:
            ydl_opts['max_filesize'] = self._download_cap

        cookie = var.config.get('youtube_dl', 'cookie_file')
        if cookie:
            ydl_opts['cookiefile'] = var.config.get('youtube_dl', 'cookie_file')

        user_agent = var.config.get('youtube_dl', 'user_agent')
        if user_agent:
            youtube_dl.utils.std_headers['User-Agent'] = var.config.get('youtube_dl', 'user_agent')

        with youtube_dl.YoutubeDL(ydl_opts) as ydl:
            attempts = max(1, var.config.getint('bot', 'download_attempts'))
            download_succeed = False
            reason = 'network'
            failed_clients = set()
            direct = bilibili.Download(base_path, self._ydl_progress_hook)
            for i in range(attempts):
                self.log.info("bot: download attempts %d / %d" % (i + 1, attempts))
                client = None
                try:
                    if self._download_abort:
                        # 还没开始就被叫停了(download_starting 看到它已经并掉):一个字节都不下
                        raise youtube_dl.utils.DownloadError(self._download_abort)
                    client = self._youtube_fallback_client(i, base_path, failed_clients)
                    info = self._fresh_info() if i == 0 else None
                    if client:
                        self.log.info("url: retrying with YouTube player client %s", client)
                        alt_opts = dict(ydl_opts, extractor_args={'youtube': {'player_client': [client]}})
                        with youtube_dl.YoutubeDL(alt_opts) as alt:
                            info = alt.extract_info(self.url)
                    else:
                        if info is not None:
                            # 复用校验时读到的信息直接下载(等同 yt-dlp --load-info-json),
                            # 省掉第二次读取:实测 B 站从 4.7 秒缩到 0.7 秒开始收到数据
                            for c in self._info_cookies:
                                ydl.cookiejar.set_cookie(c)
                        elif self._is_bilibili():
                            info = ydl.extract_info(self.url, download=False)  # 先看给的是什么地址
                        if marked and bilibili.handles(info):
                            direct.run(info)
                        elif info is not None:
                            direct.abandon()
                            info = ydl.process_ie_result(info, download=True)
                        else:
                            info = ydl.extract_info(self.url)  # 重试时重新读取,拿新的直链
                    artwork.ensure(self, info)
                    self._normalize_download_path(info, base_path)
                    if not self._download_abort and not os.path.exists(base_path):
                        # yt-dlp 遇到 Content-Length 超过 max_filesize 时不报错,只是不写文件;
                        # 当成成功会让 is_ready() 判"文件丢失"后反复重下
                        self._download_abort = 'no file written (larger than max_download_mb?)'
                        self._abort_reason = 'too_big' if self._download_cap else 'error'
                    if self._download_abort:  # 也防 yt-dlp 吞掉了进度钩子抛的异常
                        raise youtube_dl.utils.DownloadError(self._download_abort)
                    download_succeed = True
                    break
                except Exception as e:
                    error_traceback = traceback.format_exc().split("During")[0]
                    error = error_traceback.rstrip().split("\n")[-1]
                    if self._download_abort:
                        # 超大小/超时重试也一样,直接放弃(下面会删掉已下载的部分)
                        reason = self._abort_reason
                        if reason == same_song.MERGED:
                            self.log.info("url: stopped downloading %s: %s", self.id[:7], self._download_abort)
                        else:
                            self.log.error("bot: download aborted: %s", self._download_abort)
                        break
                    if isinstance(e, bilibili.DownloadFailed):
                        reason = e.reason
                    elif isinstance(e, youtube_dl.utils.YoutubeDLError):
                        reason = failure.classify(str(e), default='network')
                    else:
                        reason = 'error'
                    # 还有重试机会时只记 WARNING:YouTube 偶发 403 换备用客户端基本都能下来,
                    # 不该在日志里堆一串 ERROR;最后一次也失败才算错误
                    if i + 1 < attempts:
                        self.log.warning("bot: download attempt %d / %d failed, retrying: %s",
                                         i + 1, attempts, error)
                        if client:
                            # 备用客户端的流和默认的不是同一个,留下的半截不能给下一次续传
                            failed_clients.add(client)
                            self._discard_partial(base_path)
                            continue
                        if 'HTTP Error 416' in error:
                            # 盘上的文件已经不短于整首(上次下完没来得及记成完成),续传只会一直 416:
                            # 实测每次重试都一样,白等 40 秒后整首被丢掉。从头重下,不用等
                            self._discard_partial(base_path)
                            continue
                        # 不删已下载的部分:下一次尝试从断点续传(边下边播时正在播放的也是这个文件)
                        time.sleep(min(2 ** i, 8))
                    else:
                        self.log.error("bot: download failed with error:\n %s" % error)

            if download_succeed:
                try:
                    os.remove(base_path + ".incomplete")
                except OSError:
                    pass
                self.path = save_path
                self.ready = "yes"
                self.failure = None
                self._set_stage('ready')
                self.log.info(
                    "bot: finished downloading url (%s) %s, saved to %s."
                    % (util.for_log(self.title), util.for_log(self.url), self.path))
                self.downloading = False
                if not self.thumbnail:
                    self._read_thumbnail_from_file(base_path + ".jpg")
                self.version += 1  # notify wrapper to save me
                artwork.ensure(self)  # 等着听歌识曲的,现在有音频了
                self._enforce_cache_limit()
                return True
            else:
                if self._download_abort:
                    # 中止时 yt-dlp 不关分片下载的输出文件(留在引用环里);Windows 上不回收就删不掉,
                    # 而 .incomplete 标记照样删了,截断的文件下次会被当成下载完成
                    gc.collect()
                for f in glob.glob(base_path + "*"):
                    try:
                        os.remove(f)
                    except OSError:
                        pass  # 清理线程可能已经删掉了
                if reason == same_song.MERGED:
                    # 不是失败:队列里已经换成了同一首的另一个视频,没人要这个了
                    self.ready, self.failure, self.downloading = 'validated', None, False
                    self._set_stage('pending')
                    raise DownloadStopped(self._download_abort)
                params = {'max': '%d MB' % (self._download_cap // 1024 ** 2)} if reason == 'too_big' else {}
                self.failure = PreparationFailedError(reason=reason, **params)
                self.ready = "failed"
                self._set_stage('failed')
                self.downloading = False
                raise self.failure

    # 默认客户端拿到的音频直链对个别视频固定 403,换客户端就好。2026-12 在服务器上实测:
    # web_embedded 多数能下(个别视频 404),mweb / web_music 都能下(360p 带声音的视频);
    # tv 一律 "The page needs to be reloaded",android_vr 能读信息但下载一律 403,都不用
    YOUTUBE_FALLBACK_CLIENTS = ('web_embedded', 'mweb', 'web_music')

    @staticmethod
    def _discard_partial(base_path):
        # 删而不清空:边下边播时 ffmpeg 还开着旧文件,删掉它照样能读完,新下载写到新文件;
        # .incomplete 标记留着,新文件仍是"没下完"
        try:
            os.remove(base_path)
        except OSError:
            pass

    def _is_bilibili(self):
        host = (urlparse(self.url).hostname or '').lower()
        return host in ('bilibili.com', 'b23.tv') or host.endswith('.bilibili.com')

    def _is_youtube(self):
        host = (urlparse(self.url).hostname or '').lower()
        return host == 'youtu.be' or host == 'youtube.com' or host.endswith(('.youtube.com', '.youtube-nocookie.com'))

    def _youtube_fallback_client(self, attempt, base_path, failed=()):
        """第 2、4、6… 次尝试换备用客户端,其余仍用默认(偶发 403 重试默认客户端就能好)。
        已经下了一部分就不换:不同客户端可能选到不同的流,续传会把文件拼坏。"""
        if attempt % 2 == 0 or not self._is_youtube():
            return None
        try:
            if os.path.getsize(base_path) > 0:
                return None
        except OSError:
            pass
        clients = [c for c in self.YOUTUBE_FALLBACK_CLIENTS if c not in failed]
        return clients[0] if clients else None

    def _normalize_download_path(self, info, base_path):
        """bot 约定缓存文件就叫 <id>(不带扩展名)。万一 yt-dlp 实际写成了别的名字
        (实测出现过 <id>.m4a,结果下载完立刻被判"文件丢失"),改回约定的名字。"""
        if os.path.exists(base_path):
            return
        for download in (info or {}).get('requested_downloads') or []:
            actual = download.get('filepath') or download.get('_filename')
            if actual and actual != base_path and os.path.exists(actual):
                os.replace(actual, base_path)
                self.log.info("url: renamed downloaded file %s -> %s", actual, base_path)
                return
        for candidate in glob.glob(glob.escape(base_path) + '.*'):
            if not candidate.endswith(('.jpg', '.incomplete', '.part', '.ytdl')):
                os.replace(candidate, base_path)
                self.log.info("url: renamed downloaded file %s -> %s", candidate, base_path)
                return

    def _fresh_info(self):
        """校验时读到的信息还新鲜就拿来复用(深拷贝:yt-dlp 会就地改写)。"""
        if self._info is None or time.time() - self._info_at > self.INFO_REUSE_SECONDS:
            return None
        info, self._info = self._info, None  # 只用一次,失败重试时重新读取
        return copy.deepcopy(info)

    def eta_to_playable(self, playhead, buffer_secs, can_stream):
        """估算还要几秒能开始播放;不知道(还在读信息/连接中、没有速度数据)返回 None。"""
        if self.ready == 'yes':
            return 0.0
        if self.stage != 'downloading' or not self.speed or not self.total_bytes:
            return None
        if can_stream and self.duration and not self.no_stream:
            need = min(self.duration - 1, playhead + buffer_secs) / self.duration * self.total_bytes
        else:
            need = self.total_bytes
        return max(0.0, (need - self.downloaded_bytes) / self.speed)

    def _ydl_progress_hook(self, d):
        # Called frequently by yt-dlp while downloading; keep it cheap.
        status = d.get('status')
        if status == 'downloading':
            total = d.get('total_bytes') or d.get('total_bytes_estimate')
            done = d.get('downloaded_bytes', 0)
            self._set_stage('downloading')
            self.downloaded_bytes = done or 0
            self.total_bytes = total or 0
            if d.get('speed'):
                # 平滑一下,yt-dlp 的瞬时速度抖得很厉害
                self.speed = d['speed'] if not self.speed else self.speed * 0.7 + d['speed'] * 0.3
            self.download_eta = d.get('eta')
            if total:
                try:
                    self.progress = max(0.0, min(1.0, done / total))
                except (TypeError, ZeroDivisionError):
                    pass
            # max_filesize 只看 Content-Length;分块传输/分片下载没有它,得边下边数
            cap = getattr(self, '_download_cap', 0)
            if cap and max(done or 0, d.get('total_bytes') or 0) > cap:
                self._download_abort = 'larger than max_download_mb (%d bytes)' % cap
                self._abort_reason = 'too_big'
            elif time.time() > getattr(self, '_download_deadline', float('inf')):
                self._download_abort = 'took longer than the download time limit'
                self._abort_reason = 'too_slow'
            if getattr(self, '_download_abort', None):
                # 不能抛 DownloadError:HLS/DASH 分片下载器把它当成"这个分片坏了",跳过后接着下一个分片,
                # 整个 feed 照样一片片拉完。DownloadCancelled 是 yt-dlp 给钩子用来中止的,会一路抛出来
                raise youtube_dl.utils.DownloadCancelled(self._download_abort)
        elif status == 'finished':
            self.progress = 1.0

    def _read_thumbnail_from_file(self, path_thumbnail):
        # 封面坏了不影响播放,别让 PIL 的异常把"下载成功"变成崩溃
        try:
            if os.path.isfile(path_thumbnail):
                im = Image.open(path_thumbnail)
                self.thumbnail = self._prepare_thumbnail(im)
        except Exception:
            self.log.debug("url: could not read thumbnail %s", path_thumbnail, exc_info=True)

    def _prepare_thumbnail(self, im):
        im.thumbnail((100, 100), Image.LANCZOS)
        buffer = BytesIO()
        im = im.convert('RGB')
        im.save(buffer, format="JPEG")
        return base64.b64encode(buffer.getvalue()).decode('utf-8')

    def to_dict(self):
        dict = super().to_dict()
        dict['type'] = 'url'
        dict['url'] = self.url
        dict['duration'] = self.duration
        dict['path'] = self.path
        dict['title'] = self.title
        dict['thumbnail'] = self.thumbnail
        dict['artwork'] = self.artwork
        dict['artwork_done'] = self.artwork_done
        dict['artist'] = self.artist
        dict['album'] = self.album
        dict['track'] = self.track
        dict['shazam'] = self.shazam
        dict['uploader'] = self.uploader
        dict['recog'] = self.recog
        dict['vid'] = self.vid

        return dict

    def format_debug_string(self):
        return util.for_log("[url] {title} ({url})".format(
            title=self.title,
            url=self.url
        ))

    def format_song_string(self, user, guild_id=None, autoplay=False):
        if self.ready in ['validated', 'yes']:
            shown = song_name.chat(self, guild_id) if self.title else "??"
            return tr("url_item",
                      title=shown,
                      url=html.escape(self.url, quote=True),
                      by=asked_by(user, autoplay))
        return chat_text(self.url)

    def format_current_playing(self, user, guild_id=None, autoplay=False):
        display = tr("now_playing", item=self.format_song_string(user, guild_id, autoplay))

        if self.thumbnail:
            thumbnail_html = '<img width="80" src="data:image/jpge;base64,' + \
                             self.thumbnail + '"/>'
            display += "<br />" + thumbnail_html

        return display

    def format_title(self):
        return self.title if self.title else self.url

    def display_type(self):
        return tr("url")
