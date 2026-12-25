# coding=utf-8
"""Discord 上的"正在播放"面板和语音频道状态。

bot 的 Discord 状态(Rich Presence)显示不了进度条和封面:bot 账号设置的活动只显示一行文字。
所以改在公告频道放一条 embed 面板(封面、歌名、歌手、专辑、进度条、控制按钮),
再把"♪ 歌名 — 歌手"写进 bot 所在语音频道的频道状态,频道列表里就能看到在放什么。

不 hook 播放器的每条分支:一个共用的后台线程(NowPlayingTicker)每秒看一眼每个会话的播放状态
(和 Web 播放页轮询 /api/status 一样),状态有变化就更新;播放中每 PROGRESS_EVERY 秒刷新一次进度条。
本模块不 import discord.py,只产出普通的 dict,由 GuildLink 转成 embed / 按钮。
"""

import base64
import logging
import os
import threading
import time
from io import BytesIO

from bot.discord_format import embed_text, plain_text
from bot.library_scope import is_autoplay
from constants import tr_cli as tr

log = logging.getLogger("bot")

#: 检查播放状态的间隔(秒)
TICK = 1.0
#: 按了面板按钮后等多久再刷新(秒):命令在别的线程执行,暂停 / 切歌要先生效
POKE_DELAY = 0.3
#: 播放中刷新进度条的间隔(秒)。频道消息编辑的限速大约是每 5 秒 5 次,远用不完
PROGRESS_EVERY = 10.0
#: 更新失败后多久再试(秒),免得频道没权限时每秒打一次 API
RETRY_AFTER = 10.0
BAR_WIDTH = 18
LIVE_TYPES = ('radio', 'livestream')
#: Discord 语音频道状态的长度上限
VOICE_STATUS_MAX = 500
#: Discord embed 的标题、字段值长度上限;点歌人名字在页脚里最多占多少
EMBED_TITLE_MAX = 256
EMBED_FIELD_MAX = 1024
NAME_MAX = 100
#: 面板按钮"循环"在这几个模式之间切换;随机 / 自动播放时点一下回到 one-shot
MODE_CYCLE = ('one-shot', 'repeat', 'single')
#: 没有封面时 embed 左边的颜色(Discord 蓝)
DEFAULT_COLOR = 0x5865F2


# =========================================================================
#   纯函数
# =========================================================================

def fmt_time(seconds):
    s = int(max(0, seconds or 0))
    h, rem = divmod(s, 3600)
    m, s = divmod(rem, 60)
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m}:{s:02d}"


def progress_bar(position, duration, width=BAR_WIDTH):
    """━━━━●──────:● 是当前位置。时长未知返回 ''。"""
    if not duration or duration <= 0:
        return ''
    frac = min(max(float(position) / float(duration), 0.0), 1.0)
    knob = min(int(frac * width), width - 1)
    return '━' * knob + '●' + '─' * (width - knob - 1)


def next_mode(mode):
    if mode in MODE_CYCLE:
        return MODE_CYCLE[(MODE_CYCLE.index(mode) + 1) % len(MODE_CYCLE)]
    return MODE_CYCLE[0]


def mode_label(mode):
    try:
        return tr(f'np_mode_{mode}')
    except KeyError:
        return mode


def _requester(wrapper):
    """点歌人;自动播放挑的歌是这个服务器第一次点它的人(有记录的话)。"""
    first = getattr(wrapper, 'first_asked', None)
    user = first[0] if first else getattr(wrapper, 'user', '') or ''
    if not user:
        return ''
    try:
        from web_users import requester_display_name
        return requester_display_name(user) or user
    except Exception:
        return user


