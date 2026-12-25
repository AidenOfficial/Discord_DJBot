# coding=utf-8
"""同一首歌的不同视频(media/same_song.py):认歌的可信度、是不是同一首、按服务器去重和拆开。

例子里的标题、时长都是 2026-12-17 清空前曲库备份里的真实记录。"""
import hashlib
import json
import os
import sqlite3
import subprocess
import sys
import tempfile
import time
import types
import unittest
from unittest import mock

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

import variables as var  # noqa: E402
from bot import library_scope  # noqa: E402
from bot.discord_users import Requester  # noqa: E402
from bot.store import GuildStore  # noqa: E402
from database import Condition, DatabaseMigration, MusicDatabase, PlayHistoryDatabase, SettingsDatabase  # noqa: E402
from media import artwork, lyrics, recognize, same_song  # noqa: E402
from media.cache import CachedItemWrapper, MusicCache  # noqa: E402
from media.playlist import OneshotPlaylist, RepeatPlaylist  # noqa: E402
from media.url import URLItem  # noqa: E402

G, H = '111', '222'
ALICE, BOB = Requester('Alice', 42), Requester('Bob', 77)
SURE = {'by': 'netease', 'level': 'sure', 'ref': None}


def uid(url):
    return hashlib.md5(url.encode()).hexdigest()


# ---- 可信度 ----------------------------------------------------------------------

# (by, 认出的歌名, 歌手, 视频标题, UP 主, 视频时长, 曲库时长, 应得)
LEVELS = [
    ('ytdlp', 'Lemon', 'Kenshi Yonezu', 'Lemon', '', 255, 0, 'sure'),
    ('netease', '海芋恋', '萧敬腾', '海芋恋 萧敬腾 (歌词版)', '', 240, 240, 'sure'),
    ('netease', '爱多一次痛多一次', '谭咏麟', '譚詠麟 Alan Tam - 愛多一次痛多一次', '', 256, 253, 'sure'),
    ('deezer', 'La La La', 'Naughty Boy & Sam Smith', 'Naughty Boy - La la la ft. Sam Smith (Official Video)',
     '', 244, 223, 'sure'),
    ('shazam', '挪威的森林', '伍佰 & China Blue',
     '伍佰 Wu Bai&China Blue【挪威的森林 Norwegian forest】Official Music Video', '', 388, 0, 'sure'),
    ('itunes', 'Tek It', 'Cafuné', 'Tek It', 'Cafuné - Topic', 191, 191, 'sure'),  # 歌手在 UP 主里
    # 曲库时长和视频差太多:标题证实了名字,但可能是另一个剪辑版
    ('deezer', 'Just the Two of Us', 'Grover Washington, Jr.',
     'Grover Washington Jr. - Just the Two of Us (feat. Bill Withers) (Official Audio)', '', 447, 239, 'likely'),
    # 标题只有歌名,歌手靠曲库
    ('netease', '雪人', '王力宏, 范晓萱', '雪人', '', 285, 285, 'likely'),
    # 曲库给的是译名
    ('itunes', 'Only Love You', 'Danny Chan', '陳百強 Danny Chan -《偏偏喜歡你》 Official MV', '', 202, 202, 'likely'),
    # 翻唱认成了原唱
    ('netease', '我曾用心爱着你', '潘美辰', '甄妮《我曾用心爱着你》|【動態歌詞】', '', 278, 278, 'likely'),
    # 听歌识曲认出的和标题毫不相干
    ('shazam', '好可惜 (DJ京仔版)', '庄心妍',
     'Jan - 问 (DJ版)「如果女人总是等到夜深 无悔付出青春他就会对你真」【動態歌詞/pīn yīn gē cí】', '', 159, 0, 'guess'),
    ('shazam', '梦我不行了 (独白治愈BGM)', '不凌.', '陳綺貞 Cheer Chen【太聰明 Too smart】Official Music Video',
     '', 275, 0, 'guess'),
    # 认成了标题没提到的现场版
    ('netease', '天天 (Live)', '陶喆', '陶喆 - 天天', '', 250, 252, 'guess'),
    # 歌手对上了、歌名是另一首:不确定,但不是反证
    ('shazam', 'Ji Fen Shang Xin Ji Fen Chi', '王杰', '王杰一場遊戲一場夢粵語版。', '', 254, 0, 'likely'),
    ('netease', '', '', '随便一个视频', '', 100, 0, None),
    # 2026-12-18 staging:iTunes 上叫 "七里香" 的歌手唱的七里香。标题里的歌名证明不了歌手
    ('itunes', '七里香', '七里香', '七里香 歌词版', 'Lyrics Channel', 299, 299, 'guess'),
    # 视频自己的频道就是这个名字时才信
    ('itunes', '七里香', '七里香', '七里香 歌词版', '七里香 - Topic', 299, 299, 'sure'),
]


class ConfidenceTest(unittest.TestCase):
    def test_levels_on_real_titles(self):
        for by, track, artist, title, uploader, duration, provider, want in LEVELS:
            with self.subTest(title=title):
                self.assertEqual(want, same_song.confidence(by, track, artist, title, uploader, duration, provider,
                                                            heard=by == 'shazam'))

    def test_artist_named_like_the_song_needs_the_video_to_say_so(self):
        self.assertEqual('sure', same_song.confidence('itunes', '七里香', '七里香', '七里香 歌词版', 'x', 299, 299,
                                                      video_artist='七里香'))
        # shown as the raw title, not as "七里香 — 七里香"
        from media import song_name
        item = URLItem('https://www.youtube.com/watch?v=qilixiang01')
        item.title, item.duration = '七里香 歌词版', 299
        with mock.patch.object(same_song, 'aliases', return_value=same_song.NO_ALIASES), \
                mock.patch.object(artwork, 'save', return_value=''):
            artwork._apply(item, Image.new('RGB', (10, 10)), 'album',
                           {'title': '七里香', 'artists': ['七里香'], 'album': '', 'duration': 299,
                            'source': 'itunes', 'ref': 'itunes:9'})
        self.assertEqual('guess', item.recog['level'])
        self.assertEqual('七里香 歌词版', song_name.automatic(item).label)

    def test_rows_without_recog_read_as_likely(self):
        self.assertEqual('likely', same_song.level_of(None))
        self.assertEqual('likely', same_song.level_of({'level': 'nonsense'}))
        self.assertEqual('guess', same_song.level_of({'level': 'guess'}))

    def test_stored_rows_are_rated_from_their_own_fields(self):
        meta = {'track': '好可惜 (DJ京仔版)', 'artist': '庄心妍', 'shazam': 'done', 'duration': 159}
        self.assertEqual({'by': 'stored', 'level': 'guess', 'ref': None},
                         same_song.stored_recog(meta, 'Jan - 问 (DJ版)【動態歌詞】'))
        meta = {'track': '海芋恋', 'artist': '萧敬腾', 'shazam': '', 'duration': 240}
        self.assertEqual('sure', same_song.stored_recog(meta, '萧敬腾《海芋恋》百万豪装录音棚大声听')['level'])
        self.assertIsNone(same_song.stored_recog({'track': ''}, 'x'))


# ---- 是不是同一首 ------------------------------------------------------------------

def f(title, track, artist, duration, level='sure', ref=None, url=None):
    url = url or 'https://www.youtube.com/watch?v=' + hashlib.md5(title.encode()).hexdigest()[:11]
    return same_song.facts({'id': uid(url), 'title': title, 'track': track, 'artist': artist, 'duration': duration,
                            'url': url, 'recog': {'by': 'netease', 'level': level, 'ref': ref} if level else None})


