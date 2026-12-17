"""曲库按歌手分类:纯规则部分(不联网、不碰数据库),media/artists.py 负责调度和存储。

decide() 依次看:

  tag          本地文件自带的标签
  recognition  bot 已经认出来的(YouTube Music 元数据 / 卡片、曲库匹配、Shazam),"xxx - Topic" 频道
  title        标题里写着的(去装饰词用 artwork._clean,不另写一套)
  ai           标题拆不出、或者分不清哪边是歌手时,Claude 读出来的(media/artist_ai.py);读过的不再按规则猜
  none         没有歌手

封面匹配找的是"哪首歌",翻唱会配到原唱。所以标题明写着另一位表演者、而认出的歌手
在标题里根本没出现时,以标题为准(_performer_override)。
"""

import re
import unicodedata

from media import artwork

TAG, RECOGNITION, TITLE, AI, NONE = 'tag', 'recognition', 'title', 'ai', 'none'

MAX_NAMES = 25      # "We Are The World" 有 21 位
MAX_NAME_CHARS = 60

_CJK = r'぀-ヿ㐀-䶿一-鿿가-힯'
_CJK_RE = re.compile(f'[{_CJK}]')


# ---- 名字 ------------------------------------------------------------------------

def artist_key(name):
    """同一个名字的不同写法归到一个 key:大小写、全角、繁简、重音符号、标点、开头的 The。"""
    text = artwork._base(name).strip()
    text = unicodedata.normalize('NFC', ''.join(
        c for c in unicodedata.normalize('NFD', text) if not '̀' <= c <= 'ͯ'))
    text = re.sub(r'^the\s+(?=\S)', '', text)
    return re.sub(r'[\W_]+', '', text) or re.sub(r'\s+', '', text)


def is_cjk(text):
    return bool(_CJK_RE.search(text or ''))


# 平台的占位名和厂牌,不是歌手
_NOT_ARTIST = re.compile(
    r'^(?:用户\d+|various(?:\s+artists?)?|v\.?a\.?|unknown(?:\s+artist)?|n/?a|none|null|release|topic|'
    r'群星|佚名|未知(?:歌手|艺术家|藝術家)?|华语群星|網絡歌手|网络歌手|不詳|soundtrack|original soundtrack)$', re.I)
_LABEL = re.compile(r'(?:\brecords?|\brecordings|\bmusic group|\bentertainment)$', re.I)


def valid_name(name):
    name = (name or '').strip()
    return bool(name) and len(name) <= MAX_NAME_CHARS and bool(re.search(r'\w', name)) \
        and not _NOT_ARTIST.match(name) and not re.fullmatch(r'[\d\W]{1,3}', name) \
        and not re.search(r'[《》「」『』【】〈〉“”]', name)


class Names:
    """关于名字已经知道的事。exists / same 来自 MusicBrainz 的查询缓存,known 是曲库里已经认出来的歌手。
    还没查过的名字记进 wanted,由 media/artists.py 慢慢去查,查到后重新判断。"""

    def __init__(self, exists=None, known=(), groups=None, written=None, labels=()):
        self._exists = exists or {}     # key -> 有没有这个歌手;没有这个 key = 还没查过
        self._labels = labels           # 查出来是厂牌的 key
        self.groups = groups or {}      # key -> 同一位歌手的代表 key
        self.known = {self.groups.get(k, k) for k in known}
        self.wanted = {}                # key -> 写法
        self._written = written or {}   # 代表 key -> 这位歌手的各种写法
        self._scan = {}                 # 可以直接在标题里找的写法 -> 原样
        for group in self.known:
            for name in self._written.get(group, ()):
                text = artwork._base(name).strip() if is_cjk(name) else artwork.words(name).strip()
                if len(text) >= 2 and (is_cjk(text) or ' ' in text):
                    self._scan.setdefault(text, name)

    def scannable(self):
        return self._scan

    def spelling(self, text):
        return self._scan[text]

    def spellings(self, name):
        return list(self._written.get(self.group(name), ()))

    def exists(self, name):
        """True / False / None(还没查过,记下来等着查)。"""
        key = artist_key(name)
        if key not in self._exists:
            self.wanted.setdefault(key, name)
            return None
        return self._exists[key]

    def group(self, name):
        key = artist_key(name)
        return self.groups.get(key, key)

    def is_known(self, name):
        return self.group(name) in self.known

    def same(self, a, b):
        return self.group(a) == self.group(b)

    def is_label(self, name):
        return artist_key(name) in self._labels


