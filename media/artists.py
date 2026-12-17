"""曲库按歌手分类的后台任务。规则在 media/artist_rules.py,表在 database.ArtistTables。

一个线程,分两种活:

  rebuild()  按手头已有的信息给整个曲库重新分一遍类,只写有变化的。不联网,几百首不到一秒,
             所以来源变好了(认出来了、查到别名了、AI 答了)不用专门去"升级"旧结果,重算就是。
  step()     联网问一件事,答案存库后就不再问。一次一件、每种来源各自限速;中途重启从剩下的接着来。
             依次是:频道名 → 歌手的别名(MusicBrainz)→ 补做以前漏掉的认歌 → AI。

存进曲库的条目(MusicDatabase.on_change)只是把它叫醒,播放不等分类。
"""

import itertools
import json
import logging
import re
import threading
import time
from collections import Counter

import variables as var
from media import artist_ai, artist_rules as rules, artwork

log = logging.getLogger("bot")

START_DELAY = 60      # 启动后先让连接、恢复队列这些忙完
REBUILD_GAP = 30      # 两次重算至少隔这么久(播放时会连着存好几次)
IDLE_WAIT = 600
MIN_AGE = 600         # 刚加的歌自己会走认歌、听歌识曲的流程,过了这么久还没有歌手才补认、问 AI
AI_GAP = 20
RECOGNISE_GAP = 20    # 补认歌要读视频信息、查几家曲库,慢慢来
RECOGNISE_TIMEOUT = 300
OEMBED_GAP = 2
LOOKUP_GAP = 1.5      # MusicBrainz 要求每秒不超过一次
LOOKUP_BATCH = 10
LOOKUP_TRIES = 5
RETRY_AFTER = 900     # 某个来源连不上:歇这么久
MAX_SPELLINGS = 24

_YOUTUBE = re.compile(r'^https?://(?:[\w-]+\.)?(?:youtube\.com|youtu\.be)/', re.I)


class Unreachable(Exception):
    pass


# ---- 联网 ------------------------------------------------------------------------

def _get(name, url, gap, params):
    import requests
    artwork._throttle(name, gap)
    try:
        # MusicBrainz 要求带能认出程序的 User-Agent
        return requests.get(url, params=params, headers={'User-Agent': 'DJBot/1.0'}, timeout=15)
    except requests.RequestException as e:
        raise Unreachable(f"{name}: {type(e).__name__}") from e


def youtube_channel(url):
    """视频的频道名(YouTube 的 oEmbed,不用读整个视频页)。视频没了 / 不公开返回 ''。"""
    response = _get('oembed', 'https://www.youtube.com/oembed', OEMBED_GAP, {'url': url, 'format': 'json'})
    if response.status_code == 429 or response.status_code >= 500:
        raise Unreachable(f"oembed: HTTP {response.status_code}")
    if response.status_code != 200:
        return ''
    try:
        return str(response.json().get('author_name') or '')
    except ValueError as e:
        raise Unreachable("oembed: not JSON") from e


def lookup_artists(names):
    """MusicBrainz 上叫这些名字(或有这个别名)的歌手 → ({名字: [[写法, ...], ...]}, 其中是厂牌的名字)。
    没有这位歌手是 []。几个名字一起问时,结果太多会截断,截断后没找到的不在返回里:要单独再问。"""
    quoted = [re.sub(r'(["\\])', r'\\\1', name) for name in names]
    query = ' OR '.join(f'artist:"{q}" OR alias:"{q}"' for q in quoted)
    for attempt in itertools.count(1):
        response = _get('musicbrainz', 'https://musicbrainz.org/ws/2/artist', LOOKUP_GAP,
                        {'query': query, 'fmt': 'json', 'limit': 100 if len(names) > 1 else 8})
        if response.status_code != 503:
            break
        if attempt >= LOOKUP_TRIES:  # 它忙的时候随机回 503,等一会儿多半就好
            raise Unreachable("musicbrainz: busy")
        time.sleep(attempt * 2)
    if response.status_code == 400:  # 有它读不懂的名字
        return ({names[0]: []} if len(names) == 1 else {}), set()
    if response.status_code != 200:
        raise Unreachable(f"musicbrainz: HTTP {response.status_code}")
    try:
        data = response.json()
    except ValueError as e:
        raise Unreachable("musicbrainz: not JSON") from e
    complete = len(names) == 1 or (data.get('count') or 0) <= len(data.get('artists') or [])
    found = {name: matching_artists(name, data) for name in names}
    return ({name: spellings for name, spellings in found.items() if spellings or complete},
            {name for name in names if is_label(name, data)})