# (a, b, 应得的依据;None = 不是同一首)
PAIRS = [
    (f('海芋恋 萧敬腾 (歌词版)', '海芋恋', '萧敬腾', 240),
     f('萧敬腾《海芋恋》百万豪装录音棚大声听', '海芋恋', '萧敬腾', 240), 'name'),
    (f('Naughty Boy - La La La (Official Audio) ft. Sam Smith', 'La La La', 'Naughty Boy & Sam Smith', 223),
     f('Naughty Boy - La la la ft. Sam Smith (Official Video)', 'La La La', 'Naughty Boy & Sam Smith', 244), 'name'),
    # MV 片头片尾长了 35 秒
    (f('“充满鲜花的世界到底在哪里.”|《追梦赤子心》', '追梦赤子心', 'GALA', 285),
     f('GALA乐队《追梦赤子心》MV', '追梦赤子心', 'GALA', 320), 'name'),
    # 一边多写了合作歌手
    (f('伍佰 Wu Bai&China Blue【挪威的森林 Norwegian forest】Official Music Video', '挪威的森林', '伍佰 & China Blue', 388),
     f('在百万豪装录音棚大声听 伍佰《挪威的森林》【Hi-res】', '挪威的森林', '伍佰', 388), 'name'),
    # 繁简不同
    (f('爱多一次痛多一次 谭咏麟 (歌词版)', '愛多一次痛多一次', '譚詠麟', 253),
     f('譚詠麟 Alan Tam - 愛多一次痛多一次', '爱多一次痛多一次', '谭咏麟', 256), 'name'),
    # 曲库编号一样,写法不同
    (f('Lemon', 'Lemon', 'Kenshi Yonezu', 255, ref='itunes:1'), f('米津玄師 Lemon', 'Lemon', '米津玄師', 255,
                                                                  ref='itunes:1'), 'ref'),
    # 现场 / remix / 翻唱 / 伴奏 / nightcore / 中文版 和原版
    (f('陶喆 - 天天', '天天', '陶喆', 250), f('陶喆 - 天天 (Live)', '天天', '陶喆', 252), None),
    (f('Saweetie feat. Doja Cat - Best Friend | Lyrics', 'Best Friend', 'Saweetie', 156),
     f('Saweetie - Best Friend (Remix)', 'Best Friend', 'Saweetie', 160), None),
    (f('周杰伦 晴天', '晴天', '周杰伦', 269), f('周杰伦 晴天 翻唱', '晴天', '周杰伦', 269), None),
    (f('周杰伦 晴天', '晴天', '周杰伦', 269), f('周杰伦 晴天 伴奏', '晴天', '周杰伦', 269), None),
    (f('Alan Walker - Faded', 'Faded', 'Alan Walker', 212), f('Nightcore - Faded (Alan Walker)', 'Faded', 'Alan Walker',
                                                                 212), None),
    (f('BIGBANG - 하루하루', '하루하루', 'BIGBANG', 255), f('BIGBANG - 하루하루 中文版', '하루하루', 'BIGBANG', 256), None),
    # 同名不同歌手
    (f('Wham! - Last Christmas (Official Video)', 'Last Christmas', 'Wham!', 278),
     f('Ariana Grande - Last Christmas (Audio)', 'Last Christmas', 'Ariana Grande', 270), None),
    (f('Beyond -《情人》Official MV', '情人', 'Beyond', 315), f('刀郎 情人', '情人', '刀郎', 300), None),
    # 另一个剪辑版
    (f('Just the Two of Us', 'Just the Two of Us', 'Grover Washington, Jr.', 239),
     f('Grover Washington Jr. - Just the Two of Us (Official Audio)', 'Just the Two of Us', 'Grover Washington, Jr.',
       447), None),
    # likely 不去重
    (f('雪人', '雪人', '王力宏, 范晓萱', 285, level='likely'), f('王力宏 范晓萱 雪人', '雪人', '王力宏, 范晓萱', 285), None),
    (f('Tell A Lie', 'Tell A Lie', 'JOA', 174, level=None), f('JOA - Tell A Lie', 'Tell A Lie', 'JOA', 175), None),
    (f('a', 'x', 'y', 1, level='guess'), f('b', 'x', 'y', 1, level='guess'), None),
]


class SameTest(unittest.TestCase):
    def test_pairs(self):
        for a, b, want in PAIRS:
            with self.subTest(a=a['title'], b=b['title']):
                self.assertEqual(want, same_song.same(a, b))
                self.assertEqual(want, same_song.same(b, a))

    def test_durations(self):
        for a, b, want in ((223, 244, True), (285, 320, True), (240, 255, True), (100, 116, False),
                           (239, 447, False), (0, 447, True), (None, 200, True)):
            with self.subTest(a=a, b=b):
                self.assertEqual(want, same_song.durations_match(a, b))

    def test_one_video_under_every_link(self):
        links = ['https://www.youtube.com/watch?v=PhTzPJtQ6hY', 'https://youtu.be/PhTzPJtQ6hY',
                 'https://youtu.be/PhTzPJtQ6hY?t=30', 'https://www.youtube.com/watch?v=PhTzPJtQ6hY&t=42s',
                 'https://music.youtube.com/watch?v=PhTzPJtQ6hY&feature=share',
                 'https://m.youtube.com/watch?feature=x&v=PhTzPJtQ6hY']
        self.assertEqual({'youtube:PhTzPJtQ6hY'}, {same_song.vid_of(u) for u in links})
        # 不认识的网站:用 yt-dlp 读到的 extractor:id
        self.assertEqual('soundcloud:123', same_song.vid_of('https://example.com/x',
                                                            {'extractor_key': 'Soundcloud', 'id': '123'}))
        self.assertIsNone(same_song.vid_of('https://example.com/x'))
        # B 站:av 号和 BV 号是同一个视频;第 1 P 就是没写 P
        self.assertEqual(same_song.vid_of('https://www.bilibili.com/video/av114970637504730'),
                         same_song.vid_of('https://www.bilibili.com/video/BV1Lxt3zVEnB?p=1'))
        self.assertEqual('bilibili:BV1Lxt3zVEnB:p2', same_song.vid_of('https://www.bilibili.com/video/BV1Lxt3zVEnB?p=2'))
        # 同一个视频不看认歌
        a = f('x', '', '', 0, level=None, url=links[0])
        b = f('y', '', '', 0, level=None, url=links[2])
        self.assertEqual('vid', same_song.same(a, b))

    def test_duplicates_lists_pairs_in_order(self):
        rows = [dict(type='url', title=a['title'], track=a['track'], artist=a['artist'], duration=a['duration'],
                     url=a['url'], id=a['id'], recog=a['recog']) for a, _, _ in PAIRS[:2]]
        rows += [dict(type='url', title=b['title'], track=b['track'], artist=b['artist'], duration=b['duration'],
                      url=b['url'], id=b['id'], recog=b['recog']) for _, b, _ in PAIRS[:2]]
        found = [(a['title'], b['title'], basis) for a, b, basis in same_song.duplicates(rows)]
        self.assertEqual(sorted([(PAIRS[0][0]['title'], PAIRS[0][1]['title'], 'name'),
                                 (PAIRS[1][0]['title'], PAIRS[1][1]['title'], 'name')]), sorted(found))


# ---- 去重 ------------------------------------------------------------------------

class Session:
    """播放循环里 same_song 用到的那几个属性。"""

    def __init__(self, guild_id, playlist):
        self.guild_id = guild_id
        self.playlist = playlist
        playlist.session = self
        self._playing_id = None
        self.wait_for_ready = False
        self.playhead = 0


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        names = ('db', 'music_db', 'store', 'play_history', 'cache', 'tmp_folder', 'settings_db_path', 'config',
                 'hub', 'bot', 'playlist')
        self._saved = {n: getattr(var, n, None) for n in names}
        var.settings_db_path = os.path.join(self.tmp.name, 's.db')
        var.db = SettingsDatabase(var.settings_db_path)
        var.music_db = MusicDatabase(os.path.join(self.tmp.name, 'm.db'))
        DatabaseMigration(var.db, var.music_db).migrate()
        var.store = GuildStore(var.settings_db_path)
        var.play_history = PlayHistoryDatabase(var.music_db.db_path)
        var.cache = MusicCache(var.music_db)
        var.tmp_folder = os.path.join(self.tmp.name, 'cache') + os.sep
        os.makedirs(var.tmp_folder)
        var.config = var.hub = var.bot = var.playlist = None
        self.queues = []
        patcher = mock.patch.object(var, 'all_playlists', lambda: list(self.queues))
        patcher.start()
        self.addCleanup(patcher.stop)

    def tearDown(self):
        for n, v in self._saved.items():
            setattr(var, n, v)
        same_song._forget_cache()
        self.tmp.cleanup()

    # 一首歌:music 行、缓存文件、封面、歌词都有
    def song(self, url, title, track='', artist='', duration=200, recog=SURE, owners=(), added=None):
        item = URLItem(url)
        item.title, item.keywords, item.duration = title, title, duration
        item.track, item.artist, item.recog = track, artist, recog
        item.ready, item.artwork_done = 'yes', True
        var.music_db.insert_music(item.to_dict())
        for guild, who in owners:
            library_scope.note(item.id, guild, who, added if added is not None else time.time() - 1000)
        for path in (item.path, item.path + '.jpg', artwork.path_for(item.id), lyrics.path_for(item.id)):
            os.makedirs(os.path.dirname(path), exist_ok=True)
            with open(path, 'w') as fh:
                fh.write('x')
        return item.id

    def queue(self, guild_id, ids, current=0, cls=RepeatPlaylist, user=ALICE, group=None):
        playlist = cls()
        wrappers = []
        for item_id in ids:
            item = var.cache.get_item_by_id(item_id)
            wrapper = CachedItemWrapper(var.cache, item_id, item.type, user)
            wrapper.group = group
            wrappers.append(wrapper)
        list.extend(playlist, wrappers)
        playlist.current_index = current
        session = Session(guild_id, playlist)
        self.queues.append(playlist)
        return session

    @staticmethod
    def requested(session, item_id, user=BOB):
        """有人在这个服务器点了这首,校验时记下来历(和 CachedItemWrapper.validate 一样)。"""
        wrapper = next(w for w in session.playlist if w.id == item_id)
        library_scope.note(item_id, session.guild_id, user, wrapper.asked_at)
        return wrapper

    @staticmethod
    def play(session, wrapper):
        session._playing_id = wrapper.id
        var.play_history.record(wrapper.id, 'x', 'url', str(wrapper.user), 200, guild_id=session.guild_id)

    @staticmethod
    def history():
        conn = sqlite3.connect(var.music_db.db_path)
        try:
            return conn.execute("SELECT item_id, via_id, skipped, guild_id FROM play_history ORDER BY id").fetchall()
        finally:
            conn.close()

    @staticmethod
    def files_of(item_id):
        return [p for p in (os.path.join(var.tmp_folder, item_id), os.path.join(var.tmp_folder, item_id + '.jpg'),
                            artwork.path_for(item_id), lyrics.path_for(item_id)) if os.path.exists(p)]

    @staticmethod
    def listed(guild_id):
        return {d['id'] for d in var.music_db.query_music(library_scope.restrict(Condition(), guild_id))}

    def original_and_duplicate(self, **duplicate):
        o = self.song('https://www.youtube.com/watch?v=PhTzPJtQ6hY', '海芋恋 萧敬腾 (歌词版)', '海芋恋', '萧敬腾', 240,
                      owners=[(G, ALICE)])
        d = self.song('https://www.bilibili.com/video/av115942575112231', '萧敬腾《海芋恋》百万豪装录音棚大声听',
                      '海芋恋', '萧敬腾', 240, **duplicate)
        return o, d