def _cover_source(item, guild_id=None):
    """(key, path, b64):高清封面文件优先,没有就用条目自带的小缩略图。key 变了说明封面换了。
    这个服务器说"不是这首歌"时用视频自己的封面(media/song_name.py),还没下好就先不放封面。"""
    from media import artwork, song_name
    if song_name.wants_video_cover(item, guild_id):
        path = song_name.video_cover(item.id)
        if path is None:
            song_name.ensure_video_cover(item)
            return None, None, None
        try:
            mtime = os.path.getmtime(path)
        except OSError:
            mtime = 0
        return ('raw', item.id, mtime), path, None
    path = None
    try:
        if artwork.has_hd(item.id):
            path = artwork.path_for(item.id)
    except Exception:
        path = None
    if path:
        try:
            mtime = os.path.getmtime(path)
        except OSError:
            mtime = 0
        return ('hd', item.id, mtime), path, None
    thumb = getattr(item, 'thumbnail', None)
    if thumb:
        return ('small', item.id, len(thumb)), None, thumb
    return None, None, None


def snapshot(bot):
    """当前播放状态 -> dict。队列空、没指向任何一首时返回 None。"""
    playlist = bot.playlist
    if playlist is None or len(playlist) == 0 or playlist.current_index == -1:
        return None
    wrapper = playlist.current_item()
    if not wrapper:
        return None
    item = wrapper.item()
    item_type = getattr(item, 'type', '') or ''
    waiting = getattr(bot, 'is_waiting_for', None)
    if bot.is_pause:
        status = 'paused'
    elif waiting is not None and waiting(item.id):
        status = 'loading'
    else:
        status = 'playing'
    # 真的在出声(或在为这首做准备)。启动时恢复的队列 is_pause 是 False,但 ffmpeg 没在跑,不算在放
    active = status == 'loading' or (status == 'playing' and getattr(bot, 'thread', None) is not None)
    from media import song_name
    guild_id = getattr(bot, 'guild_id', None)
    shown = song_name.shown(item, guild_id)
    cover_key, cover_path, cover_b64 = _cover_source(item, guild_id)
    url = getattr(item, 'url', '') or ''
    volume = getattr(getattr(bot, 'volume_helper', None), 'plain_volume_set', None)
    autoplay = is_autoplay(getattr(wrapper, 'user', None))
    return {
        'id': item.id,
        'status': status,
        'active': active,
        # 这个服务器显示的名字(media/song_name.py),Discord 上怎么转义由 build_panel / voice_status 管
        'title': shown.title or item.format_title(),
        'artist': shown.artist,
        'album': song_name.album(item, guild_id),
        'url': url if url.startswith(('http://', 'https://')) else '',
        'live': item_type in LIVE_TYPES,
        'duration': getattr(item, 'duration', 0) or 0,
        'position': max(0.0, float(getattr(bot, 'playhead', 0) or 0)),
        # 自动播放自己挑的:requester 是第一次点它的人,没有记录就空着
        'autoplay': autoplay,
        'requester': '' if autoplay and not getattr(wrapper, 'first_asked', None) else _requester(wrapper),
        'mode': playlist.mode,
        'index': playlist.current_index + 1,
        'total': len(playlist),
        'volume': None if volume is None else int(round(volume * 100)),
        'cover_key': cover_key,
        'cover_path': cover_path,
        'cover_b64': cover_b64,
    }


def voice_status(snap):
    """语音频道状态文字:♪ 歌名 — 歌手,暂停时"已暂停 · 歌名 — 歌手"。没在放返回 ''(清除)。"""
    if snap is None:
        return ''
    name = snap['title'] + (f" — {snap['artist']}" if snap['artist'] else '')
    lead = f"{tr('np_status_paused')} ·" if snap['status'] == 'paused' else '♪'
    # 状态按 Markdown 显示:歌名转义成一行,截到剩下的长度(先截后转义,不会截出半个转义)
    return f"{lead} {embed_text(name, VOICE_STATUS_MAX - len(lead) - 1)}"


