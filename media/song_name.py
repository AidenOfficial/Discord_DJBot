"""The name people in one server see for a song, and the corrections a server made.

The `music` row is shared by every server, so a correction is stored per server (music_fix,
database.SongFixTables) and never touches the shared row: a stranger's server cannot rename songs
in ours, and recognition keeps writing `metadata` without ever changing what a fixed song shows.

shown(item_or_row, guild_id) decides the name for every surface (web queue, now playing, library,
Discord panel, voice status, chat lines). In server G:

    manual fix  >  raw fix (the raw video title, no artist)  >  recognised name when its
    level is sure / likely (metadata['recog']; rows recognised before levels existed count as
    likely)  >  raw title.

guild_id None means "no server": the automatic name, used by the bot's global presence.

A fix also changes, in that server only: the cover (raw: the video's own thumbnail instead of the
matched album), the lyrics (raw: none; manual: only while the typed name looks the lyrics up the
same way the recognised one does), and the artist shelf (music_fix_artist; every reader goes
through database.server_artists()). Every change is logged in music_fix_log with who, when, before
and after; undo removes the fix and is logged too.

The de-dupe engine (media/same_song.py) is optional here: it is imported lazily and a missing
module means "nothing is merged".
"""

import importlib
import json
import logging
import os
import re
import sqlite3
import threading
import time
from collections import namedtuple

import util
import variables as var
from media import user_text

log = logging.getLogger("bot")

KINDS = ('raw', 'manual')
#: recognition levels that may change the shown name ('guess' never does)
SHOWN_LEVELS = ('sure', 'likely')
ID_RE = re.compile(r'[0-9a-f]{32}')
URL_TYPES = ('url', 'url_from_playlist')

Fix = namedtuple('Fix', 'kind track artist set_by set_by_name set_at')


class Shown(namedtuple('Shown', 'title artist raw_title source')):
    """source: manual | raw | auto (recognised, or a file's own tags) | none (raw title)."""
    __slots__ = ()

    @property
    def label(self):
        """One line for chat: "title — artist" when there is an artist."""
        return f"{self.title} — {self.artist}" if self.artist else self.title


def valid_id(item_id):
    return isinstance(item_id, str) and ID_RE.fullmatch(item_id) is not None


# ---- reading -----------------------------------------------------------------------

_Fields = namedtuple('_Fields', 'id type title track artist url path recog album artwork raw')


def _item(obj):
    """A queue wrapper (media.cache.CachedItemWrapper) → its item; items and rows pass through."""
    if isinstance(obj, dict) or not hasattr(obj, 'last_item'):
        return obj
    try:
        return obj.item()
    except Exception:
        return obj.last_item


def _fields(obj):
    obj = _item(obj)
    if obj is None:
        return _Fields('', '', '', '', '', '', '', None, '', '', '')
    get = obj.get if isinstance(obj, dict) else (lambda name: getattr(obj, name, None))

    def text(name):
        value = get(name)
        return value if isinstance(value, str) else ''

    recog = get('recog')
    kind, title = text('type'), text('title')
    raw = title or (text('path') if kind == 'file' else text('url'))
    # a file's format_title() puts the artist in front; its raw title is the tag title or the path
    if kind != 'file' and not isinstance(obj, dict) and callable(getattr(obj, 'format_title', None)):
        try:
            formatted = obj.format_title()  # each item type's own idea of its title (url when untitled …)
        except Exception:
            formatted = None
        raw = formatted if isinstance(formatted, str) and formatted else raw
    return _Fields(text('id'), kind, title, text('track'), text('artist'), text('url'), text('path'),
                   recog if isinstance(recog, dict) else None, text('album'), text('artwork'), raw)


def _raw_title(f):
    return f.raw


def _level(recog):
    level = recog.get('level') if isinstance(recog, dict) else None
    return level or 'likely'