class NotStartedTest(Base):
    def test_switched_in_place_and_cleaned_up(self):
        o, d = self.original_and_duplicate()
        other = self.song('https://youtu.be/aaaaaaaaaaa', 'other', recog=None)
        group = {'key': 'k', 'name': 'list', 'kind': 'playlist', 'ref': None}
        session = self.queue(G, [other, d, other], current=0, group=group)
        session._playing_id = other
        before = session.playlist[1]
        self.requested(session, d)

        same_song.on_recognised(var.cache.get_item_by_id(d))

        after = session.playlist[1]
        self.assertEqual([other, o, other], [w.id for w in session.playlist])
        self.assertEqual((before.uid, before.user, before.user.discord_id, before.group, before.asked_at),
                         (after.uid, after.user, after.user.discord_id, after.group, after.asked_at))
        self.assertEqual(o, same_song.merged_into(G, d))
        self.assertFalse(var.music_db.has_origin(d, G))
        # 没人要了:文件、封面、歌词和曲库记录都悄悄删掉
        self.assertIsNone(var.music_db.query_music_by_id(d))
        self.assertEqual([], self.files_of(d))
        self.assertNotIn(d, var.cache)
        self.assertEqual(4, len(self.files_of(o)))
        # O 留着最早点它的人
        self.assertEqual(('Alice', '42'), var.music_db.first_requesters([o], G)[o][:2])

    def test_download_of_the_duplicate_is_cancelled(self):
        o, d = self.original_and_duplicate()
        session = self.queue(G, [d], current=0)
        session.wait_for_ready = True  # 正在等它下载,还没出声
        item = var.cache.get_item_by_id(d)
        item.downloading = True
        with mock.patch.object(same_song, 'cleanup'):
            same_song.on_recognised(item)
        self.assertEqual([o], [w.id for w in session.playlist])
        self.assertTrue(item._download_abort)

    def test_download_kept_when_another_server_needs_it(self):
        o, d = self.original_and_duplicate()
        library_scope.set_scope(H, 'guild')  # O 不在 H 的曲库里:H 照常要 D
        self.queue(G, [d], current=0)
        self.queue(H, [d], current=0)
        item = var.cache.get_item_by_id(d)
        item.downloading = True
        same_song.on_recognised(item)
        self.assertFalse(getattr(item, '_download_abort', None))
        self.assertIsNotNone(var.music_db.query_music_by_id(d))


class DownloadingTest(Base):
    """2026-12-18 staging:D 正在下载时被并了。下载停下来记了一行 ERROR、条目成了 failed,
    D 的 music 行、封面和缓存对象要等以后某次开播才清掉。"""

    class MergingYDL:
        """yt-dlp 替身:下到一半时 Artwork 线程认出了 D(并掉它),接着进度钩子照常被调用。"""
        merge = None

        def __init__(self, opts):
            self.opts = opts
            self.cookiejar = mock.MagicMock()

        def __enter__(self):
            return self

        def __exit__(self, *a):
            return False

        def extract_info(self, url, download=True):
            with open(self.opts['outtmpl'], 'wb') as fh:
                fh.write(b'half')
            DownloadingTest.MergingYDL.merge()
            for hook in self.opts['progress_hooks']:
                hook({'status': 'downloading', 'downloaded_bytes': 4, 'total_bytes': 8})
            return {'id': 'x'}

    def setUp(self):
        super().setUp()
        import configparser
        import util
        var.config = configparser.ConfigParser(interpolation=None, allow_no_value=True)
        var.config.read(util.solve_filepath('configuration.default.ini'), encoding='utf-8')
        var.config.set('bot', 'tmp_folder_max_size', '-1')
        var.config.set('bot', 'download_attempts', '2')

    class CompletingYDL:
        """yt-dlp 替身:一口气下完整首,不调进度钩子(小文件就是这样,钩子来不及叫停)。"""
        calls = 0

        def __init__(self, opts):
            self.opts = opts
            self.cookiejar = mock.MagicMock()

        def __enter__(self):
            return self

        def __exit__(self, *a):
            return False

        def extract_info(self, url, download=True):
            DownloadingTest.CompletingYDL.calls += 1
            with open(self.opts['outtmpl'], 'wb') as fh:
                fh.write(b'whole song')
            return {'id': 'x'}

    def downloading_duplicate(self):
        """D 排在 G 的队列里等下载,下载线程已经登记(async_download 里的 downloads.begin)。"""
        from bot import downloads
        from bot.player import PlayerMixin
        o = self.song('https://www.youtube.com/watch?v=PhTzPJtQ6hY', '海芋恋 萧敬腾 (歌词版)', '海芋恋', '萧敬腾', 240,
                      owners=[(G, ALICE)])
        d = self.song('https://www.youtube.com/watch?v=dUpLiCaTe01', '萧敬腾《海芋恋》百万豪装录音棚大声听',
                      '海芋恋', '萧敬腾', 240)
        item = var.cache.get_item_by_id(d)
        os.remove(item.path)
        item.ready = 'validated'
        var.music_db.insert_music(item.to_dict())
        session = self.queue(G, [d], current=0)
        session.wait_for_ready = True
        wrapper = self.requested(session, d)
        player = types.SimpleNamespace(guild_id=G, playlist=session.playlist, log=item.log,
                                       _sponsorblock_prefetch=lambda w: None, _mark_failed=PlayerMixin._mark_failed,
                                       drop_from_queue=lambda item_id: None)
        downloads.begin(d)
        self.CompletingYDL.calls = 0
        return o, d, item, session, wrapper, player

    def assert_cleaned(self, o, d, item, session, logs):
        from bot import downloads
        self.assertEqual([], [r.getMessage() for r in logs.records if r.levelno >= 40])
        self.assertNotEqual('failed', item.ready)
        self.assertEqual([o], [w.id for w in session.playlist])
        self.assertFalse(downloads.is_active(d))
        self.assertIsNone(var.music_db.query_music_by_id(d))
        self.assertEqual([], self.files_of(d))
        self.assertNotIn(d, var.cache)
        self.assertTrue(os.path.exists(os.path.join(var.tmp_folder, o)))

    def test_merge_before_the_download_marks_itself_stops_it_before_any_byte(self):
        # 2026-12-18 staging:下载线程起来了(校验中 / 排队),还没标 downloading 时并掉了 D。
        # merge() 叫停不了也清不掉,下载照常下完,D 的曲库记录、缓存和封面一直留着
        import media.url
        from bot.player import PlayerMixin
        o, d, item, session, wrapper, player = self.downloading_duplicate()
        same_song.on_recognised(item)                       # 并发生在 _download 之前
        self.assertIsNotNone(var.music_db.query_music_by_id(d))   # 下载线程登记着,这时还清不掉
        with mock.patch.object(media.url.youtube_dl, 'YoutubeDL', self.CompletingYDL), \
                mock.patch.object(artwork, 'ensure'), mock.patch.object(media.url.time, 'sleep'), \
                self.assertLogs('bot', level='INFO') as logs:
            self.assertFalse(PlayerMixin._download(player, wrapper))
        self.assertEqual(0, self.CompletingYDL.calls)       # 一个字节都没下
        self.assert_cleaned(o, d, item, session, logs)

    def test_merge_right_after_the_download_finished_cleans_up_at_once(self):
        # 下完了(downloading 已经是 False),线程还没走到 downloads.end():merge() 清不掉,
        # 线程结束时清
        import media.url
        from bot.player import PlayerMixin
        o, d, item, session, wrapper, player = self.downloading_duplicate()

        def ensure(target, info=None):
            if target is item and item.ready == 'yes':     # _download 的最后一步:音频已经就绪
                same_song.on_recognised(item)
        with mock.patch.object(media.url.youtube_dl, 'YoutubeDL', self.CompletingYDL), \
                mock.patch.object(artwork, 'ensure', ensure), mock.patch.object(media.url.time, 'sleep'), \
                self.assertLogs('bot', level='INFO') as logs:
            self.assertTrue(PlayerMixin._download(player, wrapper))
        self.assertEqual(1, self.CompletingYDL.calls)
        self.assertEqual(o, same_song.merged_into(G, d))
        self.assert_cleaned(o, d, item, session, logs)

    def test_finished_download_of_an_unmerged_song_is_kept(self):
        import media.url
        from bot.player import PlayerMixin
        o, d, item, session, wrapper, player = self.downloading_duplicate()
        with mock.patch.object(media.url.youtube_dl, 'YoutubeDL', self.CompletingYDL), \
                mock.patch.object(artwork, 'ensure'), mock.patch.object(media.url.time, 'sleep'):
            self.assertTrue(PlayerMixin._download(player, wrapper))
        self.assertEqual('yes', item.ready)
        self.assertIsNotNone(var.music_db.query_music_by_id(d))
        self.assertTrue(os.path.exists(os.path.join(var.tmp_folder, d)))

    def test_merge_during_download_stops_quietly_and_cleans_up(self):
        import media.url
        from bot import downloads, notices
        from bot.player import PlayerMixin
        o = self.song('https://www.youtube.com/watch?v=PhTzPJtQ6hY', '海芋恋 萧敬腾 (歌词版)', '海芋恋', '萧敬腾', 240,
                      owners=[(G, ALICE)])
        d = self.song('https://www.youtube.com/watch?v=dUpLiCaTe01', '萧敬腾《海芋恋》百万豪装录音棚大声听',
                      '海芋恋', '萧敬腾', 240)
        item = var.cache.get_item_by_id(d)
        os.remove(item.path)  # 还没下载
        item.ready = 'validated'
        var.music_db.insert_music(item.to_dict())
        session = self.queue(G, [d], current=0)
        session.wait_for_ready = True
        wrapper = self.requested(session, d)
        self.MergingYDL.merge = lambda: same_song.on_recognised(item)
        player = types.SimpleNamespace(guild_id=G, playlist=session.playlist, log=item.log,
                                       _sponsorblock_prefetch=lambda w: None, _mark_failed=PlayerMixin._mark_failed,
                                       drop_from_queue=lambda item_id: None)
        downloads.begin(d)  # async_download 登记的
        with mock.patch.object(media.url.youtube_dl, 'YoutubeDL', self.MergingYDL), \
                mock.patch.object(artwork, 'ensure'), mock.patch.object(media.url.time, 'sleep'), \
                mock.patch.object(notices, 'report') as report, \
                self.assertLogs('bot', level='INFO') as logs:
            self.assertFalse(PlayerMixin._download(player, wrapper))
        self.assertEqual([], [r.getMessage() for r in logs.records if r.levelno >= 40])
        report.assert_not_called()
        self.assertNotEqual('failed', item.ready)
        self.assertEqual([o], [w.id for w in session.playlist])
        # 停下来的下载一结束就清掉,不等下一次开播
        self.assertFalse(downloads.is_active(d))
        self.assertIsNone(var.music_db.query_music_by_id(d))
        self.assertEqual([], self.files_of(d))
        self.assertNotIn(d, var.cache)


