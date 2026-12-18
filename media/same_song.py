"""同一首歌的不同视频:认歌有多可信(metadata['recog'])和曲库去重(按服务器)。

认歌的可信度(recog = {by, level, ref},由 media/artwork.py 认出歌名时写)
  by     ytdlp(视频自带的官方歌名) / card(YouTube「Music」卡片) / netease / itunes / deezer(按标题查曲库)
         / shazam(听歌识曲) / stored(这次改动之前认的,只按库里存的字段重算,见 backfill)
  ref    曲库自己的曲目编号("netease:186016"、"itunes:…"、"deezer:…"、"shazam:<track key>"),没有是 None
  level  sure   视频自带官方歌名;或者认出的歌名和歌手都能在视频标题(歌手也可以在 UP 主,
                写法按歌手架的别名分组:iTunes 的 "Jay Chou" 对得上标题里的 "周杰伦")里找到,
                曲库给了时长的还要和视频时长对得上(durations_match)
         guess  有反证:认出的是标题没提到的另一个版本(artwork.is_variant);
                或者听歌识曲认出的歌名、歌手和标题 / UP 主一个字都不沾;
                或者歌手名就是歌名("七里香 歌词版" → iTunes 上叫 "七里香" 的歌手),
                除非视频自己的歌手(yt-dlp)/ UP 主就是这个名字
         likely 其余(过了原来的关卡,但标题证实不了)
  用法:guess 不改显示的歌名、不去重;likely 改歌名、不去重;sure 两样都做。
  没有 recog 的旧记录读的时候当 likely。

  依据(2026-12-17 清空前的曲库备份,596 首视频,516 首认出了歌名,标题和歌名逐条对过):
    sure 350(标题里歌名、歌手都有,抽查没有认错的)
    likely 154:多是标题只有歌名(137,"Cherry Candy" "雪人",歌手要靠曲库)、曲库给的是译名 / 罗马音
      ("偏偏喜歡你" → "Only Love You"、"初恋" → "Hatsukoi",6 + 4),也有翻唱认成原唱
      ("甄妮《我曾用心爱着你》" → 潘美辰):能显示,不能拿来去重
    guess 12:11 首是听歌识曲认出的歌和标题毫不相干,其中 8 首明显认错
      ("Jan - 问 (DJ版)" → "好可惜 (DJ京仔版)"、"陳綺貞【太聰明】" → "梦我不行了 (独白治愈BGM)");
      1 首认成了标题没提到的版本

同一首(same):同一个视频(vid,不管链接怎么写);或者两边都是 sure,并且
  - 曲目编号相同,或者歌名一样(artwork.full_key:括号里的版本也要一样)、歌手对得上
    (主唱相同,一边的歌手是另一边的子集:"伍佰 & China Blue" 和 "伍佰" 算同一首;
    同一位歌手的不同写法按别名分组算一位);
  - 两个视频标题里的版本标注一样(live / remix / cover / 翻唱 / 伴奏 / DJ版 / sped up / nightcore / 中文版…:
    artwork.is_variant 双向查,再比一次两边标注的个数);
  - 时长对得上:差不超过 max(15 秒, 较短的 15%)。MV 片头片尾实测多出 21-35 秒
    ("La La La" 223/244、"追梦赤子心" 285/320);"Just the Two of Us" 239/447 是另一个剪辑版,不算。
    "(歌词版)" "(高音质版)" 这类画面 / 音质的"版"不算版本("海芋恋 萧敬腾 (歌词版)" 和录音棚版是同一首)。
  备份里按这条规则是同一首的有 10 对,8 组,没有误并(scripts/list_duplicate_songs.py 列出来);
  同名不同歌手("情人" Beyond / 刀郎、"Last Christmas" Wham! / Ariana Grande)、
  remix("Closer" 80s Remix)、剪辑版("Just the Two of Us" 239/447 秒)都分开。

去重(合约 §2,按服务器 G):D 被认成和 G 曲库里更早的 O 是同一首时
  1. D 还没开始放:队列里那一条原地换成 O(位置、点歌人、uid、分组、点歌时间不变),没人要的下载取消;
  2. D 正在放:放完,这次播放记到 O 上(play_history.via_id = D),跳过也标在这一条上;
  3. 记 music_same(merged);去掉 D 在 G 的来历(O 在 G 没来历时把点歌人给 O);G 的曲库从此不显示 D;
  4. D 不在任何队列、没在放、没有服务器把它当自己曲库的歌时:缓存文件、封面、歌词和 music 行悄悄删掉;
  5. 之后在 G 再点 D 的链接(或同一个视频的别的写法):点的时候就换成 O,不下载 D;
  6. 别的服务器自己的 D 不动;
  7. 已经在曲库里的重复不自动并(D 在 G 早就有来历的不算新点的)。
  拆开(split):D 回到 G 的曲库、播放记录和来历都还原,这一对在 G 再也不并。

线程:认歌在 Artwork 线程(on_recognised),点歌在校验线程(on_request),开播在播放循环(on_launch),
拆开在 Web 线程(split)。同一首不会并两次靠 music_same 的主键(谁先写进去谁并);
队列只在 playlist_lock 里换。
"""

import contextlib
import importlib
import json
import logging
import os
import re
import sqlite3
import threading
import time
from collections import Counter

import util
import variables as var
from media import artwork

log = logging.getLogger("bot")

URL_TYPES = ('url', 'url_from_playlist')
LEVELS = ('sure', 'likely', 'guess')
MIN_DURATION_SLACK = 15    # 秒
DURATION_SLACK_RATIO = 0.15
# 点歌时间和来历时间的误差:来历是校验时按点歌时间记的,同一次点歌两边几乎一样
NEW_REQUEST_SLACK = 2.0
# 下载中止的原因(URLItem._abort_reason):并掉了,不是失败
MERGED = 'merged'