_COMMA = re.compile(r'\s*,\s+(?!(?:jr|sr|the|his|her|ii|iii)\b)', re.I)
# 没有 and:"YOUNG AND BROKE"、"And One" 里它是名字的一部分,两位歌手并列都写 &
_JOINER = re.compile(r'\s+(?:&|x|×|with|feat\.?|ft\.?)\s+|\s*(?:×|;|、)\s*|'
                     f'(?<=[{_CJK}])&(?=[{_CJK}])', re.I)


def split_joint(text, names):
    """"A & B" 拆成两位,"Earth, Wind & Fire"、"Simon & Garfunkel" 不拆。

    整个名字是一位真实的歌手、而第一段在曲库里又不是独立的歌手,才当成一个名字:
    "伍佰 & China Blue" 在曲库里有单独的"伍佰",拆开就能归到同一组。"""
    text = (text or '').strip()
    if not text:
        return []
    for pattern in (_COMMA, _JOINER):
        parts = [p.strip() for p in pattern.split(text) if p and p.strip()]
        if len(parts) < 2:
            continue
        if len(parts) <= 4 and not names.is_known(parts[0]):
            whole = names.exists(text)
            second = parts[1].lower()
            if whole or (whole is None and pattern is _JOINER and second.startswith(('the ', 'his ', 'her '))
                         and not names.is_known(parts[1])):
                return [text]
        out = []
        for part in parts:
            out += split_joint(part, names)
        return out
    return [text]


def unique(items, names):
    """去重(同一组只留第一个)、去掉占位名和查出来是厂牌的;只是名字像厂牌的,有别人时才不算。"""
    out, seen = [], set()
    for name in items:
        name = re.sub(r'\s+', ' ', name or '').strip(' ,&/|-–—·#')
        if not valid_name(name) or names.is_label(name) or names.group(name) in seen:
            continue
        seen.add(names.group(name))
        out.append(name)
    artists = [n for n in out if not _LABEL.search(n)]
    return (artists or out)[:MAX_NAMES]


# ---- 标题 ------------------------------------------------------------------------

# 写明是谁的原曲 / 谁在唱。原唱不是表演者,先去掉
_ORIGINAL = re.compile(r'[(\[【]?\s*(?:原唱|原曲|翻自|cover\s*[:：]|original(?:ly)?\s+by)\s*[:：]?\s*[^)\]】|/,，]*[)\]】]?', re.I)
_PERFORMER = re.compile(
    r'(?:\bcover(?:ed)?\s+by|翻唱\s*by|演唱\s*[:：]|歌手\s*[:：]|\bperformed\s+by|\bsung\s+by)\s*'
    r'([^()\[\]【】|/,，。「」『』《》"]{2,40})', re.I)
_BY = re.compile(r'\S\s+by\s+([^()\[\]【】|「」『』《》"\-–—]{2,60})', re.I)
_GUESTS = re.compile(r'(?:\bfeat(?:uring)?\b\.?|\bft\b\.?)\s*([^()\[\]【】|「」『』《》"]+)', re.I)

# 标题里有这些,"A - B" 才当成一首歌(没有的可能是游戏录像、短片)
_MUSIC = re.compile(
    r'official|\bm/?v\b|\bpv\b|lyrics?|歌[詞词]|가사|\baudio\b|visuali[sz]er|music|feat\b|\bft\b|無損|无损|高音[質质]|'
    r'hi-?res|flac|remix|cover|翻唱|karaoke|ktv|\blive\b|純享|纯享|歌ってみた|dj\s*版|專輯|专辑|單曲|单曲|remaster|'
    r'full\s*ver|\blofi\b|nightcore|演唱|\bost\b|主[題题]曲|插曲|\bep\b|\bsong\b|\d{4}\s*ver', re.I)