def automatic(obj):
    """The name without any server's correction."""
    f = _fields(obj)
    raw = _raw_title(f)
    artist = '' if f.artist == '??' else f.artist
    if _level(f.recog) in SHOWN_LEVELS and (f.track or artist):
        return Shown(f.track or raw, artist, raw, 'auto')
    return Shown(raw, '', raw, 'none')


def shown(item_or_row, guild_id):
    """Shown(title, artist, raw_title, source) for people in server guild_id."""
    f = _fields(item_or_row)
    fix = fix_of(guild_id, f.id)
    if fix is not None:
        raw = _raw_title(f)
        if fix.kind == 'manual':
            return Shown(fix.track, fix.artist, raw, 'manual')
        return Shown(raw, '', raw, 'raw')
    return automatic(item_or_row)


def chat(obj, guild_id):
    """The shown name, ready to put into the bot's HTML chat messages in that server (escaped, one line)."""
    from bot.discord_format import chat_text
    return chat_text(shown(obj, guild_id).label)


def recognised(obj):
    """What recognition says this is, whatever its level: {title, artist, by, level} or None."""
    f = _fields(obj)
    if not (f.track or f.artist) or f.type not in URL_TYPES:
        return None
    recog = f.recog if isinstance(f.recog, dict) else {}
    return {'title': f.track or _raw_title(f), 'artist': f.artist, 'by': recog.get('by') or None,
            'level': _level(f.recog)}


_lock = threading.Lock()
# db path -> {guild: {item_id: Fix}}. The status poll asks for every queue row every 3 seconds, so the
# fixes live in memory: read once with the migration (load) and again only after a change.
_loaded = {}


def _db_path():
    db = getattr(var, 'music_db', None)
    return getattr(db, 'db_path', None)


def _connect(path):
    return sqlite3.connect(path, timeout=10)


def load(path, conn):
    """Read every server's fixes from an open connection (database.music_database_migrate calls this)."""
    try:
        rows = conn.execute("SELECT guild_id, item_id, kind, track, artist, set_by, set_by_name, set_at "
                            "FROM music_fix").fetchall()
    except sqlite3.OperationalError:
        rows = []  # tables not migrated yet (tests without a music db)
    fixes = {}
    for row in rows:
        fixes.setdefault(row[0], {})[row[1]] = Fix(*row[2:])
    with _lock:
        _loaded[path] = fixes
    return fixes


def _fixes(guild_id):
    path = _db_path()
    if guild_id is None or not path:
        return {}
    with _lock:
        cached = _loaded.get(path)
    if cached is None:
        conn = _connect(path)
        try:
            cached = load(path, conn)
        finally:
            conn.close()
    return cached.get(str(guild_id), {})


def _forget():
    with _lock:
        _loaded.pop(_db_path(), None)


def fix_of(guild_id, item_id):
    if guild_id is None or not item_id:
        return None
    return _fixes(guild_id).get(item_id)


def has_fix(guild_id, item_id):
    return fix_of(guild_id, item_id) is not None


def same_song():
    """media.same_song when the de-dupe engine is installed, else None (nothing is merged)."""
    # import_module goes through sys.modules; `from media import same_song` would take the package
    # attribute and ignore a module that was swapped out or blocked there
    try:
        module = importlib.import_module('media.same_song')
    except ImportError:
        return None
    return module


def merged_into(guild_id, item_id):
    module = same_song()
    return module.merged_into(guild_id, item_id) if module is not None else None


def merged_count(guild_id, ids):
    module = same_song()
    return module.merged_count(guild_id, list(ids)) if module is not None else {}


def merged_list(guild_id, item_id):
    module = same_song()
    return module.merged_list(guild_id, item_id) if module is not None else []


# ---- what else a fix changes ---------------------------------------------------------

def album(obj, guild_id):
    """The album shown next to the name: the recognised one, unless a fix says it is another song."""
    f = _fields(obj)
    fix = fix_of(guild_id, f.id)
    if fix is None or (fix.kind == 'manual' and _same_lookup(fix, f)):
        return f.album
    return ''


