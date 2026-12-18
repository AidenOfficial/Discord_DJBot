"""把外部歌单导入成个人歌单:YouTube 播放列表、网易云音乐 / QQ 音乐歌单、Spotify 歌单/专辑。

- YouTube:yt-dlp 平铺抓取,直接存视频链接。
- 网易云音乐 / QQ 音乐:海外 IP(NAS 在日本)基本播不了它们的音源,所以只读歌名/歌手/时长,
  再去 YouTube 搜同一首歌,存匹配到的 YouTube 链接。
- Spotify:没有可直接下载的音源,同样读元数据后匹配 YouTube。列表优先读公开嵌入页(免凭据,
  最多 100 首);超过 100 首且配置了 [spotify] client_id/client_secret 时改用 spotdl 读完整列表。

导入在后台线程里跑(几百首的匹配要一两分钟,超过 Cloudflare 的请求超时),前端轮询进度。
匹配结果存成普通 url 条目,之后播放、缓存、SponsorBlock 都走现有逻辑。
"""

import json
import logging
import re
import threading
import time
import uuid
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlparse

import requests

import util
import variables as var

log = logging.getLogger("bot")

MATCH_WORKERS = 4
NETEASE_HEADERS = {'Referer': 'https://music.163.com/', 'User-Agent': 'Mozilla/5.0'}
_UNAVAILABLE_TITLES = {'[Deleted video]', '[Private video]'}
# 搜索结果标题里有、原曲标题里没有的这些词,多半不是原曲
_BAD_WORDS = ('live', 'cover', 'remix', 'karaoke', 'instrumental', 'nightcore', 'sped up', 'slowed',
              '8d', 'reaction', 'lyrics video', 'tutorial', 'piano', 'acoustic', '翻唱', '伴奏',
              'カバー', '弾いてみた', '歌ってみた', 'off vocal', 'amv', 'fmv', 'mmd', 'fanmade',
              'fan made', 'mashup', '8 bit', '8bit', '1 hour', '1小时', 'loop', 'tiktok', 'type beat')

_jobs = {}
_jobs_lock = threading.Lock()


# ---- 来源识别 ------------------------------------------------------------------

def _host_is(host, *domains):
    """host 是 domains 之一或它们的子域名。只用 endswith 的话 evilyoutube.com 也算 youtube.com"""
    return any(host == d or host.endswith('.' + d) for d in domains)


def _host(url):
    try:
        return (urlparse(url).hostname or '').lower()
    except ValueError:
        return ''


def detect_source(url):
    try:
        parts = urlparse(url)
        parts.port
    except ValueError:
        return None
    if parts.scheme.lower() not in ('http', 'https'):
        return None
    host = (parts.hostname or '').lower()
    if _host_is(host, 'youtube.com') or host == 'youtu.be':
        return 'youtube' if 'list=' in url else None
    if _host_is(host, 'music.163.com') or host == '163cn.tv':
        return 'netease' if _netease_playlist_id(url) else None
    if host == 'open.spotify.com':
        return 'spotify' if re.search(r'/(playlist|album)/', url) else None
    if _host_is(host, 'y.qq.com'):
        if _qq_short_link(url) or _qq_playlist_id(url):
            return 'qqmusic'
    return None


def _qq_playlist_id(url):
    # 分享页 i2.y.qq.com/n3/other/pages/details/playlist.html?id=...、网页版 y.qq.com/n/ryqq/playlist/<id>
    if 'playlist' not in url and 'disstid' not in url:
        return None
    m = re.search(r'[?&](?:id|disstid)=(\d+)', url) or re.search(r'/playlist/(\d+)', url)
    return m.group(1) if m else None


def _qq_short_link(url):
    return urlparse(url).path.startswith('/base/fcgi-bin/u')  # c6.y.qq.com/base/fcgi-bin/u?__=xxxx


_NETEASE_TOKEN_RE = re.compile(r'[?&]id=(\d+)|playlist|\d')