# 拆出来的一段里有这些,就不是人名
_NOT_A_NAME = re.compile(
    r'remix|version|\bver\b|\bost\b|official|lyrics?|\baudio\b|\bvideo\b|nightcore|\blofi\b|\bmix\b|remaster|\btrailer\b|'
    r'片[头頭尾花]|主[題题]曲|插曲|歌[詞词]|视频|視頻|字幕|完整版|原版|纯享|純享|录音|錄音|合集|第.{1,3}[期季集]|\bkit\b|'
    r'金曲|卫视|衛視|演唱[会會]|音[乐樂][会會]|[专專][辑輯]|'
    r'\bfull\b|\bedit\b|\bepisode\b|\bscreen\b|festival|\bhq\b|\bhd\b|[。,“”"…~]|'
    f'[{_CJK}][!?]', re.I)  # "Wham!" 是名字,"太好听了!" 不是
_PRONOUNS = {'me', 'you', 'him', 'her', 'us', 'them', 'it', 'my', 'your', 'side', 'day', 'step', 'one', 'the', 'night'}


def _prepare(title):
    text = unicodedata.normalize('NFKC', title or '')
    text = re.sub('[​-‏⁠﻿]', '', text).replace('#', ' ')
    text = _ORIGINAL.sub(' ', text)
    # "陳綺貞-After 17"、"死神-米津玄師":中日韩文字旁边的横杠不带空格也是分隔符
    text = re.sub(f'(?<=[{_CJK})])\\s*[-–—]+\\s*(?=\\S)|(?<=\\w)\\s*[-–—]+\\s*(?=[{_CJK}])', ' - ', text)
    return re.sub(r'\s+', ' ', text).strip()


def _one_artist(segment):
    """"張雨生 Tom Chang"、"具島直子 (Naoko Gushima)" 是一位歌手的两种写法 → (中日韩写法, 拉丁写法);
    不是这种形式返回 None。"""
    tokens = re.sub(r'[()]', ' ', unicodedata.normalize('NFKC', segment)).split()
    kinds = [is_cjk(t) for t in tokens]
    if len(set(kinds)) != 2 or sum(1 for a, b in zip(kinds, kinds[1:]) if a != b) != 1:
        return None
    cjk = ' '.join(t for t, k in zip(tokens, kinds) if k)
    latin = ' '.join(t for t, k in zip(tokens, kinds) if not k)
    if len(re.sub(r'[\W\d_]+', '', latin)) < 3 or len(cjk) > 12 or len(latin) > 30 \
            or re.search(r'[&,/×+]|\bwith\b', segment, re.I):
        return None
    return cjk, latin


def _without_reading(name):
    """"中森明菜(나카모리 아키나)"、"도경수 (D.O.)":中日韩名字后面括号里的是同一个人的另一种写法。"""
    return re.sub(f'(?<=[{_CJK}])\\s*\\([^()]*\\)$', '', name)


def _without_tail(name, names):
    """"Tchami x Malaa WE2":后面带着场次、版本的,开头那几个字是曲库里的歌手。"""
    if ' ' not in name or is_cjk(name) or names.is_known(name) or names.exists(name) is not False:
        return name
    parts = name.split(' ')
    heads = [' '.join(parts[:n]) for n in range(len(parts) - 1, 0, -1)]
    return next((h for h in heads if len(artist_key(h)) >= 3 and names.is_known(h)), name)


class Side:
    """标题里分隔符一侧的文字,当成表演者来读。"""

    def __init__(self, text, names):
        text = re.split(r'\s+\|\s+', _GUESTS.sub(' ', text))[0]
        text = re.sub(r'[(\[]\s*[)\]]', ' ', text).strip(' -–—|/·,&:')
        self.text = text
        self.names, self.pairs = [], []
        # "inhuman / 非人类":同一个歌名的两种语言,和"歌手 / 歌手"长得一样
        halves = [h.strip() for h in re.split(r'\s+/\s+', text)]
        self.two_languages = len(halves) == 2 and is_cjk(halves[0]) != is_cjk(halves[1])
        if not text or _NOT_A_NAME.search(re.sub(r',\s', ' ', text)) or len(text) > MAX_NAME_CHARS:
            return
        # "李玖哲+不只是場夢":加号后面可能是歌名,确有其人才算一位歌手
        first, *rest = re.split(r'(?<=[' + _CJK + r'])\+', text)
        text = '、'.join([first] + [p for p in rest if p and (names.is_known(p) or names.exists(p))])
        for part in re.split(r'\s*(?:、|\+|;)\s*|\s+/\s+|(?<=[' + _CJK + r'])/|/(?=[' + _CJK + r'])', text):
            for name in split_joint(part, names):
                pair = _one_artist(name)
                if pair:
                    self.pairs.append(pair)
                self.names.append(pair[0] if pair else _without_reading(name))
        if len(self.names) > 1:
            self.names = [_without_tail(n, names) for n in self.names]
        self.names = unique(self.names, names)

    def status(self, names):
        """known = 曲库里已经有这位;True / False / None 见 Names.exists。"""
        if not self.names:
            return False
        spellings = [self.names[0]] + [s for p in self.pairs[:1] for s in p if self.names[0] in p]
        if any(names.is_known(s) for s in spellings):
            return 'known'
        if self.two_languages and any(is_cjk(n) and names.exists(n) is False for n in self.names):
            return False  # 英文那半几乎总能撞上某个歌手名,中文那半查无此人就不是人名
        found = names.exists(self.names[0])
        # 还没查到时,"張雨生 Tom Chang" 这种并列写法多半是人名
        return True if found is None and len(spellings) > 1 else found