_ID_RE = re.compile(r'^[0-9a-f]{32}$')
_PART_RE = re.compile(r'^\d{1,4}$')
# artwork 的两张版本表都没有的:语言版本
_LANGUAGE_VERSION = re.compile(r'(?:中文|粤语|粵語|国语|國語|台语|台語|日文|日语|韩文|韓文|英文)版|'
                               r'\b(?:chinese|japanese|korean|english|cantonese|mandarin)\s+ver', re.I)
# 画面 / 音质 / 字幕的"版",不是另一个版本(比较前已经 _base 过:小写、简体)
_QUALITY_VERSION = re.compile(r'(?:动态歌词|歌词|高音质|无损|完整|官方|字幕|中字|高清|mv|pv)版')


# ---- 认的是哪个视频 ---------------------------------------------------------------

def vid_of(url, info=None):
    """"youtube:<id>" / "bilibili:<BV>[:p<n>]";链接认不出时用 yt-dlp 读到的 extractor:id;都没有是 None。
    youtu.be/X、watch?v=X&t=30、music.youtube.com/watch?v=X 都是同一个。"""
    from media import sponsorblock
    ref = sponsorblock.video_ref(url or '')
    if ref:
        service, video_id, part = ref
        part = str(part or '')
        return f"{service}:{video_id}" + (f":p{part}" if _PART_RE.fullmatch(part) and part != '1' else '')
    info = info or {}
    key, video_id = info.get('extractor_key'), info.get('id')
    if key and video_id:
        return f"{str(key).lower()}:{video_id}"
    return None


# ---- 可信度 ----------------------------------------------------------------------

class Aliases:
    """同一位歌手的不同写法:曲库歌手架的分组(artist_alias,media/artists.group_names 算的),
    写法取自歌手架(music_artist)和查过的歌手名(artist_lookup)。"周杰伦" 和 "Jay Chou" 是一组。"""

    def __init__(self, groups=None, spellings=None):
        self.groups = groups or {}        # artist_key -> 组
        self._spellings = spellings or {}  # 组 -> [写法]

    @classmethod
    def read(cls, conn):
        """从曲库读;还没有歌手架的表(没迁移过的库)就是没有别名。"""
        from media import artist_rules as rules
        try:
            groups = dict(conn.execute("SELECT key, grp FROM artist_alias").fetchall())
            names = conn.execute("SELECT DISTINCT key, name FROM music_artist").fetchall()
            found = [f for f, in conn.execute("SELECT found FROM artist_lookup")]
        except sqlite3.Error:
            return cls()
        spellings = {}
        for key, name in names:
            if key in groups:
                spellings.setdefault(groups[key], []).append(name)
        for text in found:
            try:
                people = json.loads(text or '[]')
            except ValueError:
                continue
            for person in people if isinstance(people, list) else []:
                for name in person if isinstance(person, list) else []:
                    group = groups.get(rules.artist_key(name)) if isinstance(name, str) else None
                    if group is not None:
                        spellings.setdefault(group, []).append(name)
        return cls(groups, {g: list(dict.fromkeys(names)) for g, names in spellings.items()})

    def group(self, name):
        """name 所在的组;不在任何组里就是它自己的 key。"""
        from media import artist_rules as rules
        base = artwork.key(name)
        return self.groups.get(rules.artist_key(name)) or self.groups.get(base) or base

    def spellings(self, name):
        from media import artist_rules as rules
        group = self.groups.get(rules.artist_key(name)) or self.groups.get(artwork.key(name))
        return self._spellings.get(group, []) if group else []


NO_ALIASES = Aliases()


def aliases():
    """这个 bot 曲库现在的别名分组;没有曲库(内存库)时是空的。"""
    path = _db_path()
    if not path:
        return NO_ALIASES
    conn = _connect()
    try:
        return Aliases.read(conn)
    finally:
        conn.close()


def _flat(text):
    return re.sub(r'[\W_]+', '', artwork._base(text or ''))


def _track_in(track, title):
    hay = _flat(title)
    for k in {artwork.key(track), artwork.full_key(track)}:
        if k and (k == hay or (k in hay and len(k) >= (3 if k.isascii() else 2))):
            return True
    return False


def _artist_in(artist, text, names=NO_ALIASES):
    """认出的歌手(任何一种写法)出现在 text 里:iTunes 给 "Jay Chou",标题写的是 "周杰伦"。"""
    found = artwork._artist_names([artist or ''])
    found += [s for name in list(found) for s in names.spellings(name)]
    return artwork.artist_in(found, artwork.words(text))


def _uploader(uploader):
    # "xxx - Topic" 是 YouTube 自动生成的歌手频道(和 artwork.resolve 一样去掉)
    return re.sub(r'\s*-\s*topic$|vevo$', '', uploader or '', flags=re.I)


def durations_match(a, b):
    """两个时长(秒)算不算同一首;有一边不知道就不拿时长否定。"""
    try:
        a, b = float(a or 0), float(b or 0)
    except (TypeError, ValueError):
        return True
    if a <= 0 or b <= 0:
        return True
    return abs(a - b) <= max(MIN_DURATION_SLACK, DURATION_SLACK_RATIO * min(a, b))


def confidence(by, track, artist, title, uploader='', duration=0, provider_duration=0, album='', heard=False,
               names=NO_ALIASES, video_artist=''):
    """认出的 (track, artist) 有多可信:'sure' / 'likely' / 'guess';没认出歌名是 None。
    heard:是听歌识曲认的(只有它会认出和标题毫不相干的歌)。names:歌手的别名分组(aliases())。
    video_artist:yt-dlp 读到的视频自己的歌手。规则和依据见模块说明。"""
    if not track:
        return None
    if by == 'ytdlp':
        return 'sure'
    if artwork.is_variant({'title': track, 'album': album}, title):
        return 'guess'
    if artwork.key(artist) and artwork.key(artist) == artwork.key(track) \
            and not _artist_in(artist, f"{_uploader(uploader)} {video_artist}", names):
        # 歌手名就是歌名("七里香 歌词版" → iTunes 上叫 "七里香" 的歌手唱的七里香):标题里的歌名
        # 证明不了歌手,多半是同名的错结果;视频自己的歌手 / UP 主是这个名字才算
        return 'guess'
    track_in = _track_in(track, title)
    artist_in = _artist_in(artist, f"{title} {_uploader(uploader)}", names)
    if track_in and artist_in and durations_match(duration, provider_duration):
        return 'sure'
    if heard and not track_in and not artist_in:
        return 'guess'
    return 'likely'