def _netease_playlist_id(url):
    # 要的是 "playlist" 之后、中间没有数字的第一个 ?id= / &id=(#/playlist?id=、/m/playlist?id= 都算)。
    # 从左到右扫一遍记住状态,不用 playlist[^0-9]*?[?&]id= 这种回溯写法:长串 playlist 会平方级变慢
    seen = False
    for m in _NETEASE_TOKEN_RE.finditer(url):
        if m.group(1) is not None:
            if seen:
                return m.group(1)
            seen = False
        else:
            seen = m.group(0) == 'playlist'
    m = re.search(r'/playlist/(\d+)', url)
    return m.group(1) if m else None


# ---- 读取各来源的曲目 ---------------------------------------------------------------
# 每个曲目:{title, artist, duration, url(有直链时才有)}

def list_youtube(url):
    import yt_dlp

    opts = {'extract_flat': 'in_playlist', 'skip_download': True, 'quiet': True,
            'no_warnings': True, 'playlistend': _max_items()}
    cookie = var.config.get('youtube_dl', 'cookie_file', fallback='')
    if cookie:
        opts['cookiefile'] = cookie
    with yt_dlp.YoutubeDL(opts) as ydl:
        info = ydl.extract_info(url, download=False) or {}
    tracks = []
    for e in info.get('entries') or []:
        if not e:
            continue
        title = str(e.get('title') or '').strip()
        if title in _UNAVAILABLE_TITLES or e.get('availability') in ('private', 'needs_auth', 'subscriber_only'):
            continue
        link = e.get('url') or ''
        if not link.startswith('http') and e.get('id'):
            link = f"https://www.youtube.com/watch?v={e['id']}"
        if link:
            tracks.append({'title': title or link, 'artist': '', 'duration': e.get('duration') or 0,
                           'url': link})
    return str(info.get('title') or '').strip(), tracks


def list_netease(url):
    """歌单接口未登录只给前 10 首详情,但给全部曲目 id;剩下的用歌曲详情接口批量补。"""
    if _host(url) == '163cn.tv':  # 分享短链:一跳一跳地跟,不许跳出网易云
        url = util.resolve_redirects(url, lambda h: h == '163cn.tv' or _host_is(h, '163.com'),
                                     headers=NETEASE_HEADERS)
        if not url:
            raise ValueError('netease short link did not resolve to music.163.com')
    playlist_id = _netease_playlist_id(url)
    r = requests.get('https://music.163.com/api/v6/playlist/detail', params={'id': playlist_id},
                     headers=NETEASE_HEADERS, timeout=15)
    r.raise_for_status()
    data = r.json()
    playlist = data.get('playlist')
    if data.get('code') != 200 or not playlist:
        raise ValueError(f"netease playlist unavailable (code {data.get('code')})")
    ids = [t['id'] for t in playlist.get('trackIds') or []][:_max_items()]
    songs = {}
    for i in range(0, len(ids), 400):
        batch = ids[i:i + 400]
        r = requests.post('https://music.163.com/api/v3/song/detail',
                          data={'c': json.dumps([{'id': x} for x in batch])},
                          headers=NETEASE_HEADERS, timeout=20)
        r.raise_for_status()
        for s in r.json().get('songs') or []:
            songs[s['id']] = s
    tracks = []
    for song_id in ids:
        s = songs.get(song_id)
        if not s:
            continue
        tracks.append({'title': s.get('name', ''), 'artist': '/'.join(a.get('name', '') for a in s.get('ar') or []),
                       'duration': (s.get('dt') or 0) / 1000.0})
    return playlist.get('name', ''), tracks


SPOTIFY_EMBED_LIMIT = 100  # 公开嵌入页最多给这么多首


def list_spotify_embed(url):
    """Spotify 公开嵌入页(open.spotify.com/embed/...)不需要 API 凭据,但最多 100 首。"""
    m = re.search(r'/(playlist|album)/([A-Za-z0-9]+)', url)
    if not m:
        raise ValueError('not a spotify playlist/album url')
    r = requests.get(f"https://open.spotify.com/embed/{m.group(1)}/{m.group(2)}",
                     headers={'User-Agent': 'Mozilla/5.0'}, timeout=15)
    r.raise_for_status()
    data = re.search(r'<script id="__NEXT_DATA__" type="application/json">(.*?)</script>', r.text, re.S)
    if not data:
        raise ValueError('spotify embed page format changed')
    entity = json.loads(data.group(1))['props']['pageProps']['state']['data']['entity']
    tracks = [{'title': t.get('title', ''), 'artist': t.get('subtitle', ''),
               'duration': (t.get('duration') or 0) / 1000.0}
              for t in entity.get('trackList') or [] if t.get('title')]
    return entity.get('name') or entity.get('title') or '', tracks