def is_label(name, data):
    """拿厂牌当歌手名发行的("88rising"),MusicBrainz 上有专门的标签。只看名字完全一样的第一个。"""
    key = rules.artist_key(name)
    artist = next((a for a in data.get('artists') or [] if rules.artist_key(a.get('name')) == key), {})
    return any(tag.get('name') == 'label as artist' for tag in artist.get('tags') or [])


def matching_artists(name, data):
    key, found = rules.artist_key(name), []
    for artist in data.get('artists') or []:
        spellings = [artist.get('name') or ''] + [a.get('name') or '' for a in artist.get('aliases') or []]
        # 别名里混着别人录错编码的("±i¾Ç¤Í")
        spellings = [s for s in dict.fromkeys(spellings)
                     if rules.valid_name(s) and not re.search('[\x80-\xbf]', s)]
        if key in {rules.artist_key(s) for s in spellings}:
            found.append(spellings[:MAX_SPELLINGS])
    return found[:3]


# ---- 分类 ------------------------------------------------------------------------

class _Groups:
    """并查集:同一位歌手的各种写法。"""

    def __init__(self):
        self._parent = {}

    def find(self, key):
        while self._parent.get(key, key) != key:
            key = self._parent[key]
        return key

    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a != b:
            self._parent[b] = a


def _same_people(counts, lookups):
    """MusicBrainz 上每位歌手的名字里,曲库里也有的那些 → [{key, ...}]。

    "Jay" 既是周杰倫的别名也是别人的:两位在曲库里都有歌时,它不能把他们连成一位。
    其中一位的本名就是它,归那一位;都只是别名,谁也不归。"""
    people = {}
    for key in counts:
        for spellings in lookups.get(key) or []:
            keys = tuple(dict.fromkeys(map(rules.artist_key, spellings)))
            people[keys] = {k for k in keys if k in counts}
    people = {keys: used for keys, used in people.items() if len(used) > 1}
    for key in {k for used in people.values() for k in used}:
        owners = [keys for keys, used in people.items() if key in used]
        others = [people[keys] - {key} for keys in owners]
        if any(a.isdisjoint(b) for a in others for b in others):
            named = [keys for keys in owners if keys[0] == key]
            for keys in owners:
                if len(named) != 1 or keys != named[0]:
                    people[keys] = people[keys] - {key}
    return list(people.values())


def _linked(a, b, lookups):
    """两个名字能不能是同一位:两边都查得到人、又互相没有对方这个别名,就不是。"""
    if not lookups.get(a) or not lookups.get(b):
        return True
    return any(y in map(rules.artist_key, spellings) for x, y in ((a, b), (b, a)) for spellings in lookups[x])