def recog_for(item, by, ref=None, provider_duration=0, video_artist=''):
    """按条目上刚写好的 track / artist 算 recog。video_artist:yt-dlp 读到的视频自己的歌手。"""
    level = confidence(by, getattr(item, 'track', '') or '', getattr(item, 'artist', '') or '',
                       getattr(item, 'title', '') or '', getattr(item, 'uploader', '') or '',
                       getattr(item, 'duration', 0) or 0, provider_duration or 0,
                       getattr(item, 'album', '') or '', heard=by == 'shazam', names=aliases(),
                       video_artist=video_artist or '')
    if level is None:
        return None
    return {'by': by, 'level': level, 'ref': str(ref) if ref else None}


def stored_recog(meta, title, names=NO_ALIASES):
    """这次改动之前认的(没有 recog):只按存着的字段重算,不联网。by = stored,没有 ref。"""
    level = confidence('stored', meta.get('track') or '', meta.get('artist') or '', title or '',
                       meta.get('uploader') or '', meta.get('duration') or 0, 0, meta.get('album') or '',
                       heard=meta.get('shazam') == 'done', names=names)
    return {'by': 'stored', 'level': level, 'ref': None} if level else None


def level_of(recog):
    """读的时候:没有 recog 当 likely(合约 §1)。"""
    level = (recog or {}).get('level') if isinstance(recog, dict) else None
    return level if level in LEVELS else 'likely'


# ---- 是不是同一首 ------------------------------------------------------------------

def facts(source):
    """条目对象或 music 行(dict)→ 比较用的字段。"""
    get = source.get if isinstance(source, dict) else (lambda name, default=None: getattr(source, name, default))
    url = get('url', '') or ''
    recog = get('recog', None)
    return {
        'id': get('id', '') or '',
        'title': get('title', '') or '',
        'duration': get('duration', 0) or 0,
        'track': get('track', '') or '',
        'artist': get('artist', '') or '',
        'url': url,
        'vid': get('vid', None) or vid_of(url),
        'recog': recog if isinstance(recog, dict) else None,
    }


def _without_quality(title):
    # "(歌词版)" "(高音质版)" 是同一个录音,但会被 artwork._VARIANT 的 "版)" 当成另一个版本
    return _QUALITY_VERSION.sub(' ', artwork._base(title))


def _markers(title):
    text = _without_quality(title)
    found = Counter(m.group(0).strip() for m in artwork._VARIANT.finditer(text))
    found.update(m.group(0).strip() for m in artwork._SKIP.finditer(text))
    found.update(m.group(0).strip() for m in _LANGUAGE_VERSION.finditer(text))
    return found


def variant_gap(title_a, title_b):
    """一边的标题带着另一边没有的版本标注。"""
    a, b = _without_quality(title_a), _without_quality(title_b)
    return artwork.is_variant(a, b) or artwork.is_variant(b, a) or _markers(title_a) != _markers(title_b)


def _artist_keys(artist, names=NO_ALIASES):
    keys = []
    for name in artwork._artist_names([artist or '']):
        k = names.group(name)
        if k and k not in keys:
            keys.append(k)
    return keys


def artists_match(a, b, names=NO_ALIASES):
    """主唱相同、一边的歌手是另一边的子集;同一位歌手的不同写法(names 的分组)算同一位。"""
    ka, kb = _artist_keys(a, names), _artist_keys(b, names)
    if not ka or not kb or ka[0] != kb[0]:
        return False
    return set(ka) <= set(kb) or set(kb) <= set(ka)


def same(a, b, names=NO_ALIASES):
    """a、b 是 facts()。同一首返回依据('vid' / 'ref' / 'name'),否则 None。规则见模块说明。
    names:歌手的别名分组(aliases())。"""
    if a['vid'] and a['vid'] == b['vid']:
        return 'vid'
    if level_of(a['recog']) != 'sure' or level_of(b['recog']) != 'sure' or not a['recog'] or not b['recog']:
        return None
    if variant_gap(a['title'], b['title']) or not durations_match(a['duration'], b['duration']):
        return None
    ref_a, ref_b = a['recog'].get('ref'), b['recog'].get('ref')
    if ref_a and ref_a == ref_b:
        return 'ref'
    track_a, track_b = artwork.full_key(a['track']), artwork.full_key(b['track'])
    if track_a and track_a == track_b and artists_match(a['artist'], b['artist'], names):
        return 'name'
    return None


def duplicates(rows, names=NO_ALIASES):
    """曲库里按 same() 是同一首的 [(a, b, 依据)](rows 是 music 行 dict,a 是先进库的)。
    只读;没有 recog 的旧记录按 stored_recog 现算。scripts/list_duplicate_songs.py 用。"""
    songs = []
    for row in rows:
        if row.get('type') not in URL_TYPES:
            continue
        if not isinstance(row.get('recog'), dict) and row.get('track'):
            row = dict(row, recog=stored_recog(row, row.get('title'), names))
        songs.append((row, facts(row)))
    buckets = {}
    for index, (row, f) in enumerate(songs):
        keys = [('vid', f['vid'])] if f['vid'] else []
        if level_of(f['recog']) == 'sure' and f['recog']:
            keys.append(('track', artwork.full_key(f['track'])))
            if f['recog'].get('ref'):
                keys.append(('ref', f['recog']['ref']))
        for k in keys:
            buckets.setdefault(k, []).append(index)
    found, seen = [], set()
    for members in buckets.values():
        for i, a in enumerate(members):
            for b in members[i + 1:]:
                pair = (min(a, b), max(a, b))
                if pair in seen:
                    continue
                seen.add(pair)
                basis = same(songs[pair[0]][1], songs[pair[1]][1], names)
                if basis:
                    found.append((songs[pair[0]][0], songs[pair[1]][0], basis))
    return found