class Reading:
    """标题读出来的结果:names 表演者;sure = 有依据(曲库里有 / 确有其人);track 是另一侧的歌名;
    placed = 写在歌手该在的位置(False 是在别处碰巧找到的)。"""

    def __init__(self, names, sure, track='', pairs=(), placed=True):
        self.names, self.sure, self.track, self.pairs, self.placed = names, sure, track, list(pairs), placed


def _before_quote(text, names):
    """"伍佰《突然的自我》":引号前紧挨着的是表演者。"""
    best = None
    for open_, close in artwork._QUOTES:
        pos = text.find(open_)
        if pos <= 0 or close not in text[pos + 1:]:
            continue
        if re.search(r'[“”"》」』:|]\s*$', text[:pos]):
            continue
        before = artwork._clean(text[:pos])
        if not before:
            continue
        track = text[pos + 1:text.index(close, pos + 1)]
        if not (_one_artist(before) or (not is_cjk(before) and len(before.split()) <= 3)):
            before = before.split(' ')[-1]
        if len(before) < 2 or (is_cjk(before) and len(before.split('+')[0]) > 12):
            continue
        if best is None or pos < best[0]:
            best = (pos, before, track)
    return (Side(best[1], names), best[2]) if best else None


def read_title(title, names, track='', uploader=''):
    """从标题里读表演者。track:已经认出来的歌名;和 uploader 一样用来分清 "歌名 - 歌手" 和 "歌手 - 歌名"。"""
    text = _prepare(title)
    music = bool(_MUSIC.search(text))

    m = _PERFORMER.search(text)
    if m:
        side = Side(m.group(1), names)
        if side.names:
            return Reading(side.names, side.status(names) in ('known', True), pairs=side.pairs)

    # "歌手 - 歌名『一大段歌词』【動態歌詞】":横杠在前,引号里的不是歌名
    body = text
    dash = re.search(r'\s[-–—]\s', artwork._TAG_BLOCK.sub(lambda b: ' ' * len(b.group(0)), text))
    if dash:
        quotes = [p for p in (text.find(q[0], dash.end()) for q in artwork._QUOTES) if p >= 0]
        if quotes:
            body = text[:min(quotes)]
        if text[:dash.start()] and any(q[0] in text[:dash.start()] for q in artwork._QUOTES):
            dash = None  # 《歌名》 - 歌手:交给下面按引号读

    fallback = None
    if dash:
        clean = artwork._clean(body)
        parts = [p.strip() for p in re.split(r'\s[-–—]\s', clean) if p.strip()]
        parts = [p for p in parts if not re.fullmatch(r'(?:nightcore|mv|lofi|hq)', p, re.I)] or parts
        if len(parts) == 1:
            side = Side(parts[0], names)  # 另一侧全是装饰词,剩下的是歌手还是歌名要查过才知道
            if side.names and side.status(names) in ('known', True):
                fallback = Reading(side.names, True, pairs=side.pairs)
            else:
                fallback = _read_unmarked(parts[0], names)
        elif len(parts) >= 2:
            fallback = _read_pair(parts[0], parts[1], names, track, music, artist_key(uploader))
    else:
        found = _before_quote(text, names)
        if found:
            side, song = found
            status = side.status(names)
            if side.names and (status in ('known', True) or music):
                fallback = Reading(side.names, status in ('known', True), song, side.pairs)
        if fallback is None or not fallback.sure:
            fallback = _after_quote(text, names) or fallback or _read_unmarked(text, names)

    if fallback is not None and fallback.sure:
        return fallback
    scanned = scan_known(text, names)
    # "Zedd - … ft. Selena Gomez"、"于春洋/DJ阿布 - 問":曲库里有的只是其中一位,主要的那位仍按标题的写法来
    beside = {names.group(n) for n in guests(text) + (fallback.names if fallback is not None else [])}
    if scanned and not (fallback is not None and all(names.group(n) in beside for n in scanned)):
        return Reading(scanned, True, placed=False)
    return fallback