def group_names(counts, lookups, pairs):
    """counts:{key: 出现次数}(曲库里的歌手)→ ({key: 组}, {组: [MusicBrainz 的写法]})。

    两个名字归成一组的依据:MusicBrainz 上有一位歌手同时用这两个名字;或者标题把它们并排写着
    ("周杰倫 Jay Chou - …",pairs:{(key, key): 几首歌这样写})。只是名字像不算。"""
    sets = _Groups()
    for used in _same_people(counts, lookups):
        first, *rest = sorted(used) or ['']
        for other in rest:
            sets.union(first, other)
    # "王力宏 Selina - …" 是两个人,写法和中英文名并排一样:查出来各有其人的,要不止一首歌这样写才算
    pairs = [pair for pair, songs in dict(pairs).items()
             if (pair[0] in counts or pair[1] in counts) and (songs > 1 or _linked(*pair, lookups))]
    for a, b in pairs:
        sets.union(a, b)
    for key in counts:
        # "蒋雪儿Snow.J":中文名后面直接连着英文名,而且曲库里另有"蒋雪儿"
        glued = re.fullmatch(r'([一-鿿]{3,})[a-z]{2,}', key)
        if glued and glued.group(1) in counts and not lookups.get(key):
            sets.union(glued.group(1), key)
    members = {}
    for key in set(counts) | {k for pair in pairs for k in pair}:
        members.setdefault(sets.find(key), set()).add(key)
    groups, spellings = {}, {}
    for keys in members.values():
        # 代表:曲库里最常见的写法
        main = min(keys, key=lambda k: (-counts.get(k, 0), k))
        for key in keys:
            groups[key] = main
        # 同名的有好几位时,取和这一组对得上最多的那位的写法
        known = [s for key in sorted(keys) for s in
                 max(lookups.get(key) or [[]], key=lambda found: len(keys.intersection(map(rules.artist_key, found))))]
        spellings[main] = list(dict.fromkeys(known))
    for main, names in spellings.items():
        for name in names:
            key = rules.artist_key(name)
            if len(key) >= (2 if rules.is_cjk(key) else 3):
                groups.setdefault(key, main)  # 用别的写法也搜得到;两位歌手共有的别名归先到的
    return groups, spellings


def classify(rows, lookups, labels=()):
    """整个曲库重新判断一遍(纯计算)。lookups / labels:查过的歌手名、其中的厂牌。
    返回 ({id: Decision}, {key: 组}, 还想查的名字 {key: 写法})。"""
    exists = {key: bool(found) and key not in labels for key, found in lookups.items()}
    # 没有并列写法的歌手名最可靠,拿来判断 "A & B" 该不该拆
    plain = {rules.artist_key(r['artist']) for r in rows
             if r['artist'] and not re.search(r'[&,、;×]|\s(?:x|feat|ft|with|and)\b', r['artist'], re.I)}
    names = rules.Names(exists, plain - set(labels), labels=labels)
    first = {r['id']: rules.recognised(r, names)[1] for r in rows}
    main = {found[0] for found in first.values() if found}
    written = [n for found in first.values() for n in found]
    wanted = dict(names.wanted)
    pairs, decisions, groups = {}, {}, {}
    # 第一轮读出来的名字和别名,能帮第二轮认出更多
    for _ in range(2):
        counts = Counter(rules.artist_key(n) for n in written)
        groups, spellings = group_names(counts, lookups, pairs)
        by_group = {}
        for name in dict.fromkeys(written):
            by_group.setdefault(groups[rules.artist_key(name)], []).append(name)
        for group, extra in spellings.items():
            by_group.setdefault(group, []).extend(extra)
        names = rules.Names(exists, {rules.artist_key(n) for n in main}, groups, by_group, labels)
        decisions = {}
        for i, row in enumerate(rows):
            decisions[row['id']] = rules.decide(row, names)
            if i % 10 == 9:
                time.sleep(0.001)  # 让出解释器:播放线程每 20 毫秒要送一帧
        wanted.update(names.wanted)
        written = [n for d in decisions.values() for n in d.names]
        main |= {d.names[0] for d in decisions.values()
                 if d.source == rules.TITLE and exists.get(rules.artist_key(d.names[0]))}
        pairs = Counter(pair for d in decisions.values()
                        for pair in {(rules.artist_key(a), rules.artist_key(b)) for a, b in d.pairs})
    for decision in decisions.values():
        for name in decision.names:
            wanted.setdefault(rules.artist_key(name), name)
    used = {groups.get(k, k) for k in (rules.artist_key(n) for n in written)}
    groups = {key: group for key, group in groups.items() if group in used}
    return decisions, groups, {k: n for k, n in wanted.items() if k and k not in lookups}