QQ_HEADERS = {'Referer': 'https://y.qq.com/', 'User-Agent': 'Mozilla/5.0'}


def list_qqmusic(url):
    """QQ 音乐歌单接口一次返回全部曲目(实测 398 首一次拿全),不需要登录。"""
    if _qq_short_link(url):
        # 一跳一跳地跟:allow_redirects=True 会先请求完每一跳(哪怕跳去内网)才轮到我们检查
        resolved = util.resolve_redirects(url, lambda h: _host_is(h, 'qq.com'), method='GET',
                                          headers=QQ_HEADERS)
        if not resolved:
            raise ValueError('qq music short link left qq.com')
        url = resolved
    playlist_id = _qq_playlist_id(url)
    if not playlist_id:
        raise ValueError('not a qq music playlist link')
    r = requests.get('https://c.y.qq.com/qzone/fcg-bin/fcg_ucc_getcdinfo_byids_cp.fcg',
                     params={'type': 1, 'json': 1, 'utf8': 1, 'onlysong': 0, 'new_format': 1,
                             'disstid': playlist_id, 'format': 'json', 'platform': 'yqq.json',
                             'needNewCode': 0},
                     headers=QQ_HEADERS, timeout=20)
    r.raise_for_status()
    data = r.json()
    cdlist = data.get('cdlist') or []
    if data.get('code') != 0 or not cdlist:
        raise ValueError(f"qq music playlist unavailable (code {data.get('code')})")
    tracks = []
    for song in (cdlist[0].get('songlist') or [])[:_max_items()]:
        title = song.get('title') or song.get('name') or ''
        if not title:
            continue
        tracks.append({'title': title,
                       'artist': '/'.join(x.get('name', '') for x in song.get('singer') or []),
                       'duration': float(song.get('interval') or 0)})
    return cdlist[0].get('dissname', ''), tracks


def list_spotify(url):
    """返回 (标题, 曲目, 是否可能被截断)。先用免凭据的嵌入页;正好 100 首(可能被截断)
    且配置了 API 凭据时,改用 spotdl 读完整列表。"""
    has_creds = bool(var.config.get('spotify', 'client_id', fallback='').strip()
                     and var.config.get('spotify', 'client_secret', fallback='').strip())
    title, tracks, embed_error = '', None, None
    try:
        title, tracks = list_spotify_embed(url)
    except Exception as e:
        embed_error = e
        log.info("import: spotify embed failed for %s: %s", url, e)
    if tracks and (len(tracks) < SPOTIFY_EMBED_LIMIT or not has_creds):
        return title, tracks[:_max_items()], len(tracks) >= SPOTIFY_EMBED_LIMIT
    if has_creds:
        import media.spotify
        full = media.spotify.list_spotify_tracks(url)[:_max_items()]
        return title, [{'title': t.get('name', ''), 'artist': t.get('artist', ''),
                        'duration': t.get('duration') or 0} for t in full], False
    if tracks is not None:
        return title, tracks, False
    raise embed_error or ValueError('spotify playlist unavailable')


def _max_items():
    from web_users import MAX_ITEMS_PER_PLAYLIST
    return MAX_ITEMS_PER_PLAYLIST


# ---- YouTube 匹配 -----------------------------------------------------------------

_cc = {}


def _convert(text, config):
    """简繁转换(OpenCC 纯 Python 版,Apache-2.0);库不在时原样返回。"""
    if not text or not _HAS_CJK.search(text):
        return text or ''
    if config not in _cc:
        try:
            from opencc import OpenCC
            _cc[config] = OpenCC(config)
        except Exception:
            _cc[config] = None
    return _cc[config].convert(text) if _cc[config] else text


_HAS_CJK = re.compile(r'[\u4e00-\u9fff]')