class LateWriterTest(Base):
    """2026-12-18 staging:清理删 D 的同一秒,Lyrics 线程把 D 的歌词写了进去,留下一个没有主人的文件。"""

    def cleaned(self):
        o, d = self.original_and_duplicate()
        session = self.queue(G, [d], current=-1)
        self.requested(session, d)
        item = var.cache.get_item_by_id(d)
        same_song.on_recognised(item)
        self.assertIsNone(var.music_db.query_music_by_id(d))
        return d, item

    def test_writers_after_the_cleanup_write_nothing(self):
        d, item = self.cleaned()
        lyrics.save(d, {'status': 'none', 'lines': []})
        artwork.save(d, Image.new('RGB', (10, 10)))
        from media import song_name
        with mock.patch.object(artwork, '_video_thumbnail_urls', return_value=['https://i.example/x.jpg']), \
                mock.patch.object(artwork, '_fetch_image', return_value=Image.new('RGB', (10, 10))):
            song_name._fetch_video_cover(item)
        self.assertEqual([], self.files_of(d))
        self.assertIsNone(song_name.video_cover(d))
        self.assertEqual([], [n for n in os.listdir(artwork.folder()) if n.startswith(d)])
        self.assertEqual([], [n for n in os.listdir(lyrics.folder()) if n.startswith(d)])

    def test_a_writer_already_writing_finishes_before_the_cleanup(self):
        import threading
        o, d = self.original_and_duplicate()
        os.remove(lyrics.path_for(d))
        session = self.queue(G, [d], current=-1)
        self.requested(session, d)
        replacing, go = threading.Event(), threading.Event()
        real_replace = os.replace

        def slow_replace(src, dst):
            if dst.endswith('.json'):
                replacing.set()
                go.wait(5)
            real_replace(src, dst)

        with mock.patch.object(lyrics.os, 'replace', slow_replace):
            writer = threading.Thread(target=lyrics.save, args=(d, {'status': 'none', 'lines': []}))
            writer.start()
            self.assertTrue(replacing.wait(5))  # the Lyrics thread is about to put the file in place
            merger = threading.Thread(target=same_song.on_recognised, args=(var.cache.get_item_by_id(d),))
            merger.start()
            merger.join(0.3)
            go.set()
            writer.join(5)
            merger.join(5)
        self.assertEqual(o, same_song.merged_into(G, d))
        self.assertIsNone(var.music_db.query_music_by_id(d))
        self.assertEqual([], self.files_of(d))

    def test_a_new_request_of_the_link_may_write_again(self):
        d, item = self.cleaned()
        again = URLItem(item.url)  # another server asks for the same video later: a new life of the id
        lyrics.save(again.id, {'status': 'none', 'lines': []})
        self.assertTrue(os.path.exists(lyrics.path_for(d)))


class EndedTest(Base):
    """D 是队列里最后一首:放完之后没有下一次开播,以前要等下一次开播才清掉。"""

    def merged_while_last(self):
        o, d = self.original_and_duplicate()
        session = self.queue(G, [d], current=0, cls=OneshotPlaylist)
        self.play(session, self.requested(session, d))
        same_song.on_recognised(var.cache.get_item_by_id(d))
        self.assertIsNotNone(var.music_db.query_music_by_id(d))  # 还在放
        return d, session

    def test_cleaned_up_when_the_queue_runs_out(self):
        from bot.player import PlayerMixin
        d, session = self.merged_while_last()
        player = types.SimpleNamespace(playlist=session.playlist, song_start_at=0, playhead=0)
        self.assertIs(False, PlayerMixin._advance(player))
        self.assertIsNone(var.music_db.query_music_by_id(d))
        self.assertEqual([], self.files_of(d))

    def test_cleaned_up_when_the_queue_is_cleared(self):
        from bot.player import PlayerMixin
        d, session = self.merged_while_last()
        player = types.SimpleNamespace(playlist=session.playlist, interrupt=lambda: None, log=mock.Mock())
        PlayerMixin.clear(player)
        self.assertIsNone(var.music_db.query_music_by_id(d))

    def test_cleaned_up_when_the_bot_stops(self):
        from bot.player import PlayerMixin
        d, session = self.merged_while_last()
        session.playlist.next()  # 放完了,队列空了;接着有人按了停止
        player = types.SimpleNamespace(playlist=session.playlist, interrupt=lambda: None, log=mock.Mock())
        PlayerMixin.stop(player)
        self.assertIsNone(var.music_db.query_music_by_id(d))