class Classifier:
    def __init__(self, db):
        self.db = db
        self._dirty = True
        self._wake = threading.Event()
        self._rebuilt_at = None
        self._tasks = []
        self._resting = {}      # 来源 -> 什么时候再试

    def changed(self):
        """有条目存进曲库。任何线程都会调用,只做标记。"""
        self._dirty = True
        self._wake.set()

    def rebuild(self):
        self._dirty = False
        tables = self.db.artists
        rows = tables.rows()
        decisions, groups, wanted = classify(rows, tables.lookups(), tables.labels())
        before = tables.assignments()
        changed = {}
        for item_id, decision in decisions.items():
            now = (decision.source, [(rules.artist_key(n), n) for n in decision.names])
            if before.get(item_id) != now:
                changed[item_id] = now
        tables.save_assignments(changed, groups)
        self._rebuilt_at = time.monotonic()
        self._tasks = self._plan(rows, decisions, wanted)
        if changed:
            sources = Counter(d.source for d in decisions.values())
            log.info("artists: %d of %d items updated (%s)", len(changed), len(rows),
                     ', '.join(f"{s} {n}" for s, n in sorted(sources.items())))

    def _plan(self, rows, decisions, wanted):
        """还能去问的事,按顺序。"""
        online = artwork.lookup_enabled()
        open_rows = [r for r in rows if r['type'] != 'radio'
                     and (decisions[r['id']].source == rules.NONE or not decisions[r['id']].sure)]
        cutoff = time.time() - MIN_AGE
        tasks = []
        if online:
            # 按标题定的也问:歌手自己的频道能分清 "歌名 - 歌手" 和 "歌手 - 歌名"
            tasks += [('channel', r) for r in rows if decisions[r['id']].source in (rules.NONE, rules.TITLE)
                      and r['asked_uploader'] is None and not r['uploader'] and _YOUTUBE.match(r['url'] or '')]
            tasks += [('lookup', name) for name in wanted.values()]
            tasks += [('recognise', r) for r in rows
                      if not r['recognised'] and r['type'] in artwork.URL_TYPES and (r['added_at'] or 0) < cutoff
                      and (decisions[r['id']].source not in (rules.TAG, rules.RECOGNITION)
                           or artwork.stored_other_version(r['title'], r['track'], r['album']))]
        if artist_ai.enabled():
            asked = {r['id'] for kind, r in tasks if kind != 'lookup'}
            tasks += [('ai', r) for r in open_rows
                      if r['ai'] is None and r['id'] not in asked and (r['added_at'] or 0) < cutoff]
        return tasks

    def step(self):
        """做一件事。返回 False:现在没什么可做的了。"""
        if self._dirty and (not self._tasks or self._rebuilt_at is None
                            or time.monotonic() - self._rebuilt_at >= REBUILD_GAP):
            self.rebuild()
        now = time.monotonic()
        task = next((t for t in self._tasks if self._resting.get(t[0], 0) <= now), None)
        if task is None:
            return False
        kind, subject = task
        try:
            if kind == 'ai':
                self._ask_ai([r for k, r in self._tasks if k == 'ai'][:artist_ai.BATCH])
            elif kind == 'lookup':
                self._lookup([n for k, n in self._tasks if k == 'lookup'][:LOOKUP_BATCH])
            else:
                self._tasks.remove(task)
                getattr(self, '_' + kind)(subject)
            self._dirty = True
        except (Unreachable, artist_ai.Unavailable) as e:
            log.warning("artists: %s unavailable, retrying later: %s", kind, e)
            self._resting[kind] = float('inf') if getattr(e, 'permanent', False) else now + RETRY_AFTER
            self._dirty = True
        except Exception:
            # 没料到的错误:这件事还排在最前面,不歇的话每分钟撞一次。补认歌的已经记成试过了,接着下一首
            if kind != 'recognise':
                self._resting[kind] = now + RETRY_AFTER
            raise
        return True

    def _channel(self, row):
        self.db.artists.save_state(row['id'], uploader=youtube_channel(row['url']))

    def _lookup(self, names):
        self._save_lookups(*lookup_artists(names))
        for name in [n for n in names if ('lookup', n) in self._tasks]:
            self._save_lookups(*lookup_artists([name]))

    def _save_lookups(self, found, labels):
        for name, spellings in found.items():
            self.db.artists.save_lookup(rules.artist_key(name), name, spellings, name in labels)
            self._tasks.remove(('lookup', name))

    def _recognise(self, row):
        """以前加的、没走完认歌流程的条目(重启时排着队的会丢),和认成了另一个版本的,补做一次。"""
        try:
            if artwork.recognise_stored(self.db, row['id'], RECOGNISE_TIMEOUT):
                artwork._throttle('backfill', RECOGNISE_GAP)
        finally:
            # 读不了的记录也算试过,不然每次都卡在它这里
            self.db.artists.save_state(row['id'], recognised=1)

    def _ask_ai(self, rows):
        artwork._throttle('artist_ai', AI_GAP)
        answers = artist_ai.ask(rows)
        for row in rows:
            self._tasks.remove(('ai', row))
            self.db.artists.save_state(row['id'], ai_title=row['title'],
                                       ai_names=json.dumps(answers.get(row['id'], []), ensure_ascii=False))

    def run(self):
        time.sleep(START_DELAY)
        while True:
            try:
                if not self.step():
                    self._wake.wait(IDLE_WAIT)
                    self._wake.clear()
                    if self._rebuilt_at is not None:
                        time.sleep(max(0, self._rebuilt_at + REBUILD_GAP - time.monotonic()))
                    self._dirty = True
            except Exception:
                log.warning("artists: classification failed", exc_info=True)
                time.sleep(60)