def _same_lookup(fix, f):
    from media import lyrics
    artist = '' if f.artist == '??' else f.artist
    if f.type == 'file':
        return lyrics.lookup_key(fix.track, fix.artist) == lyrics.lookup_key(f.title, artist)
    return bool(f.track) and lyrics.lookup_key(fix.track, fix.artist) == lyrics.lookup_key(f.track, artist)


def lyrics_allowed(obj, guild_id):
    """raw: no lyrics (they belong to the song recognition guessed); manual: only when the typed name
    looks lyrics up the same way the recognised name does."""
    f = _fields(obj)
    fix = fix_of(guild_id, f.id)
    return fix is None or (fix.kind == 'manual' and _same_lookup(fix, f))


def wants_video_cover(obj, guild_id):
    """A raw fix on a song whose stored cover is the matched album: show the video's own thumbnail."""
    f = _fields(obj)
    fix = fix_of(guild_id, f.id)
    return fix is not None and fix.kind == 'raw' and f.type in URL_TYPES and f.artwork == 'album'


def video_cover_path(item_id):
    if not valid_id(item_id):
        return None
    from media import artwork
    return util.path_inside(artwork.folder(), item_id + '.video.jpg')


def video_cover(item_id):
    """Path of the saved video thumbnail, or None while there is none."""
    path = video_cover_path(item_id)
    return path if path and os.path.isfile(path) else None


def video_cover_small(item_id):
    """100px base64 JPEG of the video thumbnail (library rows), '' while there is none."""
    path = video_cover(item_id)
    if not path:
        return ''
    from PIL import Image

    from media import artwork
    try:
        with Image.open(path) as im:
            return artwork.small_b64(im)
    except Exception:
        return ''


_fetching = set()


def ensure_video_cover(item):
    """Fetch the video's own thumbnail in the background when a raw fix needs it."""
    if item is None or not valid_id(getattr(item, 'id', None)) or video_cover(item.id):
        return
    from media import artwork
    with _lock:
        if item.id in _fetching:
            return
        _fetching.add(item.id)
    try:
        artwork._thumb_pool.submit((item.id, 'video'), _fetch_video_cover, item)
    except RuntimeError:  # shutting down
        with _lock:
            _fetching.discard(item.id)


def _fetch_video_cover(item):
    from PIL import Image

    from media import artwork
    try:
        path = video_cover_path(item.id)
        urls = artwork._video_thumbnail_urls({}, item)
        if not urls and getattr(item, 'url', ''):
            urls = artwork._video_thumbnail_urls(artwork._extract_info(item.url), item)
        for url in urls:
            try:
                im = artwork._fetch_image(url)
            except Exception:
                continue
            os.makedirs(os.path.dirname(path), exist_ok=True)
            big = im.convert('RGB')
            big.thumbnail((artwork.MAX_EDGE, artwork.MAX_EDGE), Image.LANCZOS)
            big.save(path + '.tmp', format='JPEG', quality=88, optimize=True)
            from media import same_song
            with same_song.writing(item.id) as allowed:
                if allowed:
                    os.replace(path + '.tmp', path)
                else:
                    os.remove(path + '.tmp')  # merged and cleaned up meanwhile: leave no file without a song
            if allowed:
                item.version += 1  # queue rows pick up the new cover on the next poll
            return
    except Exception:
        log.debug("song name: video cover failed for %s", item.id, exc_info=True)
    finally:
        with _lock:
            _fetching.discard(item.id)


# ---- per-server artists ----------------------------------------------------------------