class PlayingTest(Base):
    @staticmethod
    def web_queue(session):
        """网页队列里的每一条(web_api._item_summary),在这个服务器的请求里。"""
        import web_api
        from flask import Flask
        var.bot = session
        with Flask(__name__).test_request_context('/'), \
                mock.patch('web_api.requester_avatar', return_value=None), \
                mock.patch('web_api.requester_display_name', side_effect=str):
            return [web_api._item_summary(w, i) for i, w in enumerate(session.playlist)]

    def test_plays_to_the_end_and_counts_on_the_original(self):
        o, d = self.original_and_duplicate()
        nxt = self.song('https://youtu.be/bbbbbbbbbbb', 'next', recog=None)
        session = self.queue(G, [d, nxt], current=0, cls=OneshotPlaylist)
        wrapper = self.requested(session, d)
        self.play(session, wrapper)

        same_song.on_recognised(var.cache.get_item_by_id(d))

        self.assertEqual([d, nxt], [w.id for w in session.playlist])  # 接着放
        self.assertEqual([(o, d, 0, G)], self.history())
        self.assertEqual({'id': o, 'name': '海芋恋'}, same_song.same_as(G, d))
        self.assertEqual([{'id': o, 'name': '海芋恋'}, None], [e['same_as'] for e in self.web_queue(session)])
        self.assertIsNotNone(var.music_db.query_music_by_id(d))  # 还在放
        self.assertNotIn(d, self.listed(G))
        # 跳过标在挪过去的那一条上
        var.play_history.mark_skipped(d, G)
        self.assertEqual([(o, d, 1, G)], self.history())
        # 播放循环换到下一首:D 没人要了
        session.playlist.next()
        nxt_wrapper = session.playlist[0]
        self.play(session, nxt_wrapper)
        same_song.on_launch(session, nxt_wrapper)
        self.assertIsNone(var.music_db.query_music_by_id(d))
        self.assertEqual([], self.files_of(d))
        # 统计里算 O 的
        self.assertEqual(1, var.play_history.usage()[o][0])

    def test_played_again_in_repeat_mode_still_counts_on_the_original(self):
        o, d = self.original_and_duplicate()
        session = self.queue(G, [d], current=0)
        wrapper = self.requested(session, d)
        self.play(session, wrapper)
        same_song.on_recognised(var.cache.get_item_by_id(d))
        self.play(session, wrapper)  # 单首循环又从头放了一遍
        library_scope.note(d, G, BOB, time.time())  # 开播时会记来历:并过的不再记
        same_song.on_launch(session, wrapper)
        self.assertEqual([(o, d, 0, G), (o, d, 0, G)], self.history())
        self.assertFalse(var.music_db.has_origin(d, G))

    def test_later_queue_entries_switch_when_the_next_song_starts(self):
        o, d = self.original_and_duplicate()
        nxt = self.song('https://youtu.be/bbbbbbbbbbb', 'next', recog=None)
        session = self.queue(G, [d, nxt], current=0)
        self.play(session, self.requested(session, d))
        same_song.on_recognised(var.cache.get_item_by_id(d))
        self.assertEqual([d, nxt], [w.id for w in session.playlist])
        session.playlist.current_index = 1
        self.play(session, session.playlist[1])
        same_song.on_launch(session, session.playlist[1])
        self.assertEqual([o, nxt], [w.id for w in session.playlist])


class ServersTest(Base):
    def test_other_servers_own_song_is_untouched(self):
        o, d = self.original_and_duplicate(owners=[(H, BOB)])
        session = self.queue(G, [d], current=-1)
        self.requested(session, d, ALICE)
        same_song.on_recognised(var.cache.get_item_by_id(d))
        self.assertEqual(o, same_song.merged_into(G, d))
        self.assertIsNone(same_song.merged_into(H, d))
        self.assertTrue(var.music_db.has_origin(d, H))
        self.assertIsNotNone(var.music_db.query_music_by_id(d))
        self.assertEqual(4, len(self.files_of(d)))
        self.assertIn(d, self.listed(H))
        self.assertNotIn(d, self.listed(G))  # 共用整个曲库的 G 也看不到
        self.assertFalse(library_scope.in_scope(d, G))
        library_scope.set_scope(H, 'guild')
        self.assertIn(d, self.listed(H))
        # 网页曲库页也一样
        self.assertEqual({o}, self.web_library(G))
        self.assertEqual({d}, self.web_library(H))

    @staticmethod
    def web_library(guild_id):
        import web_library
        from flask import Flask
        app = Flask(__name__)
        app.register_blueprint(web_library.create_blueprint(lambda fn: fn))
        with mock.patch('web_context.guild_id', return_value=guild_id), \
                mock.patch('web_library.requester_avatar', return_value=None), \
                mock.patch('web_library.requester_display_name', side_effect=str):
            rv = app.test_client().post('/api/library/query', json={'type': 'url'})
        return {i['id'] for i in rv.get_json()['items']}

    def test_existing_duplicates_are_not_merged(self):
        # D 早就在 G 的曲库里(以前点过):只是这次又排进了队列
        o, d = self.original_and_duplicate(owners=[(G, BOB)], added=time.time() - 500)
        self.queue(G, [d], current=-1)
        same_song.on_recognised(var.cache.get_item_by_id(d))
        self.assertIsNone(same_song.merged_into(G, d))

    def test_original_must_be_in_the_library_this_server_sees(self):
        o, d = self.original_and_duplicate()
        library_scope.set_scope(H, 'guild')  # H 只看自己的,O 不是 H 的
        session = self.queue(H, [d], current=-1)
        self.requested(session, d)
        same_song.on_recognised(var.cache.get_item_by_id(d))
        self.assertIsNone(same_song.merged_into(H, d))

    def test_original_without_origin_gets_the_requester(self):
        # G 看整个曲库:O 是别的服务器加的,这里没有来历
        o = self.song('https://www.youtube.com/watch?v=PhTzPJtQ6hY', '海芋恋 萧敬腾 (歌词版)', '海芋恋', '萧敬腾', 240,
                      owners=[(H, ALICE)])
        d = self.song('https://www.bilibili.com/video/av115942575112231', '萧敬腾《海芋恋》百万豪装录音棚大声听',
                      '海芋恋', '萧敬腾', 240)
        session = self.queue(G, [d], current=-1)
        self.requested(session, d, BOB)
        same_song.on_recognised(var.cache.get_item_by_id(d))
        self.assertEqual(('Bob', '77'), var.music_db.first_requesters([o], G)[o][:2])
        self.assertEqual(('Alice', '42'), var.music_db.first_requesters([o], H)[o][:2])

    def test_likely_never_merges(self):
        o, d = self.original_and_duplicate(recog={'by': 'netease', 'level': 'likely', 'ref': None})
        session = self.queue(G, [d], current=-1)
        self.requested(session, d)
        same_song.on_recognised(var.cache.get_item_by_id(d))
        self.assertIsNone(same_song.merged_into(G, d))

    def test_old_rows_without_recog_never_merge(self):
        o, d = self.original_and_duplicate(recog=None)
        session = self.queue(G, [d], current=-1)
        self.requested(session, d)
        same_song.on_recognised(var.cache.get_item_by_id(d))
        self.assertIsNone(same_song.merged_into(G, d))

    def test_fixed_song_never_merges(self):
        o, d = self.original_and_duplicate()
        for fixed in (o, d):
            fake = types.ModuleType('media.song_name')
            fake.has_fix = lambda guild_id, item_id, fixed=fixed: guild_id == G and item_id == fixed
            session = self.queue(G, [d], current=-1)
            self.requested(session, d)
            with mock.patch.dict(sys.modules, {'media.song_name': fake}):
                same_song.on_recognised(var.cache.get_item_by_id(d))
            self.assertIsNone(same_song.merged_into(G, d))
            self.queues.clear()


class RequestTest(Base):
    def test_later_requests_switch_before_any_download(self):
        o, d = self.original_and_duplicate()
        session = self.queue(G, [d], current=-1)
        self.requested(session, d)
        same_song.on_recognised(var.cache.get_item_by_id(d))
        self.assertIsNone(var.music_db.query_music_by_id(d))
        # 又有人点了同一个链接:新建的条目还没校验
        item = var.cache.get_item(type='url', url='https://www.bilibili.com/video/av115942575112231')
        self.assertEqual(d, item.id)
        later = CachedItemWrapper(var.cache, item.id, 'url', BOB)
        list.append(session.playlist, later)
        got = same_song.on_request(session.playlist, later)
        self.assertEqual(o, got.id)
        self.assertEqual((later.uid, 'Bob'), (got.uid, str(got.user)))
        self.assertEqual([o, o], [w.id for w in session.playlist])
        # 别的服务器照常
        other = self.queue(H, [], current=-1)
        mine = CachedItemWrapper(var.cache, later.id, 'url', BOB)
        list.append(other.playlist, mine)
        self.assertIs(mine, same_song.on_request(other.playlist, mine))

    def test_where_it_was_requested_follows_the_switch(self):
        """换成曲库里那首之后,面板点的还是面板点的,命令点的还是命令点的。"""
        o, d = self.original_and_duplicate()
        session = self.queue(G, [d], current=-1, user=Requester('Bob', 77, from_panel=True))
        slash = CachedItemWrapper(var.cache, d, 'url', BOB)
        list.append(session.playlist, slash)
        self.requested(session, d)
        same_song.on_recognised(var.cache.get_item_by_id(d))
        self.assertEqual([(o, True), (o, False)], [(w.id, w.user.from_panel) for w in session.playlist])

    def test_same_video_under_another_link_switches_at_once(self):
        o = self.song('https://www.youtube.com/watch?v=PhTzPJtQ6hY', '海芋恋 萧敬腾 (歌词版)', '海芋恋', '萧敬腾', 240,
                      owners=[(G, ALICE)])
        session = self.queue(G, [], current=-1)
        for url in ('https://youtu.be/PhTzPJtQ6hY?t=30', 'https://music.youtube.com/watch?v=PhTzPJtQ6hY',
                    'https://www.youtube.com/watch?v=PhTzPJtQ6hY&t=42s'):
            item = var.cache.get_item(type='url', url=url)
            wrapper = CachedItemWrapper(var.cache, item.id, 'url', BOB)
            list.append(session.playlist, wrapper)
            got = same_song.on_request(session.playlist, wrapper)
            self.assertEqual(o, got.id, url)
            self.assertEqual(o, same_song.merged_into(G, item.id))
            self.assertIsNone(var.music_db.query_music_by_id(item.id))  # 从来没进过曲库
        self.assertEqual([o, o, o], [w.id for w in session.playlist])
        self.assertEqual(3, same_song.merged_count(G, [o])[o])
        self.assertEqual(0, same_song.merged_count(G, ['x'])['x'])