def build_panel(snap):
    """snapshot -> 面板内容(GuildLink.panel_show 用)。不含封面字节,由调用方按需加上。"""
    status = snap['status']
    if snap['live']:
        progress = f"{tr('np_live')} · `{fmt_time(snap['position'])}`"
    elif snap['duration'] > 0:
        position = min(snap['position'], snap['duration'])
        progress = (f"{progress_bar(position, snap['duration'])}\n"
                    f"`{fmt_time(position)} / {fmt_time(snap['duration'])}`")
    else:
        progress = f"`{fmt_time(snap['position'])}`"

    fields = []
    if snap['artist']:
        fields.append((tr('np_artist'), embed_text(snap['artist'], EMBED_FIELD_MAX)))
    if snap['album']:
        fields.append((tr('np_album'), embed_text(snap['album'], EMBED_FIELD_MAX)))

    footer = [tr('np_footer', mode=mode_label(snap['mode']), index=snap['index'], total=snap['total'])]
    if snap['volume'] is not None:
        footer.append(tr('np_volume', volume=snap['volume']))
    who = plain_text(snap['requester'], NAME_MAX)
    if snap['autoplay']:
        footer.append(tr('np_autopilot_first', name=who) if who else tr('np_autopilot'))
    elif who:
        footer.append(tr('np_requester', name=who))

    return {
        'author': tr(f'np_status_{status}'),
        'title': embed_text(snap['title'], EMBED_TITLE_MAX),
        'url': snap['url'],
        'description': progress,
        'fields': fields,
        'footer': ' · '.join(footer),
        'has_cover': snap['cover_key'] is not None,
        'buttons': True,
    }


def build_ended(last):
    """队列放完:面板定格在最后一首,去掉进度条和播放按钮,只留一个 Autopilot:没人点歌时一下就能接着放。"""
    return {
        'author': tr('np_status_ended'),
        'title': embed_text(last['title'], EMBED_TITLE_MAX) if last else '',
        'url': last['url'] if last else '',
        'description': tr('np_ended'),
        'fields': [],
        'footer': '',
        'has_cover': bool(last and last['cover_key'] is not None),
        'buttons': False,
        'ended': True,  # 换上放完后的那组按钮(discord_link.ENDED_BUTTONS)
    }


def load_cover(snap):
    """(JPEG 字节, embed 颜色)。读不到返回 (None, None)。"""
    data = None
    try:
        if snap['cover_path']:
            with open(snap['cover_path'], 'rb') as f:
                data = f.read()
        elif snap['cover_b64']:
            data = base64.b64decode(snap['cover_b64'])
    except Exception:
        log.debug("now playing: could not read the cover", exc_info=True)
        return None, None
    if not data:
        return None, None
    return data, cover_color(data)


def cover_color(data):
    """封面的平均色,当 embed 左边那条的颜色;太暗的提亮一点,不然在深色主题上看不见。"""
    try:
        from PIL import Image
        with Image.open(BytesIO(data)) as im:
            r, g, b = im.convert('RGB').resize((1, 1), Image.BILINEAR).getpixel((0, 0))
    except Exception:
        return None
    peak = max(r, g, b)
    if peak < 96:
        scale = 96 / max(peak, 1)
        r, g, b = (min(255, int(c * scale)) for c in (r, g, b))
    return (r << 16) | (g << 8) | b


# =========================================================================
#   后台更新
# =========================================================================