def _library_names(conn):
    """artist_rules.Names from what the library already knows (lookups, alias groups, artists)."""
    from media import artist_rules as rules
    lookups = {key: json.loads(found) for key, found in conn.execute("SELECT key, found FROM artist_lookup")}
    labels = {key for key, in conn.execute("SELECT key FROM artist_lookup WHERE label")}
    groups = dict(conn.execute("SELECT key, grp FROM artist_alias").fetchall())
    main = {key for key, in conn.execute("SELECT DISTINCT key FROM music_artist WHERE position = 0")}
    written = {}
    for key, name in conn.execute("SELECT DISTINCT key, name FROM music_artist"):
        written.setdefault(groups.get(key, key), []).append(name)
    exists = {key: bool(found) and key not in labels for key, found in lookups.items()}
    return rules.Names(exists, main, groups, written, labels)


def _typed_artists(artist, names):
    """Split a typed artist the way the title rules split a performer ("A & B", "A、B", "A / B")."""
    from media import artist_rules as rules
    if not artist:
        return []
    return rules.Side(artist, names).names or rules.unique([artist], names)


def _raw_artists(f, conn, names):
    """Re-decide with the recognised layer off: what the title / channel / AI reading says."""
    from media import artist_rules as rules
    state = conn.execute("SELECT uploader, ai_names, ai_title FROM artist_state WHERE item_id = ?",
                         (f.id,)).fetchone()
    stored = conn.execute("SELECT json_extract(metadata, '$.uploader'), json_extract(metadata, '$.duration') "
                          "FROM music WHERE id = ?", (f.id,)).fetchone() or (None, None)
    uploader = stored[0] or (state[0] if state else '') or ''
    ai = json.loads(state[1]) if state and state[1] is not None and state[2] == f.title else None
    row = {'id': f.id, 'type': f.type, 'title': f.title, 'artist': '', 'track': '', 'album': '',
           'uploader': uploader, 'url': f.url, 'duration': stored[1], 'ai': ai}
    return rules.decide(row, names).names


def _artist_rows(conn, f, kind, artist):
    from media import artist_rules as rules
    names = _library_names(conn)
    found = _typed_artists(artist, names) if kind == 'manual' else _raw_artists(f, conn, names)
    return [(rules.artist_key(name), name) for name in found]


def artists_of(guild_id, item_ids):
    """{item_id: [artist name, ...]} as server guild_id sees them (corrections first)."""
    db = getattr(var, 'music_db', None)
    if db is None:
        return {}
    return db.artists.names_of(item_ids, guild_id)


# ---- changing ------------------------------------------------------------------------

def _state(fix):
    if fix is None:
        return None
    return {'kind': fix.kind, 'title': fix.track, 'artist': fix.artist, 'by': fix.set_by,
            'by_name': fix.set_by_name, 'at': fix.set_at}


def _read_fix(conn, guild_id, item_id):
    row = conn.execute("SELECT kind, track, artist, set_by, set_by_name, set_at FROM music_fix "
                       "WHERE guild_id = ? AND item_id = ?", (guild_id, item_id)).fetchone()
    return Fix(*row) if row else None


def _log(conn, guild_id, item_id, action, before, after, user_id, user_name, at):
    conn.execute("INSERT INTO music_fix_log (guild_id, item_id, action, before, after, user_id, user_name, at) "
                 "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                 (guild_id, item_id, action, json.dumps(_state(before), ensure_ascii=False),
                  json.dumps(_state(after), ensure_ascii=False), user_id, user_name, at))