def apply_readings(db, readings, dry_run=False):
    """把别处读好的标题({id: {'title': 标题, 'artists': [名字, ...]}},[] = 没有歌手)当成 AI 的回答存下来。
    和 AI 自己问到的一样:以后认出来了照样换掉,标题变了就作废。bot 开着时也能用,重复用没有影响。

    返回 ([(id, 标题, 原来的歌手, 现在的歌手)], {没用上的 id: 原因})。"""
    tables = db.artists
    rows = {r['id']: r for r in tables.rows()}
    skipped, saved = {}, {}
    for item_id, reading in readings.items():
        row = rows.get(item_id)
        if row is None:
            skipped[item_id] = 'not in the library'
        elif row['title'] != reading['title']:
            skipped[item_id] = 'the title has changed'
        elif not all(rules.valid_name(name) for name in reading['artists']):
            skipped[item_id] = 'not a name'
        elif row['ai'] != reading['artists']:
            saved[item_id] = reading['artists']
    before = classify(list(rows.values()), tables.lookups(), tables.labels())[0]
    for item_id, names in saved.items():
        rows[item_id]['ai'] = names
        if not dry_run:
            tables.save_state(item_id, ai_title=rows[item_id]['title'], ai_names=json.dumps(names, ensure_ascii=False))
    after = classify(list(rows.values()), tables.lookups(), tables.labels())[0]
    if not dry_run:
        Classifier(db).rebuild()
    for item_id in readings.keys() - skipped.keys():
        if after[item_id].source in (rules.TAG, rules.RECOGNITION):
            skipped[item_id] = 'recognised as ' + ', '.join(after[item_id].names)
    return [(i, row['title'], before[i].names, after[i].names) for i, row in rows.items()
            if before[i].names != after[i].names], skipped


def start():
    """启动后台线程(bot 启动时调用;单测不调用)。"""
    db = var.music_db
    if db is None or db.db_path == ':memory:':
        return None
    classifier = Classifier(db)
    db.on_change = classifier.changed
    if not artist_ai.enabled():
        log.info("artists: ANTHROPIC_API_KEY is not set, titles the rules cannot read stay uncategorised")
    threading.Thread(target=classifier.run, name='Artists', daemon=True).start()
    return classifier