# ---- 表 --------------------------------------------------------------------------

_merged = {}  # guild -> {D: O}:队列每秒都有人看,每条都去查库太多;写的时候清掉


def _db_path():
    # 不存曲库(save_music_library 关掉)时是 :memory:,每次连上都是空库:没有可去重的
    path = getattr(getattr(var, 'music_db', None), 'db_path', None)
    return path if isinstance(path, str) and path and path != ':memory:' else None


def _connect():
    return sqlite3.connect(_db_path(), timeout=10)


def _guild(guild_id):
    return str(guild_id or '')


def _forget_cache():
    _merged.clear()
    _merged_vids.clear()


def _merged_map(guild_id):
    path, guild_id = _db_path(), _guild(guild_id)
    if not path:
        return {}
    found = _merged.get((path, guild_id))
    if found is None:
        conn = _connect()
        try:
            found = dict(conn.execute("SELECT item_id, same_as FROM music_same "
                                      "WHERE guild_id=? AND state='merged'", (guild_id,)).fetchall())
        except sqlite3.Error:
            return {}  # 还没迁移过的库、内存库:当作没有
        finally:
            conn.close()
        _merged[(path, guild_id)] = found
    return found


_merged_vids = {}  # (库, guild) -> {vid: O},和 _merged 一起清


def _merged_vid_map(guild_id):
    path, guild_id = _db_path(), _guild(guild_id)
    if not path:
        return {}
    found = _merged_vids.get((path, guild_id))
    if found is None:
        conn = _connect()
        try:
            found = dict(conn.execute("SELECT vid, same_as FROM music_same WHERE guild_id=? AND state='merged' "
                                      "AND vid IS NOT NULL AND vid != ''", (guild_id,)).fetchall())
        except sqlite3.Error:
            return {}
        finally:
            conn.close()
        _merged_vids[(path, guild_id)] = found
    return found


def has_merged(guild_id):
    """这个服务器有没有并过的视频(查曲库时要不要加条件)。"""
    return bool(_merged_map(guild_id))


def merged_into(guild_id, item_id):
    """在这个服务器,item_id 并进了哪首;没有是 None。"""
    return _merged_map(guild_id).get(str(item_id or ''))


def original_for(guild_id, item_id, vid=None):
    """点的这个链接在这个服务器该换成哪首:它自己并过,或者同一个视频(vid,别的写法)并过。不联网。"""
    return merged_into(guild_id, item_id) or (_merged_vid_map(guild_id).get(vid) if vid else None)


def stored_vid(url, snapshot):
    """music_same 里已有的一行是哪个视频:当时的 music 行记着的,没有就按链接算。"""
    music = _load(snapshot).get('music')
    vid = music.get('vid') if isinstance(music, dict) else None
    return vid if isinstance(vid, str) and vid else vid_of(url)


def _row(guild_id, item_id):
    conn = _connect()
    try:
        return conn.execute("SELECT same_as, state, snapshot, url, decided_at, requester, requester_id, asked_at "
                            "FROM music_same WHERE guild_id=? AND item_id=?",
                            (_guild(guild_id), str(item_id))).fetchone()
    finally:
        conn.close()


def merged_list(guild_id, original_id):
    """并进 original_id 的视频:[{id, raw_title, since}],早的在前。"""
    conn = _connect()
    try:
        rows = conn.execute("SELECT item_id, snapshot, url, decided_at FROM music_same "
                            "WHERE guild_id=? AND same_as=? AND state='merged' ORDER BY decided_at, item_id",
                            (_guild(guild_id), str(original_id))).fetchall()
    finally:
        conn.close()
    out = []
    for item_id, snapshot, url, since in rows:
        music = (_load(snapshot).get('music') or {})
        out.append({'id': item_id, 'raw_title': music.get('title') or url or item_id, 'since': since})
    return out


def merged_count(guild_id, ids):
    """{id: 并进它的视频数},没有的是 0。"""
    ids = [str(i) for i in ids]
    counts = Counter(o for o in _merged_map(guild_id).values())
    return {i: counts.get(i, 0) for i in ids}


def same_as(guild_id, item_id):
    """队列里这一条是并进别的歌的视频时:{"id": O, "name": O 显示的歌名};否则 None。"""
    original = merged_into(guild_id, item_id)
    if not original:
        return None
    return {'id': original, 'name': _shown_title(original, guild_id)}


def _load(snapshot):
    try:
        value = json.loads(snapshot or '{}')
    except ValueError:
        return {}
    return value if isinstance(value, dict) else {}


def _song_name():
    """名字修正(media/song_name.py)。导入不了时当作没有任何修正。"""
    # import_module goes through sys.modules; `from media import song_name` would take the package
    # attribute and ignore a module that was swapped out or blocked there
    try:
        return importlib.import_module('media.song_name')
    except ImportError:
        return None


def has_fix(guild_id, item_id):
    module = _song_name()
    if module is None:
        return False
    try:
        return bool(module.has_fix(guild_id, item_id))
    except Exception:
        log.debug("same song: could not read the name fix of %s", util.for_log(item_id), exc_info=True)
        return False


def _shown_title(item_id, guild_id):
    item = _item_or_row(item_id)
    if item is None:
        return ''
    module = _song_name()
    if module is not None:
        try:
            return module.shown(item, guild_id).title
        except Exception:
            log.debug("same song: could not read the shown name of %s", util.for_log(item_id), exc_info=True)
    get = item.get if isinstance(item, dict) else (lambda name, default=None: getattr(item, name, default))
    return get('track', '') or get('title', '') or ''


def _item_or_row(item_id):
    cache = getattr(var, 'cache', None)
    item = cache.get(item_id) if cache is not None else None
    if item is not None:
        return item
    db = getattr(var, 'music_db', None)
    return db.query_music_by_id(item_id) if db is not None else None


# ---- 找原来那首 ------------------------------------------------------------------