def _after_quote(text, names):
    """"《麦恩莉》-方大同":歌名在引号里、后面跟着歌手。"""
    for open_, close in artwork._QUOTES:
        m = re.search(re.escape(open_) + f'([^{re.escape(close)}]+)' + re.escape(close) + r'\s+[-–—]\s+(.+)$', text)
        if m:
            side = Side(artwork._clean(re.split('|'.join(re.escape(q[0]) for q in artwork._QUOTES), m.group(2))[0]), names)
            if side.names and side.status(names) in ('known', True):
                return Reading(side.names, True, m.group(1), side.pairs)
    return None


def _read_pair(left, right, names, track, music, channel):
    a, b = Side(left, names), Side(right, names)
    for side, other in ((a, right), (b, left)):
        if side.names and artist_key(side.names[0]) == channel:
            return Reading(side.names, True, other, side.pairs)  # 歌手自己的频道
    wanted = artwork.key(track) if track else ''
    if wanted and artwork.key(left) == wanted:
        # 左边就是歌名:右边要么是歌手,要么是版本说明
        status = b.status(names)
        return Reading(b.names, True, left, b.pairs) if b.names and status in ('known', True) else None
    sa, sb = a.status(names), b.status(names)
    if sa == 'known':
        return Reading(a.names, True, right, a.pairs)
    if sb == 'known':
        return Reading(b.names, True, left, b.pairs)
    if sa is True:
        # 两边都能查到人时只是按常规写法猜,不算有依据
        return Reading(a.names, sb is not True, right, a.pairs)
    # "歌手 - 歌名" 是常规写法。左边查无此人、右边确有其人才反过来;
    # 单个英文单词("monday")几乎都能撞上某个歌手名,不算数
    if sa is False and sb is True and (is_cjk(b.names[0]) or ' ' in b.names[0] or a.two_languages):
        return Reading(b.names, True, left, b.pairs)
    if music and (a.names or b.names):  # 左边肯定不是人名时("穿越火线主题曲 - 龚格儿")才看右边
        side, other = (a, right) if a.names else (b, left)
        return Reading(side.names, False, other, side.pairs)
    return None


def _read_unmarked(text, names):
    """没有横杠也没有引号:"A | B"、"A / B"、"歌名 by 歌手"、"歌手 @ 音乐节"、"歌手 歌名"。
    写法没有约定,哪一边是歌手要确有其人才算。"""
    clean = artwork._clean(text)
    m = re.match(r'(.{2,40}?)\s+@\s+\S', clean) or re.match(r'([^\[【]{2,40}?)\s*[\[【]', text)
    if m:
        side = Side(m.group(1), names)
        # "陳綺貞 Cheer Chen【太聰明】" 一定是人名;"Cherry Candy [Official]" 可能是歌名
        if side.status(names) in ('known', True) and ('@' in m.group(0) or side.pairs):
            return Reading(side.names, True, pairs=side.pairs)
    m = _BY.search(clean)
    if m:
        side = Side(m.group(1), names)
        if side.names and side.text.split()[0].lower() not in _PRONOUNS and side.status(names) in ('known', True):
            return Reading(side.names, True, clean[:m.start() + 1], side.pairs)
    parts = [p.strip() for p in re.split(r'\s+[|/]+\s*|\s*[|/]+\s+|\s*\|\s*', clean) if p.strip()]
    if len(parts) < 2:
        # "濤聲依舊(國語)毛寧"、"蕭煌奇 你是我的眼 無損音樂 歌詞 純享":去掉装饰词后正好剩两段
        parts = re.sub(r'\([^()]*\)', ' ', clean).split() if is_cjk(clean) else []
        parts = [p for p in parts if not _MUSIC.search(p) and not _NOT_A_NAME.search(p)]
        if len(parts) != 2 or not any(is_cjk(p) for p in parts):
            return None  # 两个英文单词多半是一个歌名
    sides = [(Side(p, names), p) for p in parts[:2]]
    states = [s.status(names) for s, _ in sides]
    for wanted in ('known', True):
        if states.count(wanted) == 1:
            i = states.index(wanted)
            return Reading(sides[i][0].names, True, sides[1 - i][1], sides[i][0].pairs)
    return None