class NowPlayingTicker:
    """所有会话共用一个线程:每秒给每个会话的 NowPlaying 跑一次 tick()。

    poke(np) 让那一个会话 POKE_DELAY 秒后马上刷新(按了面板按钮),其余的照常每秒一次。
    给了 executor(KeyedExecutor)时 tick 交给线程池按会话串行执行:某个服务器的 Discord 接口慢,
    不会拖住别的服务器的面板;上一次还没跑完的会话这一秒跳过。
    """

    def __init__(self, executor=None):
        self.executor = executor
        self._lock = threading.Lock()
        self._players = []
        self._poked = set()
        self._wake = threading.Event()
        self._stop = threading.Event()
        self._thread = None

    def add(self, player):
        with self._lock:
            if player not in self._players:
                self._players.append(player)
            start = self._thread is None
            if start:
                # 每个线程自己的停止标志:stop() 之后马上再 add() 也不会有两个线程同时跑
                self._stop = threading.Event()
                self._thread = threading.Thread(target=self._run, args=(self._stop,), name="NowPlayingTicker",
                                                daemon=True)
        if start:
            self._thread.start()

    def remove(self, player):
        with self._lock:
            if player in self._players:
                self._players.remove(player)
            self._poked.discard(player)

    @property
    def players(self):
        with self._lock:
            return list(self._players)

    def poke(self, player=None):
        """player 为 None:全部马上刷新一次。"""
        with self._lock:
            self._poked.update([player] if player is not None else self._players)
        self._wake.set()

    def stop(self):
        with self._lock:
            self._stop.set()
            self._thread = None
        self._wake.set()

    def _run(self, stop):
        next_round = time.time() + TICK
        while not stop.is_set():
            woke = self._wake.wait(max(0.0, next_round - time.time()))
            if stop.is_set():
                return
            if woke:
                self._wake.clear()
                time.sleep(POKE_DELAY)  # 命令在线程池里执行,给它一点时间生效
                with self._lock:
                    targets, self._poked = list(self._poked), set()
                if time.time() < next_round:
                    self._tick(targets)
                    continue
            self._tick(self.players)
            next_round = time.time() + TICK

    def _tick(self, players):
        for player in players:
            executor = self.executor
            if executor is None:
                player.safe_tick()
                continue
            key = self._key(player)
            if executor.pending(key):
                continue
            try:
                executor.submit(key, player.safe_tick)
            except RuntimeError:
                return  # 线程池已关闭(正在退出)

    @staticmethod
    def _key(player):
        # 线程池里的 key;线程名里会带上它,日志看得出是哪个服务器
        guild_id = getattr(getattr(player, 'bot', None), 'guild_id', None)
        return (guild_id or id(player), 'np')


_default_ticker = None
_default_lock = threading.Lock()


def default_ticker():
    """没指定 ticker 时共用的那个(Hub 会换成带线程池的)。"""
    global _default_ticker
    with _default_lock:
        if _default_ticker is None:
            _default_ticker = NowPlayingTicker()
        return _default_ticker