class RequestTimeTest(Base):
    """2026-12-18 staging:并掉的 D 又被点了。原链接整首重新下载、之后才并;youtu.be / &t= 的写法是新的 id,
    认完歌约 4 秒后才并。合约 2.5:点的时候就换成 O,不校验、不下载、不建 music 行。"""

    D_URL = 'https://www.youtube.com/watch?v=dUpLiCaTe01'

    def merged_and_cleaned(self):
        o = self.song('https://www.youtube.com/watch?v=PhTzPJtQ6hY', '海芋恋 萧敬腾 (歌词版)', '海芋恋', '萧敬腾', 240,
                      owners=[(G, ALICE)])
        d = self.song(self.D_URL, '萧敬腾《海芋恋》百万豪装录音棚大声听', '海芋恋', '萧敬腾', 240)
        session = self.queue(G, [d], current=-1)
        self.requested(session, d)
        same_song.on_recognised(var.cache.get_item_by_id(d))
        self.assertIsNone(var.music_db.query_music_by_id(d))
        self.queues.clear()
        return o, d

    def test_requests_of_a_merged_video_get_the_original_at_once(self):
        from media.cache import get_cached_wrapper_from_scrap
        o, d = self.merged_and_cleaned()
        session = self.queue(G, [], current=-1)
        links = [self.D_URL, 'https://youtu.be/dUpLiCaTe01', 'https://youtu.be/dUpLiCaTe01?t=30',
                 'https://www.youtube.com/watch?v=dUpLiCaTe01&t=42s']
        with mock.patch.object(type(session.playlist), 'async_validate') as validate, \
                mock.patch.object(URLItem, 'validate', side_effect=AssertionError('no validation of D')), \
                mock.patch.object(URLItem, 'prepare', side_effect=AssertionError('no download of D')):
            for url in links:
                wrapper = get_cached_wrapper_from_scrap(type='url', url=url, user=BOB)
                uid_before = wrapper.uid
                got = session.playlist.append(wrapper)
                self.assertEqual((o, uid_before, 'Bob'), (got.id, got.uid, str(got.user)), url)
                self.assertEqual('海芋恋 萧敬腾 (歌词版)', got.format_title())
                self.assertIsNone(var.music_db.query_music_by_id(uid(url)), url)
                self.assertNotIn(uid(url), var.cache, url)
            # the other ways in: next in line, and a whole list at once
            session.playlist.insert(0, get_cached_wrapper_from_scrap(type='url', url=links[1], user=BOB))
            session.playlist.extend([get_cached_wrapper_from_scrap(type='url', url=links[2], user=BOB)])
        self.assertEqual([o] * 6, [w.id for w in session.playlist])
        self.assertEqual([o] * 6, [w.id for w in session.playlist.pending_items])
        self.assertTrue(validate.called)

    def test_other_servers_still_get_the_video_they_asked_for(self):
        from media.cache import get_cached_wrapper_from_scrap
        o, d = self.merged_and_cleaned()
        session = self.queue(H, [], current=-1)
        with mock.patch.object(type(session.playlist), 'async_validate'):
            got = session.playlist.append(get_cached_wrapper_from_scrap(type='url', url=self.D_URL, user=BOB))
        self.assertEqual(d, got.id)


class SplitTest(Base):
    def merged_while_playing(self):
        o, d = self.original_and_duplicate()
        session = self.queue(G, [d], current=0, cls=OneshotPlaylist)
        self.play(session, self.requested(session, d, BOB))
        same_song.on_recognised(var.cache.get_item_by_id(d))
        session.playlist.next()  # 放完了
        same_song.sweep()
        self.assertIsNone(var.music_db.query_music_by_id(d))
        return o, d

    def test_split_restores_everything(self):
        o, d = self.merged_while_playing()
        [entry] = same_song.merged_list(G, o)
        self.assertEqual((d, '萧敬腾《海芋恋》百万豪装录音棚大声听'), (entry['id'], entry['raw_title']))

        self.assertTrue(same_song.split(G, d, '42', 'Alice'))

        record = var.music_db.query_music_by_id(d)
        self.assertEqual(('萧敬腾《海芋恋》百万豪装录音棚大声听', 'validated'), (record['title'], record['ready']))
        self.assertEqual(('Bob', '77'), var.music_db.first_requesters([d], G)[d][:2])
        self.assertEqual([(d, None, 0, G)], self.history())
        self.assertIsNone(same_song.merged_into(G, d))
        self.assertIn(d, self.listed(G))
        self.assertEqual([], same_song.merged_list(G, o))
        self.assertFalse(same_song.split(G, d, '42', 'Alice'))  # 只拆一次

    def test_split_pair_never_merges_again(self):
        o, d = self.merged_while_playing()
        same_song.split(G, d, '42', 'Alice')
        session = self.queue(G, [d], current=-1)
        same_song.on_recognised(var.cache.get_item_by_id(d))
        self.assertIsNone(same_song.merged_into(G, d))
        wrapper = CachedItemWrapper(var.cache, d, 'url', BOB)
        list.append(session.playlist, wrapper)
        self.assertIs(wrapper, same_song.on_request(session.playlist, wrapper))

    def test_split_of_something_never_merged(self):
        self.assertFalse(same_song.split(G, 'f' * 32, '42', 'Alice'))


# ---- 认歌写 recog ----------------------------------------------------------------