def scan_known(text, names):
    """曲库里已有的歌手直接出现在标题里("終於找到伍佰這首…")。只认不容易撞上普通文字的名字:
    三个字以上的中日韩名字、前后断开的两个字的、两个词以上的英文名。"""
    base = artwork._base(text)
    latin = artwork.words(text)
    found = []
    for spelling in names.scannable():
        if is_cjk(spelling):
            at = base.find(spelling)
            if at < 0:
                continue
            if len(spelling) == 2:
                around = base[max(0, at - 1):at] + base[at + 2:at + 3]
                if _CJK_RE.search(around):
                    continue
            found.append((at, spelling))
        else:
            at = latin.find(f' {spelling} ')
            if at >= 0:
                found.append((at, spelling))
    whole = artist_key(artwork._clean(text)) if found else ''
    out, seen = [], set()
    for _, spelling in sorted(found, key=lambda f: (f[0], -len(f[1]))):
        group = names.group(spelling)
        # 整个标题就是它时是歌名("The Weekend" 也是 The Weeknd 的别名)
        if group not in seen and artist_key(spelling) != whole:
            seen.add(group)
            out.append(names.spelling(spelling))
    return out


def guests(*texts):
    """"ft. Kelly Rowland"、"(feat. Bruno Mars)" 里的名字。"""
    out = []
    for text in texts:
        for m in _GUESTS.finditer(unicodedata.normalize('NFKC', text or '')):
            chunk = re.split(r'\s+//|\s[-–—]\s|\s+/\s+', m.group(1))[0]
            chunk = artwork._clean(chunk)
            out += [p for p in re.split(r'\s*(?:,|&|、|×|\bx\b|\band\b)\s*', chunk) if 1 < len(p) <= 40]
    return out


# ---- 判断 ------------------------------------------------------------------------

def channel_artist(uploader):
    """YouTube 自动生成的歌手频道 "xxx - Topic" 就是歌手;别的频道名不是。"""
    m = re.match(r'^(.+?)\s+-\s+topic$', (uploader or '').strip(), re.I)
    return m.group(1).strip() if m and valid_name(m.group(1)) else ''


def _official_channel(uploader, names):
    """频道名默认不当歌手。例外:VEVO 频道,和曲库里已有的歌手同名的频道(单个英文单词太容易撞名,不算)。"""
    name = (uploader or '').strip()
    vevo = re.match(r'^(.+?)\s*VEVO$', name)
    if vevo:
        name = re.sub(r'(?<=[a-z])(?=[A-Z])', ' ', vevo.group(1))
        return name if names.is_known(name) or names.exists(name) else ''
    return name if (is_cjk(name) or ' ' in name) and names.is_known(name) else ''


def recognised(row, names):
    """第一层:标签 / 已经认出来的歌手 → (来源, [名字])。"""
    if row.get('artist'):
        found = unique(split_joint(row['artist'], names), names)
        if found:
            return (TAG if row.get('type') == 'file' else RECOGNITION), found
    topic = channel_artist(row.get('uploader'))
    found = unique(split_joint(topic, names), names) if topic else []
    return (RECOGNITION, found) if found else (NONE, [])


def _mentioned(found, row, names):
    spellings = []
    # 名字也是歌名的一部分时("Love" 的 "Love 9"),标题里出现它说明不了什么
    song = artist_key(row.get('track') or '')
    found = [n for n in found if artist_key(n) not in song]
    for name in found:
        spellings += [s for s in names.spellings(name) if is_cjk(s) or len(s) >= 3] + [name]
    hay = artwork.words(_ORIGINAL.sub(' ', unicodedata.normalize('NFKC', row.get('title') or ''))
                        + ' ' + (row.get('uploader') or ''))
    squeezed = artist_key(row.get('title') or '')
    return artwork.artist_in(spellings, hay) or any(
        len(artist_key(n)) >= 4 and artist_key(n) in squeezed for n in found)


