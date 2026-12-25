"""Find a playable YouTube link for "artist - title" reported by a desktop music player.

The player (Spotify, Apple Music, foobar...) only tells us text: title, artist, album and
length. YouTube Music's "songs" search returns the official audio first, so its top hit is
taken when the title agrees; otherwise the best plain YouTube result by title, artist and
length. Matches are remembered, so a song played again resolves without searching.
"""

import logging
import re
import threading
import unicodedata
from collections import OrderedDict
from urllib.parse import quote

import util
import variables as var

log = logging.getLogger("bot")

SEARCH_TIMEOUT = 8
YTM_CANDIDATES = 3
YT_CANDIDATES = 6
# Spotify and YouTube cuts of the same recording differ by a few seconds (intro silence, fades)
DURATION_TOLERANCE = 12
CACHE_MAX = 512

_cache_lock = threading.Lock()
_cache = OrderedDict()  # (artist, title) normalized -> url

# "(feat. X)", "[Remastered 2011]", "- Radio Edit": decorations that differ between stores
_DECORATION_RE = re.compile(
    r'[(\[（【][^)\]）】]*(feat|ft\.|with|remaster|version|edit|mix|live|ver\.|mono|stereo)[^)\]）】]*[)\]）】]'
    r'|\s[-–—]\s.*(remaster|version|edit|mix|live).*$',
    re.IGNORECASE)
_PUNCT_RE = re.compile(r'[\W_]+', re.UNICODE)


def normalize(text):
    """Lowercase, width-folded, punctuation-free form used to compare titles."""
    text = unicodedata.normalize('NFKC', text or '').lower()
    return _PUNCT_RE.sub(' ', text).strip()


def core_title(title):
    """Title without store decorations: 'Rasen (feat. Ado)' -> 'rasen'."""
    stripped = _DECORATION_RE.sub(' ', title or '')
    return normalize(stripped) or normalize(title)


def _contains(haystack, needle):
    if not needle:
        return False
    return f' {needle} ' in f' {haystack} '


def title_matches(wanted_title, found_title):
    core = core_title(wanted_title)
    found = normalize(found_title)
    return _contains(found, core) or (bool(found) and _contains(core, core_title(found_title)))


def _artist_names(artist):
    """'A, B & C' -> ['a', 'b', 'c'] (Spotify joins several artists with commas)."""
    parts = re.split(r'\s*(?:,|&|、|;|/|\bfeat\.?|\bft\.?|\bx\b)\s*', artist or '', flags=re.IGNORECASE)
    return [n for n in (normalize(p) for p in parts) if n]


def score(entry, title, artist, duration):
    """Higher is better; a result whose title doesn't match never wins over one that does."""
    found_title = entry.get('title') or ''
    found = normalize(found_title + ' ' + (entry.get('uploader') or ''))
    points = 0
    if title_matches(title, found_title):
        points += 100
    names = _artist_names(artist)
    if names and any(_contains(found.replace(' ', ''), n.replace(' ', '')) or _contains(found, n)
                     for n in names):
        points += 30
    got = entry.get('duration') or 0
    if duration and got:
        diff = abs(got - duration)
        if diff <= DURATION_TOLERANCE:
            points += 40 - diff
        elif diff > 60:
            points -= 50  # an extended mix, a full album or a reaction video
    lowered = found_title.lower()
    if any(w in lowered for w in ('reaction', 'cover', 'karaoke', 'instrumental', '1 hour', 'tutorial')) \
            and not any(w in normalize(title) for w in ('cover', 'karaoke', 'instrumental')):
        points -= 60
    return points


def _ydl_opts():
    opts = {'quiet': True, 'no_warnings': True, 'extract_flat': True, 'skip_download': True,
            'socket_timeout': SEARCH_TIMEOUT}
    cookie = var.config.get('youtube_dl', 'cookie_file', fallback='') if var.config is not None else ''
    if cookie:
        opts['cookiefile'] = cookie
    return opts


def _flat_entries(url, limit):
    import yt_dlp
    opts = _ydl_opts()
    opts['playlistend'] = limit
    with yt_dlp.YoutubeDL(opts) as ydl:
        info = ydl.extract_info(url, download=False)
    return [e for e in (info or {}).get('entries') or [] if e and e.get('id')][:limit]


def search_music(query):
    """YouTube Music 'songs' results: [{'id', 'title'}] (no length in the flat listing)."""
    return _flat_entries(f'https://music.youtube.com/search?q={quote(query)}#songs', YTM_CANDIDATES)


def search_videos(query):
    return _flat_entries(f'ytsearch{YT_CANDIDATES}:{query}', YT_CANDIDATES)


def watch_url(video_id):
    return f'https://www.youtube.com/watch?v={video_id}'


def _query(title, artist):
    return f'{artist} {title}'.strip() if artist else title


def pick(title, artist, duration, music_entries, video_entries):
    """Choose the link from both result lists (pure; the searches happen in resolve())."""
    for entry in music_entries or []:
        if title_matches(title, entry.get('title') or ''):
            return watch_url(entry['id'])
    best, best_score = None, None
    for entry in video_entries or []:
        s = score(entry, title, artist, duration)
        if best_score is None or s > best_score:
            best, best_score = entry, s
    if best is not None and best_score >= 100:
        return watch_url(best['id'])
    # nothing whose title agrees: YouTube Music's top song is still the likeliest
    if music_entries:
        return watch_url(music_entries[0]['id'])
    return watch_url(best['id']) if best is not None and best_score > 0 else None


def _cache_key(title, artist):
    return normalize(artist), normalize(title)


def cached(title, artist):
    with _cache_lock:
        return _cache.get(_cache_key(title, artist))


def resolve(title, artist='', duration=0):
    """'artist - title' -> YouTube watch URL, or None when nothing plausible turns up."""
    key = _cache_key(title, artist)
    with _cache_lock:
        hit = _cache.get(key)
        if hit is not None:
            _cache.move_to_end(key)
            return hit
    query = _query(title, artist)
    music, videos = [], []
    try:
        music = search_music(query)
    except Exception as e:
        log.warning("follow: YouTube Music search failed for %r: %s", query, util.for_log(e))
    if not any(title_matches(title, e.get('title') or '') for e in music):
        try:
            videos = search_videos(query)
        except Exception as e:
            log.warning("follow: YouTube search failed for %r: %s", query, util.for_log(e))
    url = pick(title, artist, duration, music, videos)
    if url:
        with _cache_lock:
            _cache[key] = url
            _cache.move_to_end(key)
            while len(_cache) > CACHE_MAX:
                _cache.popitem(last=False)
    return url