def _origin(conn, item_id, guild_id):
    return conn.execute("SELECT added_at, requester, requester_id, asked_at FROM music_origin "
                        "WHERE item_id=? AND guild_id=?", (item_id, guild_id)).fetchone()


def _added_at(conn, item_id, guild_id):
    """这首在这个服务器什么时候进的曲库:有来历看来历,没有看 music 行建的时间。"""
    origin = _origin(conn, item_id, guild_id)
    if origin and origin[0] is not None:
        return float(origin[0])
    row = conn.execute("SELECT CAST(strftime('%s', create_at) AS REAL) FROM music WHERE id=?",
                       (item_id,)).fetchone()
    return float(row[0]) if row and row[0] is not None else None


def _rows_like(conn, pattern):
    rows = []
    for item_id, item_type, title, metadata in conn.execute(
            "SELECT id, type, title, metadata FROM music WHERE id != 'info' AND type IN ('url', 'url_from_playlist') "
            "AND metadata LIKE ?", (pattern,)):
        try:
            meta = json.loads(metadata or '{}')
        except ValueError:
            continue
        meta.update(id=item_id, type=item_type, title=title or '')
        rows.append(meta)
    return rows


def _candidates(conn, d):
    """可能和 d 是同一首的曲库条目(先用 LIKE 粗筛,same() 再细判)。"""
    found = {}
    if d['vid']:
        # 旧记录没存 vid,但链接里有视频编号
        video_id = d['vid'].split(':')[1]
        for meta in _rows_like(conn, f"%{video_id}%"):
            found[meta['id']] = meta
    if level_of(d['recog']) == 'sure' and d['recog']:
        for meta in _rows_like(conn, '%"level": "sure"%'):
            found[meta['id']] = meta
    found.pop(d['id'], None)
    return list(found.values())


def find_original(guild_id, d, asked_at=None):
    """d(facts)在这个服务器该并进哪首:(O 的 id, 依据) 或 None。条件见模块说明。"""
    guild_id = _guild(guild_id)
    if not _db_path() or not d['id'] or merged_into(guild_id, d['id']):
        return None
    from bot import library_scope
    conn = _connect()
    try:
        if conn.execute("SELECT 1 FROM music_same WHERE guild_id=? AND item_id=?",
                        (guild_id, d['id'])).fetchone():
            return None  # 拆开过(或别的线程刚并了):不再自动并
        origin = _origin(conn, d['id'], guild_id)
        asked = asked_at if asked_at is not None else time.time()
        if origin and origin[0] is not None and float(origin[0]) < asked - NEW_REQUEST_SLACK:
            return None  # 早就在这里的曲库里:已有的重复不自动并(列出来让人决定)
        d_added = min(asked, float(origin[0])) if origin and origin[0] is not None else asked
        best = None
        names = Aliases.read(conn)
        for meta in _candidates(conn, d):
            basis = same(d, facts(meta), names)
            if not basis:
                continue
            o = meta['id']
            added = _added_at(conn, o, guild_id)
            if added is None or added >= d_added:
                continue
            if merged_into(guild_id, o) or not library_scope.in_scope(o, guild_id):
                continue
            split = conn.execute("SELECT 1 FROM music_same WHERE guild_id=? AND item_id=? AND same_as=?",
                                 (guild_id, o, d['id'])).fetchone()
            if split:
                continue
            if best is None or added < best[2]:
                best = (o, basis, added)
    finally:
        conn.close()
    if best is None or has_fix(guild_id, d['id']) or has_fix(guild_id, best[0]):
        return None
    return best[0], best[1]


# ---- 队列 ------------------------------------------------------------------------

def _session_of(playlist):
    return getattr(playlist, 'session', None)


def _playlists_of(guild_id):
    return [p for p in var.all_playlists() if _guild(getattr(_session_of(p), 'guild_id', '')) == guild_id]


def _started_wrapper(playlist):
    """队列里已经开始放(出过声)的那一条;没有是 None。不调 current_item():one-shot 读一下会改指针。"""
    session = _session_of(playlist)
    index = playlist.current_index
    if session is None or not 0 <= index < len(playlist):
        return None
    current = playlist[index]
    if getattr(session, '_playing_id', None) != current.id:
        return None
    if getattr(session, 'wait_for_ready', False) and not (getattr(session, 'playhead', 0) or 0) > 0:
        return None
    return current


def is_playing(item_id):
    return any(getattr(w, 'id', None) == item_id for w in map(_started_wrapper, var.all_playlists()) if w)


def _swap(playlist, d_id, o_id):
    """把队列里还没开始放的 D 原地换成 O。返回换上去的新条目 {旧条目: 新条目}。"""
    from media.cache import CachedItemWrapper
    cache = var.cache
    original = cache.get_item_by_id(o_id)
    if original is None:
        return {}
    replaced = {}
    with playlist.playlist_lock:
        playing = _started_wrapper(playlist)
        for index, wrapper in enumerate(list(playlist)):
            if wrapper.id != d_id or wrapper is playing:
                continue
            new = CachedItemWrapper(cache, o_id, original.type, wrapper.user)
            for name in ('uid', 'group', 'asked_at', 'first_asked', 'credit'):
                if hasattr(wrapper, name):
                    setattr(new, name, getattr(wrapper, name))
            playlist[index] = new
            replaced[wrapper] = new
        if replaced:
            # 还没校验的换成新条目:O 照常校验(没下载的会下载,在这里的来历也照常记)
            playlist.pending_items[:] = [replaced.get(w, w) for w in playlist.pending_items]
            playlist.version += 1
    return replaced


def needed(item_id):
    """还有队列排着它,或者正在放。"""
    return any(getattr(w, 'id', None) == item_id for p in var.all_playlists() for w in list(p)) \
        or is_playing(item_id)


def _cancel_download(item_id):
    cache = getattr(var, 'cache', None)
    item = cache.get(item_id) if cache is not None else None
    if item is not None:
        _stop(item)