def _performer_override(row, found, names):
    """认出的歌手在标题里没出现、标题却写着另一位:翻唱配到了原唱,或者听歌识曲认错了。"""
    # 只有客串的那位对得上不算:"이영지 - Small girl (feat. 도경수)" 认成了 "李泳知, 도경수"
    beside = {names.group(_without_reading(n)) for n in guests(row.get('title'))}
    main = [n for n in found if names.group(_without_reading(n)) not in beside]
    if row.get('type') == 'file' or _mentioned(main, row, names):
        return None
    reading = read_title(row.get('title'), names, row.get('track') or '')
    if reading is None or not reading.names or not reading.placed:
        return None
    performer = reading.names[0]
    # 歌名几乎都能撞上某个歌手("doodle"、"SWEET"):和认出的歌名对得上的是歌名
    track, key = artist_key(row.get('track') or ''), artist_key(performer)
    if any(names.same(performer, n) for n in found) or (track and (key in track or track in key)):
        return None
    song, heard = artwork.key(reading.track), artwork.key(row.get('track') or '')
    same_song = bool(song and heard) and (song in heard or heard in song)
    if is_cjk(performer) == is_cjk(found[0]):
        return reading if reading.sure or same_song else None
    # 文字不同可能是同一个人的另一种写法(Jay Chou / 周杰伦):查过、确有其人、又不是同一位才算
    if names.exists(performer):
        return reading
    # 没收录这位时("Love9 - 江辰"),要曲库里另有他的歌、标题另一侧又正是认出的歌名
    unrelated = names.exists(performer) is False and names.exists(found[0]) is not None
    return reading if unrelated and same_song and names.is_known(performer) else None


class Decision:
    """sure = False:按常规写法猜的,能问 AI 时再问一遍。"""
    __slots__ = ('source', 'names', 'pairs', 'sure')

    def __init__(self, source, names, pairs=(), sure=True):
        self.source, self.names, self.pairs, self.sure = source, names, list(pairs), sure


def decide(row, names):
    """row:id type title artist track uploader ai(上次 AI 的回答,[] 表示它说没有,None 没问过)。

    AI 只在规则没把握时才问,问过的就以它为准:它读的是整个标题,规则只看写法。"""
    source, found = recognised(row, names)
    title = row.get('title') or ''
    ai = row.get('ai')
    if source != NONE:
        other = _performer_override(row, found, names)
        if other is not None and ai:
            return Decision(AI, unique(ai, names))
        if other is not None:
            return Decision(TITLE, unique(other.names + guests(title), names), other.pairs, other.sure)
        pairs = []
        if source != TAG:
            # 标题里和他并列的也算上("ROSÉ & Bruno Mars - APT." 认出来的只有 ROSÉ)
            together = _credited_with(title, found, names)
            pairs = together.pairs
            found = found + together.names + guests(title, row.get('track'))
            own = [_one_artist(n) for n in found]  # "Ghost (王琳凯)"
            pairs = pairs + [p for p in own if p]
            found = unique([p[0] if p else _without_reading(n) for p, n in zip(own, found)], names)
        return Decision(source, found, pairs)
    if row.get('type') == 'radio':
        return Decision(NONE, [])
    if ai is not None:
        found = unique(ai, names)
        return Decision(AI if found else NONE, found)
    reading = read_title(title, names, uploader=row.get('uploader') or '')
    if reading is not None and reading.names:
        return Decision(TITLE, unique(reading.names + guests(title), names), reading.pairs, reading.sure)
    channel = _official_channel(row.get('uploader'), names)
    if channel:
        return Decision(TITLE, [channel])
    return Decision(NONE, [])


def _credited_with(title, found, names):
    """标题里写着认出的那位的那一侧(横杠前后、引号前)。没有就是空的。"""
    empty = Side('', names)
    text = _prepare(title)
    first = re.split('|'.join(re.escape(q[0]) for q in artwork._QUOTES), text)[0]
    # "王力宏 / 我們的歌"、"弱水三千 by 石头" 的斜杠和 by 隔开的是歌名,不是另一位歌手
    for chunk in re.split(r'\s[-–—]\s|\s*/+\s+|\s+/+\s*|;\s|\s+by\s+', artwork._clean(first), flags=re.I)[:3]:
        side = Side(chunk, names)
        spellings = set(side.names) | {s for p in side.pairs for s in p}
        if any(names.same(s, n) for s in spellings for n in found):
            return side
    return empty