def _write(guild_id, obj, action, user_id, user_name, kind=None, track='', artist=''):
    """One transaction: the fix (or its removal), the server's artist rows and the log line.
    Returns (before, after) as Fix / None."""
    f = _fields(obj)
    if not valid_id(f.id):
        raise ValueError('bad item id')
    guild_id, now = str(guild_id), time.time()
    user_id = None if user_id is None else str(user_id)
    user_name = None if user_name is None else str(user_name)
    conn = _connect(_db_path())
    try:
        with conn:
            before = _read_fix(conn, guild_id, f.id)
            if kind is None:
                after = None
                conn.execute("DELETE FROM music_fix WHERE guild_id = ? AND item_id = ?", (guild_id, f.id))
                rows = []
            else:
                after = Fix(kind, track, artist, user_id, user_name, now)
                search = user_text.key(f"{track} {artist}") if kind == 'manual' else ''
                conn.execute("INSERT OR REPLACE INTO music_fix (guild_id, item_id, kind, track, artist, search, "
                             "set_by, set_by_name, set_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                             (guild_id, f.id, kind, track, artist, search, user_id, user_name, now))
                rows = _artist_rows(conn, f, kind, artist)
            conn.execute("DELETE FROM music_fix_artist WHERE guild_id = ? AND item_id = ?", (guild_id, f.id))
            conn.executemany("INSERT INTO music_fix_artist (guild_id, item_id, position, key, name) "
                             "VALUES (?, ?, ?, ?, ?)", [(guild_id, f.id, i, k, n) for i, (k, n) in enumerate(rows)])
            if before != after:
                _log(conn, guild_id, f.id, action, before, after, user_id, user_name, now)
    finally:
        conn.close()
    _forget()
    _touch(f.id)
    log.info("song name: %s on %s in %s by %s: %s", action, f.id, util.for_log(guild_id), util.for_log(user_name),
             util.for_log(json.dumps(_state(after), ensure_ascii=False)))
    return before, after


def _touch(item_id):
    """Bump the cached item's version: the queue tag changes, so queue rows refresh on the next poll."""
    cache = getattr(var, 'cache', None)
    item = cache.get(item_id) if cache is not None else None
    if item is not None:
        item.version += 1


def set_raw(guild_id, obj, user_id, user_name):
    """"Not this song": show the raw title here; a merged duplicate becomes its own song again."""
    f = _fields(obj)
    if merged_into(guild_id, f.id) is not None:
        same_song().split(guild_id, f.id, user_id, user_name)
    result = _write(guild_id, obj, 'raw', user_id, user_name, kind='raw')
    item = _item(obj)
    if not isinstance(item, dict) and wants_video_cover(item, guild_id):
        ensure_video_cover(item)
    return result


def set_manual(guild_id, obj, title, artist, user_id, user_name):
    """title / artist must already be user_text.clean()ed."""
    return _write(guild_id, obj, 'manual', user_id, user_name, kind='manual', track=title, artist=artist)


def undo(guild_id, obj, user_id, user_name):
    """Back to the automatic name. Nothing to undo: nothing changes and nothing is logged."""
    return _write(guild_id, obj, 'undo', user_id, user_name)


def log_split(guild_id, item_id, user_id, user_name, other=None):
    """A split decided through the name menu, in the same log as the fixes."""
    path = _db_path()
    conn = _connect(path)
    try:
        with conn:
            state = {'split': other or item_id}
            conn.execute("INSERT INTO music_fix_log (guild_id, item_id, action, before, after, user_id, "
                         "user_name, at) VALUES (?, ?, 'split', NULL, ?, ?, ?, ?)",
                         (str(guild_id), item_id, json.dumps(state), None if user_id is None else str(user_id),
                          None if user_name is None else str(user_name), time.time()))
    finally:
        conn.close()
    _touch(item_id)
    if other:
        _touch(other)


def history(guild_id, item_id):
    """The log of one song in one server, oldest first: [{action, before, after, user_id, user_name, at}]."""
    conn = _connect(_db_path())
    try:
        rows = conn.execute("SELECT action, before, after, user_id, user_name, at FROM music_fix_log "
                            "WHERE guild_id = ? AND item_id = ? ORDER BY id", (str(guild_id), item_id)).fetchall()
    finally:
        conn.close()
    return [{'action': a, 'before': json.loads(b) if b else None, 'after': json.loads(c) if c else None,
             'user_id': u, 'user_name': n, 'at': t} for a, b, c, u, n, t in rows]