def _stop(item):
    if getattr(item, 'downloading', False) and not needed(item.id):
        # 进度钩子看到它就中止下载,URLItem._download 会删掉下了一半的文件
        item._download_abort = 'merged into another video of the same song'
        item._abort_reason = MERGED


def _merged_anywhere(item_id):
    if not _db_path():
        return False
    conn = _connect()
    try:
        return conn.execute("SELECT 1 FROM music_same WHERE item_id=? AND state='merged' LIMIT 1",
                            (item_id,)).fetchone() is not None
    finally:
        conn.close()


def download_starting(item):
    """URLItem._download 标上 downloading 之后马上调。下载线程已经起来、还没标 downloading 的时候并掉的 D
    (校验中、排队等下载),merge() 的 _cancel_download 看到 downloading=False 叫停不了,在这里补上。
    这边先标 downloading 再查 music_same,merge() 先写 music_same 再看 downloading:
    不管谁先谁后,至少有一边看得到另一边,不用加锁。"""
    if _merged_anywhere(item.id):
        _stop(item)


def download_ended(item_id):
    """下载线程结束(下完、失败、被叫停都算),downloads.end() 之后调。下载期间并掉的 D,merge() 那时
    因为 downloads.is_active 清不掉;这里 is_active 已经是 False,和 merge() 一样交给 cleanup()。
    merge() 先写 music_same 再 cleanup,这里先 end() 再 cleanup:两次 cleanup 至少有一次能清掉。
    没并过的 cleanup 查一下库就返回。"""
    if not _db_path():
        return
    try:
        cleanup(item_id)
    except Exception:
        log.warning("same song: could not clean up %s after its download", util.for_log(item_id[:7]),
                    exc_info=True)


# ---- 并、拆 ----------------------------------------------------------------------

def merge(guild_id, d_id, o_id, basis, item=None, requester=None, asked_at=None):
    """把 D 并进 O(这个服务器)。别的线程已经并过 / 拆过这对时返回 False。"""
    guild_id = _guild(guild_id)
    db = var.music_db
    record = db.query_music_by_id(d_id)
    if record is None and item is not None:
        record = item.to_dict()
    conn = _connect()
    try:
        with conn:
            origin = _origin(conn, d_id, guild_id)
            o_had_origin = _origin(conn, o_id, guild_id) is not None
            if origin:
                added_at, requester, requester_id, asked_at = origin
            else:
                from bot.discord_users import NOBODY
                added_at, requester_id = asked_at, getattr(requester, 'discord_id', None)
                # 认不出是谁(自动播放、没登录的访客)就空着,和 library_scope.note 一样
                requester = str(requester) if requester and (requester_id or requester not in NOBODY) else None
            snapshot = {'music': record, 'origin': list(origin) if origin else None,
                        'o_origin_added': not o_had_origin}
            url = (record or {}).get('url') or ''
            vid = getattr(item, 'vid', None) or (record or {}).get('vid') or vid_of(url) or ''
            created = conn.execute(
                "INSERT INTO music_same (guild_id, item_id, same_as, state, basis, url, snapshot, requester, "
                "requester_id, asked_at, decided_at, decided_by, vid) "
                "VALUES (?, ?, ?, 'merged', ?, ?, ?, ?, ?, ?, ?, '', ?) "
                "ON CONFLICT (guild_id, item_id) DO NOTHING",
                (guild_id, d_id, o_id, basis, url, json.dumps(snapshot, ensure_ascii=False), requester,
                 requester_id, asked_at, time.time(), vid)).rowcount
            if not created:
                return False
            conn.execute("DELETE FROM music_origin WHERE item_id=? AND guild_id=?", (d_id, guild_id))
            if not o_had_origin and guild_id:
                conn.execute("INSERT INTO music_origin (item_id, guild_id, added_at, requester, requester_id, "
                             "asked_at) VALUES (?, ?, ?, ?, ?, ?)",
                             (o_id, guild_id, added_at if added_at is not None else time.time(),
                              requester, requester_id, asked_at))
            _move_plays(conn, guild_id, d_id, o_id)
    finally:
        conn.close()
    _forget_cache()
    log.info("same song: %s is the same song as %s in %s (%s)", util.for_log(d_id[:7]),
             util.for_log(o_id[:7]), util.for_log(guild_id or '-'), basis)
    for playlist in _playlists_of(guild_id):
        _swap(playlist, d_id, o_id)
    _cancel_download(d_id)
    cleanup(d_id)
    return True


def _move_plays(conn, guild_id, d_id, o_id):
    if _has_via(conn):
        conn.execute("UPDATE play_history SET item_id=?, via_id=? WHERE item_id=? "
                     "AND (guild_id = ? OR (? = '' AND guild_id IS NULL))",
                     (o_id, d_id, d_id, guild_id, guild_id))


def _has_via(conn):
    """play_history 还没建(没放过歌)就没有这一列。"""
    return any(row[1] == 'via_id' for row in conn.execute("PRAGMA table_info(play_history)"))