def _norm(text):
    # 统一转成简体再比较:YouTube 上的中文歌大多是繁体标题,QQ / 网易云是简体
    text = _convert(text, 't2s')
    return re.sub(r'\s+', ' ', re.sub(r'[\W_]+', ' ', (text or '').lower())).strip()


#: 比这短的算片段(原曲是试听片段时去找完整版;没有原曲时长时也不收这么短的结果)
FULL_SONG_MIN = 60
#: 没有原曲时长可比(Auto Autopilot、片段版)时,结果最长这么多秒
NO_REFERENCE_MAX = 900
_SNIPPET_RE = re.compile(r'片段|snippet|preview|试听', re.I)
_BRACKETS_RE = re.compile(r'[(\[【（][^)\]】）]*[)\]】）]')
# (?<!\s):只从一段空白的开头试,长串空格不会平方级回溯
_VERSION_RE = re.compile(r'[(\[【（][^)\]】）]*[)\]】）]|(?<!\s)\s+-\s+.*$')


def core_title(title):
    """去掉 (Radio Edit) / [SKRLX TOOLS] / - Acoustic 之类的版本标注,只留歌名本体。"""
    core = _VERSION_RE.sub(' ', title or '')
    return _norm(core) or _norm(title)


def _artists(track):
    """歌手名 + 别名。QQ / 网易云常见 "小乐哥（王唯乐）" "隔壁老樊_樊凯杰" "蜡笔小心Carrie",
    YouTube 上一般只写其中一个,所以拆开分别比较。"""
    names = []
    for a in re.split(r'[/&,、]| feat\.? | x ', (track.get('artist') or '').lower()):
        a = a.strip()
        if not a:
            continue
        names.append(a)
        for part in re.split(r'[()（）_]+', a):
            part = part.strip()
            if part and part != a:
                names.append(part)
        mixed = re.match(r'^([\u4e00-\u9fff]{2,})([a-z][a-z .]*)$', a)  # 中文名+英文名连写
        if mixed:
            names += [mixed.group(1), mixed.group(2).strip()]
    return list(dict.fromkeys(n for n in names if len(n) > 1 or not n.isascii()))


def _word_in(word, text):
    """英文按整词比较("drive" 不该命中 "drive-ins"),中日文没有空格只能按子串。"""
    if word.isascii():
        return re.search(r'(?<![a-z0-9])' + re.escape(word) + r'(?![a-z0-9])', text) is not None
    return word in text