class RecogWrittenTest(Base):
    def item(self, title, url='https://www.youtube.com/watch?v=PhTzPJtQ6hY'):
        item = URLItem(url)
        item.title, item.duration = title, 240
        return item

    def test_catalog_match_writes_provider_and_track_id(self):
        item = self.item('萧敬腾《海芋恋》百万豪装录音棚大声听')
        artwork._apply(item, Image.new('RGB', (10, 10)), 'album',
                       {'title': '海芋恋', 'artists': ['萧敬腾'], 'album': '', 'duration': 240, 'source': 'netease',
                        'ref': 'netease:186016'})
        self.assertEqual({'by': 'netease', 'level': 'sure', 'ref': 'netease:186016'}, item.recog)
        self.assertEqual(item.recog, item.to_dict()['recog'])
        self.assertEqual('youtube:PhTzPJtQ6hY', item.to_dict()['vid'])

    def test_official_metadata_is_sure(self):
        item = self.item('anything at all')
        with mock.patch.object(artwork, '_video_step', return_value=False):
            artwork.resolve(item, {'track': 'Lemon', 'artist': 'Kenshi Yonezu', 'uploader': 'x', 'tags': ['t']},
                            providers=[lambda q: []])
        self.assertEqual(('Lemon', {'by': 'ytdlp', 'level': 'sure', 'ref': None}), (item.track, item.recog))

    def test_shazam_writes_its_track_key(self):
        item = self.item('Jan - 问 (DJ版)「如果女人总是等到夜深」【動態歌詞】')
        heard = {'title': '好可惜 (DJ京仔版)', 'artists': ['庄心妍'], 'album': '', 'duration': 0, 'image': None,
                 'source': 'shazam', 'ref': 'shazam:5933917'}
        with mock.patch.object(recognize, 'shazam', return_value=heard):
            artwork._shazam_step(item, providers=[lambda q: []])
        self.assertEqual({'by': 'shazam', 'level': 'guess', 'ref': 'shazam:5933917'}, item.recog)

    def test_shazam_response_carries_the_key(self):
        data = {'matches': [{'offset': 1.0}], 'track': {'key': '5933917', 'title': 'Lemon', 'subtitle': 'Kenshi'}}
        self.assertEqual('shazam:5933917', recognize.parse_shazam(data)['ref'])

    def test_providers_keep_their_track_ids(self):
        with mock.patch.object(artwork, '_get_json', return_value={'results': [{'trackName': 'Lemon', 'trackId': 7}]}):
            self.assertEqual('itunes:7', artwork.search_itunes('Lemon')[0]['ref'])
        with mock.patch.object(artwork, '_get_json', return_value={'data': [{'title': 'Lemon', 'id': 8}]}):
            self.assertEqual('deezer:8', artwork.search_deezer('Lemon')[0]['ref'])
        with mock.patch.object(artwork, '_get_json', return_value={'result': {'songs': [{'name': 'Lemon', 'id': 9}]}}):
            self.assertEqual('netease:9', artwork.search_netease('Lemon')[0]['ref'])

    # 2026-12-18 staging: O finished playing (one-shot took it out of the queue and the cache) before
    # its Shazam answer came back; "shazam matched" was logged but the row kept no recog, so a later
    # video of the same song never merged into it
    HEARD = {'title': '海芋恋', 'artists': ['萧敬腾'], 'album': '', 'duration': 0, 'image': None,
             'source': 'shazam', 'ref': 'shazam:186016'}

    def waiting_for_shazam(self):
        o = self.song('https://www.youtube.com/watch?v=PhTzPJtQ6hY', '海芋恋 萧敬腾 (歌词版)', '', '', 240,
                      recog=None, owners=[(G, ALICE)])
        item = var.cache.get_item_by_id(o)
        item.shazam = 'pending'
        var.music_db.insert_music(item.to_dict())
        return item

    @staticmethod
    def artwork_thread(item, stored=False):
        """What artwork._run does once resolve() is through (no network: Shazam and the catalogs are stubbed)."""
        with mock.patch.object(recognize, 'shazam', return_value=dict(RecogWrittenTest.HEARD)), \
                mock.patch.object(artwork, 'find_album', return_value=None):
            artwork.resolve(item)
        if stored:
            artwork._save_stored(item)
        else:
            artwork._persist(item)
            same_song.on_recognised(item)

    def test_recognition_after_the_song_left_the_cache_is_stored(self):
        item = self.waiting_for_shazam()
        var.cache.free(item.id)  # played to the end in one-shot mode: out of the queue and the cache
        self.artwork_thread(item)
        row = var.music_db.query_music_by_id(item.id)
        self.assertEqual(('海芋恋', '萧敬腾', 'done'), (row['track'], row['artist'], row['shazam']))
        self.assertEqual({'by': 'shazam', 'level': 'sure', 'ref': 'shazam:186016'}, row['recog'])
        # so the next video of the same song merges into it
        d = self.song('https://www.bilibili.com/video/av115942575112231', '萧敬腾《海芋恋》百万豪装录音棚大声听',
                      '海芋恋', '萧敬腾', 240)
        session = self.queue(G, [d], current=-1)
        self.requested(session, d, BOB)
        same_song.on_recognised(var.cache.get_item_by_id(d))
        self.assertEqual(item.id, same_song.merged_into(G, d))

    def test_recognition_reaches_the_object_that_replaced_it(self):
        item = self.waiting_for_shazam()
        var.cache.free(item.id)
        newer = var.cache.get_item_by_id(item.id)  # requested again meanwhile: a fresh object from the row
        self.assertIsNot(item, newer)
        self.artwork_thread(item)
        self.assertEqual(('海芋恋', 'sure'), (newer.track, newer.recog['level']))
        var.cache.save_item(newer)  # its own next save must not write the old fields back
        self.assertEqual('sure', var.music_db.query_music_by_id(item.id)['recog']['level'])

    def test_recognition_of_a_removed_row_is_not_written_back(self):
        item = self.waiting_for_shazam()
        var.cache.free(item.id)
        var.music_db.delete_music(Condition().and_equal('id', item.id))
        self.artwork_thread(item)
        self.assertIsNone(var.music_db.query_music_by_id(item.id))

    def test_stored_pass_result_is_stored_while_the_song_is_in_use(self):
        item = self.waiting_for_shazam()
        var.cache.free(item.id)
        stored = artwork.dict_to_item(var.music_db.query_music_by_id(item.id))  # what recognise_stored works on
        in_use = var.cache.get_item_by_id(item.id)  # somebody queued it meanwhile
        self.artwork_thread(stored, stored=True)
        self.assertEqual({'by': 'shazam', 'level': 'sure', 'ref': 'shazam:186016'},
                         var.music_db.query_music_by_id(item.id)['recog'])
        self.assertEqual('sure', in_use.recog['level'])

    def test_forgetting_another_version_forgets_the_rating(self):
        item = self.item('陶喆 - 天天')
        item.track, item.recog = '天天 (Live)', {'by': 'netease', 'level': 'guess', 'ref': None}
        self.assertTrue(artwork._forget_version(item))
        self.assertIsNone(item.recog)


# ---- 同一位歌手的别的写法 --------------------------------------------------------

class AliasTest(Base):
    """2026-12-18 staging:"反方向的钟 周杰伦 (歌词版)" 被 iTunes 认成 Jay Chou 唱的,标题写的是周杰伦:
    只到 likely,没有并;可歌手架早就把周杰伦和 Jay Chou 分在一组了。"""

    def setUp(self):
        super().setUp()
        conn = sqlite3.connect(var.music_db.db_path)
        with conn:
            # 和 media/artists.group_names 存的一样:key 是 artist_rules.artist_key,组是最常见的写法
            conn.executemany("INSERT INTO artist_alias (key, grp) VALUES (?, ?)",
                             [('周杰伦', '周杰伦'), ('jaychou', '周杰伦'), ('林俊杰', '林俊杰'), ('jjlin', '林俊杰')])
            conn.executemany("INSERT INTO music_artist (item_id, position, key, name) VALUES (?, 0, ?, ?)",
                             [('x1', '周杰伦', '周杰伦'), ('x2', '林俊杰', '林俊杰')])
            conn.executemany("INSERT INTO artist_lookup (key, name, found, label, checked_at) VALUES (?, ?, ?, 0, 1)",
                             [('周杰伦', '周杰伦', json.dumps([['周杰倫', 'Jay Chou']])),
                              ('林俊杰', '林俊杰', json.dumps([['林俊傑', 'JJ Lin']]))])
        conn.close()

    @staticmethod
    def rated(title, track, artist):
        item = URLItem('https://www.youtube.com/watch?v=' + hashlib.md5(title.encode()).hexdigest()[:11])
        item.title, item.duration, item.track, item.artist = title, 258, track, artist
        return same_song.recog_for(item, 'itunes', 'itunes:1', 258)['level']

    def test_the_artist_in_the_title_under_another_spelling_is_sure(self):
        self.assertEqual('sure', self.rated('反方向的钟 周杰伦 (歌词版)', '反方向的钟', 'Jay Chou'))
        self.assertEqual('sure', self.rated('Jay Chou - 晴天', '晴天', '周杰倫'))

    def test_another_artist_stays_another_artist(self):
        self.assertEqual('likely', self.rated('江南 林俊杰', '江南', 'Jay Chou'))
        names = same_song.aliases()
        self.assertTrue(same_song.artists_match('Jay Chou', '周杰伦', names))
        self.assertFalse(same_song.artists_match('Jay Chou', '林俊杰', names))
        self.assertFalse(same_song.artists_match('JJ Lin', '周杰倫', names))

    def test_spellings_merge_a_new_video(self):
        o = self.song('https://www.youtube.com/watch?v=HxRALvwsGcQ', '周杰倫 Jay Chou【反方向的鐘】Official MV',
                      '反方向的钟', '周杰伦', 258, owners=[(G, ALICE)])
        d = self.song('https://www.bilibili.com/video/BV1fx411N7bU', '反方向的钟 周杰伦 (歌词版)', '反方向的钟', 'Jay Chou',
                      258, recog={'by': 'itunes', 'level': 'sure', 'ref': 'itunes:1'})
        session = self.queue(G, [d], current=-1)
        self.requested(session, d, BOB)
        same_song.on_recognised(var.cache.get_item_by_id(d))
        self.assertEqual(o, same_song.merged_into(G, d))


# ---- 旧记录、迁移、只读列表 -------------------------------------------------------