def split(guild_id, item_id, by_id='', by_name=''):
    """把并过去的 D 拆回来,成为这个服务器曲库里自己的一首;这一对在这里再也不并。
    没有并过(或已经拆过)返回 False。"""
    guild_id, item_id = _guild(guild_id), str(item_id or '')
    if not _db_path():
        return False
    row = _row(guild_id, item_id)
    if row is None or row[1] != 'merged':
        return False
    o_id, snapshot = row[0], _load(row[2])
    revived(item_id)  # 拆回来就是曲库里自己的一首了,封面、歌词照常存
    record = snapshot.get('music')
    db = var.music_db
    if isinstance(record, dict) and record.get('title') and db.query_music_by_id(item_id) is None:
        record = dict(record)
        if record.get('ready') == 'yes':
            record['ready'] = 'validated'  # 文件已经删掉了,下次放时重新下载
        db.insert_music(record)
    # 点的时候就换掉的(没下载、没进过库)没有 music 行:只记下"不是同一首",再点时按新歌处理
    restored = db.query_music_by_id(item_id) is not None
    conn = _connect()
    try:
        with conn:
            updated = conn.execute("UPDATE music_same SET state='split', decided_at=?, decided_by=? "
                                   "WHERE guild_id=? AND item_id=? AND state='merged'",
                                   (time.time(), str(by_id or by_name or ''), guild_id, item_id)).rowcount
            if not updated:
                return False
            origin = snapshot.get('origin') or (row[7], row[5], row[6], row[7])
            if guild_id and restored:
                added_at, requester, requester_id, asked_at = origin
                conn.execute("INSERT INTO music_origin (item_id, guild_id, added_at, requester, requester_id, "
                             "asked_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (item_id, guild_id) DO UPDATE SET "
                             "added_at=excluded.added_at, requester=excluded.requester, "
                             "requester_id=excluded.requester_id, asked_at=excluded.asked_at",
                             (item_id, guild_id, added_at if added_at is not None else time.time(),
                              requester, requester_id, asked_at))
            own_plays = None
            if _has_via(conn):
                conn.execute("UPDATE play_history SET item_id=?, via_id=NULL WHERE item_id=? AND via_id=? "
                             "AND (guild_id = ? OR (? = '' AND guild_id IS NULL))",
                             (item_id, o_id, item_id, guild_id, guild_id))
                own_plays = conn.execute("SELECT 1 FROM play_history WHERE item_id=? "
                                         "AND (guild_id = ? OR (? = '' AND guild_id IS NULL)) LIMIT 1",
                                         (o_id, guild_id, guild_id)).fetchone()
            if snapshot.get('o_origin_added') and not own_plays and guild_id:
                conn.execute("DELETE FROM music_origin WHERE item_id=? AND guild_id=?", (o_id, guild_id))
    finally:
        conn.close()
    _forget_cache()
    log.info("same song: %s split from %s in %s by %s", util.for_log(item_id[:7]), util.for_log(o_id[:7]),
             util.for_log(guild_id or '-'), util.for_log(by_name or by_id or '-'))
    return True


# ---- 清理 ------------------------------------------------------------------------

def cleanup(item_id):
    """并过去的 D 没人要了:删缓存文件、封面、歌词和 music 行(不在队列里通知谁)。返回删了没有。"""
    from bot import cache_store, downloads
    from database import Condition
    from media import lyrics
    if not isinstance(item_id, str) or not _ID_RE.fullmatch(item_id):
        return False
    if needed(item_id) or downloads.is_active(item_id) or item_id in cache_store.downloading_ids() \
            or item_id in cache_store.pinned_ids():
        return False
    conn = _connect()
    try:
        merged = conn.execute("SELECT 1 FROM music_same WHERE item_id=? AND state='merged'", (item_id,)).fetchone()
        owned = conn.execute("SELECT 1 FROM music_origin WHERE item_id=?", (item_id,)).fetchone()
    finally:
        conn.close()
    if not merged or owned:
        return False
    from media import song_name
    with _files_lock:
        # 先记下删了:封面 / 歌词线程手上可能还拿着它,之后再写的一律不写(writing)
        _removed.add(item_id)
        var.music_db.delete_music(Condition().and_equal('id', item_id))
        cache = getattr(var, 'cache', None)
        if cache is not None:
            cache.pop(item_id, None)
        for path, _, _ in cache_store.scan_files().get(item_id, []):
            _remove(path)
        for path in (artwork.path_for(item_id), lyrics.path_for(item_id), song_name.video_cover_path(item_id)):
            if path:
                _remove(path)
    log.info("same song: removed %s, nobody needs it any more", util.for_log(item_id[:7]))
    return True


# 清理和写封面 / 歌词互斥:写的线程正在换文件时清理等它写完再删;清理之后再来的不写
_files_lock = threading.Lock()
_removed = set()  # 清理删掉的 id,这一条重新有了条目对象(revived)之前不给它写文件


@contextlib.contextmanager
def writing(item_id):
    """封面 / 歌词写盘的最后一步(把新文件换上去)包在里面:得到 False 就别写,这首已经被清理删掉了。"""
    with _files_lock:
        yield item_id not in _removed


def revived(item_id):
    """这个 id 又有了条目对象(又有人点了这个链接、拆回来了):可以再给它写文件。"""
    with _files_lock:
        _removed.discard(item_id)


def _remove(path):
    try:
        os.remove(path)
    except OSError:
        pass


def sweep():
    """并过去、还留着 music 行的 D:没人要了就清掉。"""
    if not _db_path():
        return
    conn = _connect()
    try:
        ids = [r[0] for r in conn.execute("SELECT DISTINCT s.item_id FROM music_same s JOIN music m "
                                          "ON m.id = s.item_id WHERE s.state='merged'")]
    except sqlite3.Error:
        return
    finally:
        conn.close()
    for item_id in ids:
        cleanup(item_id)


def ended():
    """播放停下来了(队列放完、停止、清空、离开频道):刚放完的 D 没有下一次开播来清,在这里清。"""
    try:
        sweep()
    except Exception:
        log.warning("same song: could not clean up after playback stopped", exc_info=True)


# ---- 挂钩 ------------------------------------------------------------------------

def redirect(playlist, wrapper):
    """点的歌进队列之前(BasePlaylist 的 append / insert / extend):这个链接、或者同一个视频的别的写法,
    在这个服务器已经并进了 O,就把这一条就地改成 O。之后不校验、不下载它,也不建 music 行;
    点歌人、uid、分组、点歌时间不变,调用方手上的还是这个对象(聊天里说"加了"的也就是 O)。不联网。"""
    try:
        if getattr(wrapper, 'type', '') not in URL_TYPES or not _db_path():
            return wrapper
        guild_id = _guild(getattr(_session_of(playlist), 'guild_id', ''))
        cache = var.cache
        asked = cache.get(wrapper.id)  # 点歌时按链接建的(或者库里读来的),不联网
        o_id = original_for(guild_id, wrapper.id, getattr(asked, 'vid', None) or vid_of(getattr(asked, 'url', '')))
        if not o_id or o_id == wrapper.id:
            return wrapper
        original = cache.get_item_by_id(o_id)
        if original is None:
            return wrapper
        d_id = wrapper.id
        wrapper.id, wrapper.type, wrapper.last_item = o_id, original.type, original
        wrapper.version, wrapper.unsaved = 0, False
        cache.free(d_id)  # 为这次点歌建的 D 没人要了(别的队列还排着的不动)
        log.info("same song: %s requested in %s is %s, queued that instead", util.for_log(d_id[:7]),
                 util.for_log(guild_id or '-'), util.for_log(o_id[:7]))
    except Exception:
        log.warning("same song: could not check the request %s", util.for_log(getattr(wrapper, 'id', '?')),
                    exc_info=True)
    return wrapper