def score_candidate(track, cand):
    """分数越低越好;None 表示不可接受。"""
    title, ctitle = _norm(track['title']), _norm(cand.get('title'))
    channel = (cand.get('channel') or cand.get('uploader') or '').lower()
    score = 0.0
    want, got = track.get('duration') or 0, cand.get('duration') or 0
    if not got:
        # 平铺搜索结果里没有时长的是直播、待首播和 Shorts 之类,不是一首歌的正片。
        # 实测 Auto Autopilot 要 Tycho 的歌,配上了没有时长的 "Intro Tycho Video’s"
        return None
    snippet = bool(want and (want < FULL_SONG_MIN or _SNIPPET_RE.search(track['title'])))
    if snippet:
        want = 0  # "片段版"/试听片段:要找的是完整版,时长没有参考价值(下面改为必须歌手对得上)
    if not want and not FULL_SONG_MIN <= got <= NO_REFERENCE_MAX:
        return None  # 没有时长可比时,至少别配上 Shorts 片段或几十分钟的串烧/合集
    if want and got:
        diff = abs(want - got)
        if diff > 45:
            return None  # 官方 MV 带片头片尾也就差半分钟左右,再多基本是别的版本/别的歌
        # 15 秒以内(MV 片头片尾,SponsorBlock 会跳掉)只算小差别,再往上才明显扣分
        score += diff * 0.3 if diff <= 15 else 4.5 + (diff - 15)
    else:
        score += 20
    if title and title not in ctitle:
        # 原曲名不在结果标题里:按词的重合度扣分
        words = set(title.split())
        overlap = len(words & set(ctitle.split())) / max(1, len(words))
        if overlap < 0.5:
            score += 60
        else:
            score += 20 * (1 - overlap)
    # 否决:歌名本体的词一半以上都不在结果标题里,基本是别的歌。
    # 例外:时长几乎一致(5 秒内)且歌手对得上,兜住简繁体写法不同之类的情况
    # 按子串算重合:中日文标题不用空格分词("周杰伦晴天"也要能命中"晴天")
    core_words = {w for w in core_title(track['title']).split() if len(w) > 1 or not w.isascii()}
    core_overlap = sum(1 for w in core_words if _word_in(w, ctitle)) / max(1, len(core_words))
    artists = _artists(track)
    artist_hit = any(_norm(a) and (_word_in(_norm(a), _norm(channel)) or _word_in(_norm(a), ctitle)) for a in artists)
    # 歌名本体只有一两个词时必须全对上(否则 "SMOKE ALT" 会被 "Bring Smoke" 顶替)。
    # 简繁写法差异已在 _norm 里统一成简体,这里不再给"时长一样就放行"的例外:
    # 实测它会把同一歌手、同样时长的另一首歌放进来
    needed = 1.0 if len(core_words) <= 2 else 0.6
    if core_words and core_overlap < needed:
        return None
    if artists and not artist_hit and (snippet or not core_words):
        return None  # 片段版 / 纯符号歌名(❤、☽)没有别的依据,必须歌手对得上
    if artists and not artist_hit:
        # 歌手对不上时只能靠歌名:"鸽子""野""Drive" 这种太短的歌名会配上不相干的视频
        cjk_chars = sum(len(re.findall(r'[\u3040-\u30ff\u4e00-\u9fff]', w)) for w in core_words)
        ascii_words = sum(1 for w in core_words if w.isascii())
        if cjk_chars < 3 and ascii_words < 2:
            return None
    if artists and not artist_hit and want and got and abs(want - got) > 20:
        return None  # 歌手对不上、时长也差得多:多半是别人的同名歌
    for word in _BAD_WORDS:
        if re.search(r'(?<![a-z])' + re.escape(word) + r'(?![a-z])', ctitle) and word not in title:
            score += 45
    if channel.endswith(' - topic'):
        score -= 15  # YouTube 自动生成的官方音频频道
    if 'official' in ctitle or 'official' in channel or 'vevo' in channel:
        score -= 12
    if any(a.strip() and a.strip() in channel for a in artists):
        score -= 10
    elif artists and not any(_norm(a) and _norm(a) in ctitle for a in artists):
        score += 15
    return score


def search_youtube(query, limit=6):
    import yt_dlp

    opts = {'extract_flat': True, 'skip_download': True, 'quiet': True, 'no_warnings': True}
    with yt_dlp.YoutubeDL(opts) as ydl:
        info = ydl.extract_info(f"ytsearch{limit}:{query}", download=False) or {}
    return [e for e in info.get('entries') or [] if e and e.get('id')]


def _clean_query(text):
    # yt-dlp 的 ytsearch 遇到 "/" 直接返回空结果(多歌手 "A/B/C" 很常见),方括号标签也只会干扰搜索
    text = re.sub(r'\[[^\]]*\]|【[^】]*】', ' ', text)
    return re.sub(r'\s+', ' ', re.sub(r'[/\\|]+', ' ', text)).strip()


def match_on_youtube(track, search=search_youtube):
    """返回 YouTube 链接,没有合适结果返回 None。search 可注入(测试用)。"""
    found = find_on_youtube(track, search)
    return found['url'] if found else None