def old_music_db(path):
    """1489b9c 时的 music 库:music(v4)、music_origin、play_history(有 guild_id、没有 via_id)。"""
    conn = sqlite3.connect(path)
    conn.execute("CREATE TABLE music (id TEXT PRIMARY KEY, type TEXT, title TEXT, keywords TEXT, metadata TEXT, "
                 "tags TEXT, path TEXT, create_at DATETIME DEFAULT CURRENT_TIMESTAMP)")
    conn.execute("INSERT INTO music (id, title) VALUES ('info', 4)")
    conn.execute("CREATE TABLE music_origin (item_id TEXT NOT NULL, guild_id TEXT NOT NULL, added_at REAL, "
                 "requester TEXT, requester_id TEXT, asked_at REAL, PRIMARY KEY (item_id, guild_id))")
    conn.execute("CREATE TABLE play_history (id INTEGER PRIMARY KEY AUTOINCREMENT, item_id TEXT NOT NULL, "
                 "title TEXT NOT NULL DEFAULT '', type TEXT NOT NULL DEFAULT '', user TEXT NOT NULL DEFAULT '', "
                 "duration REAL NOT NULL DEFAULT 0, played_at REAL NOT NULL, skipped INTEGER NOT NULL DEFAULT 0, "
                 "guild_id TEXT)")
    for url, title, meta in (
            ('https://www.youtube.com/watch?v=PhTzPJtQ6hY', '海芋恋 萧敬腾 (歌词版)',
             {'track': '海芋恋', 'artist': '萧敬腾', 'shazam': '', 'duration': 240}),
            ('https://www.bilibili.com/video/av115942575112231', '萧敬腾《海芋恋》百万豪装录音棚大声听',
             {'track': '海芋恋', 'artist': '萧敬腾', 'shazam': '', 'duration': 240}),
            ('https://www.youtube.com/watch?v=aaaaaaaaaaa', 'Jan - 问 (DJ版)【動態歌詞】',
             {'track': '好可惜 (DJ京仔版)', 'artist': '庄心妍', 'shazam': 'done', 'duration': 159}),
            ('https://www.youtube.com/watch?v=bbbbbbbbbbb', 'no song here',
             {'track': '', 'artist': '', 'shazam': 'done', 'duration': 100})):
        meta = dict(meta, url=url, ready='yes', thumbnail='', artwork='video', artwork_done=True, album='')
        conn.execute("INSERT INTO music (id, type, title, keywords, metadata, tags, path) VALUES (?, 'url', ?, ?, ?, "
                     "'', '')", (uid(url), title, title, json.dumps(meta)))
    conn.execute("INSERT INTO play_history (item_id, played_at, guild_id) VALUES (?, 1, ?)", (uid('x'), G))
    conn.commit()
    conn.close()


class MigrationTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.path = os.path.join(self.tmp.name, 'm.db')
        old_music_db(self.path)
        self._saved = (var.music_db, var.cache)
        var.cache = None

    def tearDown(self):
        var.music_db, var.cache = self._saved
        same_song._forget_cache()
        self.tmp.cleanup()

    def migrate(self):
        """和 bot 启动时一样:先迁移,再打开播放记录。"""
        var.music_db = MusicDatabase(self.path)
        DatabaseMigration(SettingsDatabase(os.path.join(self.tmp.name, 's.db')), var.music_db).migrate()
        PlayHistoryDatabase(self.path)

    def dump(self):
        conn = sqlite3.connect(self.path)
        try:
            return (conn.execute("SELECT * FROM music ORDER BY id").fetchall(),
                    conn.execute("SELECT * FROM play_history").fetchall(),
                    conn.execute("SELECT sql FROM sqlite_master ORDER BY name").fetchall())
        finally:
            conn.close()

    def test_old_database_migrates_twice_without_change(self):
        self.migrate()
        first = self.dump()
        self.migrate()
        self.assertEqual(first, self.dump())
        conn = sqlite3.connect(self.path)
        try:
            columns = {r[1] for r in conn.execute("PRAGMA table_info(play_history)")}
            self.assertIn('via_id', columns)
            self.assertEqual([], conn.execute("SELECT * FROM music_same").fetchall())
            self.assertEqual([(uid('x'), None)], conn.execute("SELECT item_id, via_id FROM play_history").fetchall())
        finally:
            conn.close()

    def test_database_of_the_first_release_gets_vid_on_merged_rows(self):
        """20e38e5 (the first de-dupe release) had music_same without vid: rows it merged are found by video too."""
        conn = sqlite3.connect(self.path)
        with conn:
            conn.execute("CREATE TABLE music_same (guild_id TEXT NOT NULL, item_id TEXT NOT NULL, same_as TEXT NOT NULL, "
                         "state TEXT NOT NULL, basis TEXT NOT NULL DEFAULT '', url TEXT NOT NULL DEFAULT '', "
                         "snapshot TEXT, requester TEXT, requester_id TEXT, asked_at REAL, decided_at REAL NOT NULL, "
                         "decided_by TEXT NOT NULL DEFAULT '', PRIMARY KEY (guild_id, item_id))")
            conn.execute("CREATE INDEX idx_music_same_original ON music_same (guild_id, same_as)")
            conn.execute("ALTER TABLE play_history ADD COLUMN via_id TEXT")
            rows = [(G, uid('https://youtu.be/dUpLiCaTe01?t=3'), 'o' * 32, 'merged', 'vid', 'https://youtu.be/dUpLiCaTe01?t=3',
                     '{"music": null}'),
                    (G, uid('https://example.com/x'), 'o' * 32, 'merged', 'name', 'https://example.com/x',
                     json.dumps({'music': {'vid': 'soundcloud:123'}})),
                    (H, uid('https://example.com/y'), 'o' * 32, 'split', 'name', 'https://example.com/y', None)]
            conn.executemany("INSERT INTO music_same (guild_id, item_id, same_as, state, basis, url, snapshot, decided_at) "
                             "VALUES (?, ?, ?, ?, ?, ?, ?, 1)", rows)
        conn.close()
        self.migrate()
        first = self.dump()
        self.migrate()
        self.assertEqual(first, self.dump())
        conn = sqlite3.connect(self.path)
        try:
            self.assertEqual([('youtube:dUpLiCaTe01',), ('soundcloud:123',), ('',)],
                             conn.execute("SELECT vid FROM music_same ORDER BY rowid").fetchall())
            self.assertIn('idx_music_same_vid', [r[0] for r in conn.execute(
                "SELECT name FROM sqlite_master WHERE type='index'")])
            self.assertEqual(3, conn.execute("SELECT COUNT(*) FROM music_same").fetchone()[0])
        finally:
            conn.close()
        self.assertEqual('o' * 32, same_song.original_for(G, uid('https://www.youtube.com/watch?v=dUpLiCaTe01'),
                                                          'youtube:dUpLiCaTe01'))

    def test_play_history_created_later_gets_via_id(self):
        os.remove(self.path)
        var.music_db = MusicDatabase(self.path)
        DatabaseMigration(SettingsDatabase(os.path.join(self.tmp.name, 's.db')), var.music_db).migrate()
        PlayHistoryDatabase(self.path)
        conn = sqlite3.connect(self.path)
        try:
            self.assertIn('via_id', {r[1] for r in conn.execute("PRAGMA table_info(play_history)")})
        finally:
            conn.close()

    def test_backfill_rates_old_rows_and_deletes_nothing(self):
        self.migrate()
        rows_before = len(self.dump()[0])
        self.assertEqual(4, same_song.backfill(var.music_db))
        rows = {r['id']: r for r in var.music_db.query_music(Condition())}
        self.assertEqual(rows_before - 1, len(rows))  # 不含 info 行
        hai = rows[uid('https://www.youtube.com/watch?v=PhTzPJtQ6hY')]
        self.assertEqual(({'by': 'stored', 'level': 'sure', 'ref': None}, 'youtube:PhTzPJtQ6hY'),
                         (hai['recog'], hai['vid']))
        self.assertEqual('guess', rows[uid('https://www.youtube.com/watch?v=aaaaaaaaaaa')]['recog']['level'])
        self.assertNotIn('recog', rows[uid('https://www.youtube.com/watch?v=bbbbbbbbbbb')])
        self.assertEqual(0, same_song.backfill(var.music_db))  # 再跑一次什么都不改
        # 旧的重复不会因此被并
        self.assertEqual([], sqlite3.connect(self.path).execute("SELECT * FROM music_same").fetchall())

    def test_lister_is_read_only(self):
        self.migrate()
        same_song.backfill(var.music_db)
        with open(self.path, 'rb') as fh:
            before = fh.read()
        os.chmod(self.path, 0o444)
        try:
            out = subprocess.run([sys.executable, os.path.join(ROOT, 'scripts', 'list_duplicate_songs.py'),
                                  '--db', self.path], capture_output=True, text=True, timeout=120, cwd=ROOT)
        finally:
            os.chmod(self.path, 0o644)
        self.assertEqual(0, out.returncode, out.stderr)
        self.assertIn('same song (name):', out.stdout)
        self.assertIn('4 songs, 1 pairs of the same song', out.stdout)
        with open(self.path, 'rb') as fh:
            self.assertEqual(before, fh.read())


if __name__ == '__main__':
    unittest.main()