def on_request(playlist, wrapper):
    """校验线程拿到刚点的一条(还没校验、没下载)时:在这个服务器该换成 O 的,原地换掉。
    返回接下来要校验的那一条(换了就是新的)。"""
    try:
        if getattr(wrapper, 'type', '') not in URL_TYPES or not _db_path():
            return wrapper
        guild_id = _guild(getattr(_session_of(playlist), 'guild_id', ''))
        original = merged_into(guild_id, wrapper.id)
        if original:
            replaced = _swap(playlist, wrapper.id, original)
            return replaced.get(wrapper, wrapper)
        item = wrapper.item()
        found = find_original(guild_id, facts(item), getattr(wrapper, 'asked_at', None))
        if not found:
            return wrapper
        merge(guild_id, wrapper.id, found[0], found[1], item=item,
              requester=getattr(wrapper, 'user', None), asked_at=getattr(wrapper, 'asked_at', None))
        with playlist.playlist_lock:
            return next((w for w in playlist if getattr(w, 'uid', None) == wrapper.uid), wrapper)
    except Exception:
        log.warning("same song: could not check %s", util.for_log(getattr(wrapper, 'id', '?')), exc_info=True)
        return wrapper


def on_recognised(item):
    """认歌刚做完(Artwork 线程):排着它的每个服务器各判断一次。"""
    if getattr(item, 'type', '') not in URL_TYPES or not _db_path():
        return
    d = facts(item)
    seen = set()
    for playlist in var.all_playlists():
        guild_id = _guild(getattr(_session_of(playlist), 'guild_id', ''))
        with playlist.playlist_lock:
            mine = sorted((w for w in playlist if w.id == item.id), key=lambda w: getattr(w, 'asked_at', 0))
        if not mine or guild_id in seen:
            continue
        seen.add(guild_id)
        try:
            asked_at = getattr(mine[0], 'asked_at', None)
            found = find_original(guild_id, d, asked_at)
            if found:
                merge(guild_id, item.id, found[0], found[1], item=item,
                      requester=getattr(mine[0], 'user', None), asked_at=asked_at)
        except Exception:
            log.warning("same song: could not compare %s in %s", util.for_log(item.id[:7]),
                        util.for_log(guild_id or '-'), exc_info=True)


def on_launch(session, wrapper):
    """开始放一首(播放循环,已经记好了播放):它是并过去的 D 就把这次播放记到 O 上;
    队列里别的 D 换成 O;没人要的 D 清掉。"""
    try:
        if not _db_path():
            return
        guild_id = _guild(getattr(session, 'guild_id', ''))
        merged = _merged_map(guild_id)
        original = merged.get(getattr(wrapper, 'id', None))
        if original:
            conn = _connect()
            try:
                with conn:
                    _move_plays(conn, guild_id, wrapper.id, original)
                    if guild_id:
                        conn.execute("DELETE FROM music_origin WHERE item_id=? AND guild_id=?",
                                     (wrapper.id, guild_id))
            finally:
                conn.close()
        playlist = getattr(session, 'playlist', None)
        if playlist is not None and merged:
            with playlist.playlist_lock:
                queued = {w.id for w in playlist if w is not wrapper and w.id in merged}
            for d_id in queued:
                _swap(playlist, d_id, merged[d_id])
        sweep()
    except Exception:
        log.warning("same song: could not check the song that just started", exc_info=True)


# ---- 旧记录 ----------------------------------------------------------------------

def backfill(db):
    """旧记录:认过歌、没有 recog 的按存着的字段补上(by = stored);没存 vid 的按链接补上
    (按视频找同一首时要用)。不联网、不删东西。返回改了几条。"""
    conn = sqlite3.connect(db.db_path, timeout=10)
    done = 0
    try:
        names = Aliases.read(conn)
        rows = conn.execute("SELECT id, title, metadata FROM music WHERE id != 'info' "
                            "AND type IN ('url', 'url_from_playlist')").fetchall()
        for item_id, title, metadata in rows:
            try:
                meta = json.loads(metadata or '{}')
            except ValueError:
                continue
            recog = None if meta.get('recog') else stored_recog(meta, title, names)
            vid = None if meta.get('vid') else vid_of(meta.get('url'))
            if recog is None and vid is None:
                continue
            if recog is not None:
                meta['recog'] = recog
            if vid is not None:
                meta['vid'] = vid
            with conn:
                # 只在这期间没人改过这一行时写:正在用的条目会自己存
                done += conn.execute("UPDATE music SET metadata=? WHERE id=? AND metadata=?",
                                     (json.dumps(meta), item_id, metadata)).rowcount
            cache = getattr(var, 'cache', None)
            item = cache.get(item_id) if cache is not None else None
            if item is not None and recog is not None and getattr(item, 'recog', None) is None \
                    and getattr(item, 'track', ''):
                item.recog = recog
    finally:
        conn.close()
    return done


def start():
    """bot 启动时调用:后台给旧记录补 recog。"""
    def run():
        try:
            count = backfill(var.music_db)
            if count:
                log.info("same song: rated %d songs recognised before", count)
        except Exception:
            log.warning("same song: could not rate the songs recognised before", exc_info=True)
    threading.Thread(target=run, name='SameSong', daemon=True).start()