def find_on_youtube(track, search=search_youtube):
    """-> 选中的那个搜索结果 {'url', 'title', 'duration'}(视频本身的标题和时长),没有合适的返回 None。
    入队时拿它先占位,不用等读完信息队列里才不是一串链接。"""
    artists = _artists(track)
    # 查询只用歌名本体:括号里的别名/版本("(劳伦斯先生圣诞快乐)(Inst.)")只会把搜索带偏
    title = _BRACKETS_RE.sub(' ', track['title']).strip() or track['title']
    base = _clean_query(f"{track.get('artist') or ''} {title}")
    queries = [base, _convert(base, 's2t')]  # 简体搜不到时用繁体再搜一次
    if len(artists) > 1:
        queries.append(_clean_query(f"{artists[0]} {title}"))  # 歌手太多时只带第一位再试
    queries = [q for i, q in enumerate(queries) if q and q not in queries[:i]]
    if not queries:
        return None
    candidates = []
    for query in queries:
        try:
            candidates = search(query)
        except Exception as e:
            log.info("import: youtube search failed for %r: %s", query, e)
            candidates = []
        if any(score_candidate(track, c) is not None for c in candidates):
            break
    best, best_score = None, None
    for cand in candidates:
        s = score_candidate(track, cand)
        if s is not None and (best_score is None or s < best_score):
            best, best_score = cand, s
    if best is None:
        return None
    url = best.get('url') if str(best.get('url', '')).startswith('http') \
        else f"https://www.youtube.com/watch?v={best['id']}"
    try:
        duration = int(best.get('duration') or 0)
    except (TypeError, ValueError):
        duration = 0
    return {'url': url, 'title': str(best.get('title') or '').strip(), 'duration': duration}


# ---- 任务 ----------------------------------------------------------------------

def get_job(job_id):
    return _jobs.get(job_id)


def start_import(owner, url, playlist_id=None, name=None):
    job_id = uuid.uuid4().hex
    with _jobs_lock:
        for old in [k for k, v in _jobs.items() if time.time() - v['started'] > 3600]:
            del _jobs[old]
        _jobs[job_id] = {'id': job_id, 'owner': owner, 'url': url, 'source': detect_source(url),
                         'status': 'listing', 'total': 0, 'processed': 0, 'matched': 0,
                         'started': time.time()}
    threading.Thread(target=run_import, args=(job_id, owner, url, playlist_id, name),
                     name="PlaylistImport", daemon=True).start()
    return job_id


def run_import(job_id, owner, url, playlist_id, name, search=search_youtube):
    from web_users import NAME_MAX_LEN, entry_from_url

    job = _jobs[job_id]
    source = job['source']
    try:
        if source == 'youtube':
            title, tracks = list_youtube(url)
        elif source == 'netease':
            title, tracks = list_netease(url)
        elif source == 'qqmusic':
            title, tracks = list_qqmusic(url)
        elif source == 'spotify':
            title, tracks, truncated = list_spotify(url)
            if truncated:
                job['note'] = 'spotify_truncated'  # 只拿到前 100 首,配置 API 凭据可导入完整歌单
        else:
            raise ValueError('unsupported source')
    except Exception as e:
        log.warning("import: listing %s failed: %s", url, e)
        error = 'spotify_not_configured' if 'not configured' in str(e) else 'list_failed'
        job.update(status='error', error=error, detail=str(e)[-300:])
        return
    if not tracks:
        job.update(status='error', error='no_entries')
        return
    job.update(status='matching', total=len(tracks), source_title=title)

    counter_lock = threading.Lock()

    def label(track):
        text = f"{track['artist']} - {track['title']}" if track.get('artist') else track['title']
        return text[:300]

    def resolve(track):
        link = track.get('url') or match_on_youtube(track, search)
        with counter_lock:
            job['processed'] += 1
            if link:
                job['matched'] += 1
        return entry_from_url(link, label(track), track.get('duration') or 0) if link else None

    if source == 'youtube':
        results = [resolve(t) for t in tracks]
    else:
        with ThreadPoolExecutor(max_workers=MATCH_WORKERS) as pool:
            results = list(pool.map(resolve, tracks))  # map 保持原歌单顺序
    entries = [e for e in results if e]
    unmatched = [label(t) for t, e in zip(tracks, results) if e is None][:50]
    try:
        if playlist_id is None:
            playlist_id = var.user_db.create_playlist(owner, (name or title or 'Imported')[:NAME_MAX_LEN])
        added = var.user_db.add_items(owner, playlist_id, entries)
    except ValueError:
        job.update(status='error', error='too_many_playlists')
        return
    if added is None:
        job.update(status='error', error='playlist_not_found')
        return
    job.update(status='done', playlist_id=playlist_id, added=added, unmatched=unmatched)
    log.info("import: %s imported %d/%d from %s (%s)", owner, added, len(tracks), url, source)