class NowPlaying:
    """更新一个会话的面板和语音频道状态。自己不开线程:NowPlayingTicker 每秒调一次 tick(),
    所有 link 调用都在 ticker(或线程池)里,不阻塞播放。"""

    def __init__(self, bot, link, panel=True, voice=True):
        self.bot = bot
        self.link = link
        self.panel_enabled = panel
        self.voice_enabled = voice
        self._ticker = None
        self._failures = 0
        # 面板
        self._shown = False         # 面板上是一首正在进行的歌(不是"播放结束")
        self._track = None          # 面板上那首的 id
        self._key = None            # 上次渲染时的状态,变了就立刻更新
        self._cover_key = None
        self._color = None
        self._last_edit = 0.0
        self._retry_at = 0.0
        self._last_snap = None
        self._stale = False         # 接手了上次运行留下的面板,还没更新过
        self._saved_ref = None
        # 语音频道状态:(频道 id, 文字),上次成功(或确定不用再试)的
        self._voice = (None, '')

    # ---- 生命周期 ----

    def start(self, ticker=None):
        if not (self.panel_enabled or self.voice_enabled):
            return
        self._adopt_panel()
        self._ticker = ticker or default_ticker()
        self._ticker.add(self)

    def stop(self):
        ticker, self._ticker = self._ticker, None
        if ticker is not None:
            ticker.remove(self)

    def poke(self):
        """面板按钮刚按过:马上刷新一次,不等下一秒。"""
        ticker = self._ticker
        if ticker is not None:
            ticker.poke(self)

    def safe_tick(self):
        try:
            self.tick()
            self._failures = 0
        except Exception:
            self._failures += 1
            if self._failures in (1, 60) or self._failures % 600 == 0:
                log.exception("now playing: update failed (%s)", getattr(self.bot, 'guild_id', ''))

    # ---- 一次检查 ----

    def tick(self, now=None):
        now = time.time() if now is None else now
        snap = snapshot(self.bot)
        if self.voice_enabled:
            self._update_voice(snap)
        if self.panel_enabled:
            self._update_panel(snap, now)

    def _update_voice(self, snap):
        channel_id = self.link.my_channel_id
        text = voice_status(snap) if channel_id is not None else ''
        if (channel_id, text) == self._voice:
            return
        if channel_id is not None:
            self.link.set_voice_status(text)
        # 失败(没权限等)也记下:文字下次变化时再试,不每秒重试
        self._voice = (channel_id, text)

    def _update_panel(self, snap, now):
        if now < self._retry_at:
            return
        if self._stale and (snap is None or not snap['active']):
            # 上次运行留下的面板:按钮还在,状态是旧的。先把按钮收掉,开始放歌时再接着用这条消息
            self._stale = False
            self.link.panel_end(None)
        if snap is None:
            if self._shown:
                ended = build_ended(self._last_snap)
                ended['color'] = self._color or DEFAULT_COLOR
                if self.link.panel_end(ended):
                    self._shown = False
                    self._track = None
                    self._key = None
                else:
                    self._retry_at = now + RETRY_AFTER
            return
        new_track = snap['id'] != self._track
        if new_track and not self._shown and not snap['active']:
            # 启动时恢复了上次的队列(暂停着,或还没开始放):等真正出声再发面板
            return
        key = tuple(snap[k] for k in ('id', 'status', 'title', 'artist', 'album', 'mode', 'index',
                                      'total', 'volume', 'autoplay', 'requester', 'cover_key', 'duration'))
        due = snap['status'] == 'playing' and now - self._last_edit >= PROGRESS_EVERY
        if not new_track and key == self._key and not due:
            return

        panel = build_panel(snap)
        if new_track or snap['cover_key'] != self._cover_key:
            data, color = load_cover(snap) if snap['cover_key'] is not None else (None, None)
            panel['cover'] = data
            panel['has_cover'] = data is not None
            self._color = color
        panel['color'] = self._color or DEFAULT_COLOR

        if self.link.panel_show(panel, new_track=new_track):
            self._stale = False
            self._shown = True
            self._track = snap['id']
            self._key = key
            self._cover_key = snap['cover_key']
            self._last_edit = now
            self._last_snap = snap
            self._save_panel_ref()
        else:
            self._retry_at = now + RETRY_AFTER

    # ---- 按钮 ----

    def resolve_button(self, action):
        """面板按钮 -> (命令 key, 参数)。走和斜杠命令一样的权限检查和处理。"""
        if action == 'toggle':
            return ('play', {}) if self.bot.is_pause else ('pause', {})
        if action == 'skip':
            return 'skip', {}
        if action == 'stop':
            return 'stop', {}
        if action == 'mode':
            return 'mode', {'mode': next_mode(self.bot.playlist.mode)}
        if action == 'autopilot':
            return 'autopilot', {}
        return None

    # ---- 重启后接着用上次的面板 ----

    def _adopt_panel(self):
        if not self.panel_enabled or getattr(self.bot, 'store', None) is None:
            return
        try:
            ref = self.bot.setting('panel_message', '')
            channel_id, message_id = (int(x) for x in ref.split(':'))
        except Exception:
            return
        self.link.panel_adopt(channel_id, message_id)
        self._saved_ref = (channel_id, message_id)
        self._stale = True

    def _save_panel_ref(self):
        ref = self.link.panel_ref
        if ref is None or ref == self._saved_ref or getattr(self.bot, 'store', None) is None:
            return
        try:
            self.bot.save_setting('panel_message', f"{ref[0]}:{ref[1]}")
            self._saved_ref = ref
        except Exception:
            log.debug("now playing: could not remember the panel message", exc_info=True)
