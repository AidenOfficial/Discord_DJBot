# coding=utf-8
"""曲库记着每首歌在这个服务器第一次是谁点的(music_origin 的 requester / requester_id / asked_at)。"""
import configparser
import logging
import os
import sqlite3
import sys
import types
import unittest
from unittest import mock

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

import constants  # noqa: E402
import tests.test_cache_store as cs  # noqa: E402
import tests.test_web_library as wl  # noqa: E402
import variables as var  # noqa: E402
import web_users  # noqa: E402
from bot import cache_store, discord_users, library_scope, notices, now_playing  # noqa: E402
from bot.discord_users import Requester  # noqa: E402
from bot.player import PlayerMixin  # noqa: E402
from database import Condition, DatabaseMigration, MusicDatabase, SettingsDatabase  # noqa: E402
from media.cache import MusicCache, get_cached_wrapper_by_id, get_cached_wrapper_from_scrap  # noqa: E402
from media.item import SongError  # noqa: E402
from media.playlist import BasePlaylist, get_playlist  # noqa: E402
from tests.test_library_scope import Base, row  # noqa: E402

ALICE, BOB = Requester('Alice', 42), Requester('Bob', 77)


def first(item_id, guild='g1'):
    return var.music_db.first_requesters([item_id], guild).get(item_id)


def columns(path):
    conn = sqlite3.connect(path)
    try:
        return [r[1] for r in conn.execute("PRAGMA table_info(music_origin)")]
    finally:
        conn.close()


class RecordTest(Base):
    def test_first_one_wins_by_time_of_the_request(self):
        library_scope.note('a', 'g1', BOB, 200)
        library_scope.note('a', 'g1', ALICE, 100)  # 后写进来,但点得更早
        library_scope.note('a', 'g1', BOB, 150)
        self.assertEqual(first('a'), ('Alice', '42', 100))

    def test_autoplay_never_counts_and_the_first_person_fills_it_in(self):
        library_scope.note('a', 'g1', 'AutoPlay', 100)
        self.assertIsNone(first('a'))
        self.assertTrue(var.music_db.has_origin('a', 'g1'))
        library_scope.note('a', 'g1', Requester('carol'), 300)  # 不知道是哪个 Discord 账号
        library_scope.note('a', 'g1', 'AutoPlay', 200)
        self.assertEqual(first('a'), ('carol', None, 300))

    def test_visitors_without_a_login_do_not_take_the_place_of_a_person(self):
        library_scope.note('a', 'g1', Requester('Guest'), 100)
        self.assertIsNone(first('a'))
        library_scope.note('a', 'g1', ALICE, 200)
        self.assertEqual(first('a'), ('Alice', '42', 200))

    def test_someone_really_called_like_that(self):
        for guild, name in (('g1', 'AutoPlay'), ('g2', 'Guest')):
            library_scope.note('a', guild, Requester(name, 5), 100)
            self.assertEqual(first('a', guild), (name, '5', 100))

    def test_each_guild_has_its_own(self):
        library_scope.note('a', 'g1', ALICE, 100)
        library_scope.note('a', 'g2', BOB, 50)
        self.assertEqual(first('a'), ('Alice', '42', 100))
        self.assertEqual(first('a', 'g2'), ('Bob', '77', 50))
        self.assertIsNone(first('a', 'g3'))
        self.assertIsNone(first('a', None))

    def test_deleting_a_song_starts_over(self):
        for item_id in ('a', 'b'):
            var.music_db.insert_music(row(item_id))
            library_scope.note(item_id, 'g1', ALICE, 100)
            library_scope.note(item_id, 'g2', ALICE, 100)
        var.music_db.delete_music(Condition().and_equal('id', 'a'))
        self.assertIsNone(first('a'))
        self.assertFalse(var.music_db.has_origin('a', 'g2'))
        self.assertEqual(first('b'), ('Alice', '42', 100))
        library_scope.note('a', 'g1', BOB, 500)
        self.assertEqual(first('a'), ('Bob', '77', 500))

    def test_dropping_the_library_forgets_everyone(self):
        var.music_db.insert_music(row('a'))
        library_scope.note('a', 'g1', ALICE, 100)
        var.music_db.drop_table()
        DatabaseMigration(var.db, var.music_db).migrate()
        self.assertIsNone(first('a'))


class MigrationTest(unittest.TestCase):
    def test_old_table_gets_the_columns_and_keeps_its_rows(self):
        import tempfile
        with tempfile.TemporaryDirectory() as tmp:
            settings = SettingsDatabase(os.path.join(tmp, 's.db'))
            music = MusicDatabase(os.path.join(tmp, 'm.db'))
            DatabaseMigration(settings, music).migrate()
            conn = sqlite3.connect(music.db_path)
            conn.execute("DROP TABLE music_origin")
            conn.execute("CREATE TABLE music_origin (item_id TEXT NOT NULL, guild_id TEXT NOT NULL, "
                         "added_at REAL, PRIMARY KEY (item_id, guild_id))")
            conn.execute("INSERT INTO music_origin VALUES ('a', 'g1', 10)")
            conn.commit()
            conn.close()

            for _ in range(2):  # 重启再来一遍也没事
                DatabaseMigration(settings, music).migrate()
            self.assertEqual(columns(music.db_path),
                             ['item_id', 'guild_id', 'added_at', 'requester', 'requester_id', 'asked_at'])
            self.assertTrue(music.has_origin('a', 'g1'))
            self.assertEqual(music.first_requesters(['a'], 'g1'), {})  # 以前是谁点的不猜

            # 换回旧镜像:它就是这样写的
            conn = sqlite3.connect(music.db_path)
            conn.execute("INSERT OR IGNORE INTO music_origin (item_id, guild_id, added_at) VALUES ('b', 'g1', 20)")
            conn.commit()
            conn.close()
            music.add_origin('a', 'g1', 900, 'Alice', '42')
            music.add_origin('b', 'g1', 901, 'Bob')
            self.assertEqual(music.first_requesters(['a', 'b'], 'g1'),
                             {'a': ('Alice', '42', 900), 'b': ('Bob', None, 901)})


class QueueBase(Base):
    """真的 MusicCache、wrapper 和校验。"""

    def setUp(self):
        super().setUp()
        saved = {n: getattr(var, n, None) for n in ('cache', 'playlist', 'hub')}
        self.addCleanup(lambda: [setattr(var, n, v) for n, v in saved.items()])
        var.cache, var.hub = MusicCache(var.music_db), None
        patcher = mock.patch.object(BasePlaylist, 'async_validate')  # 自己调 _validate_pending()
        patcher.start()
        self.addCleanup(patcher.stop)
        self.queue = self.new_queue()

    def new_queue(self, guild='g1', mode='repeat'):
        queue = get_playlist(mode)
        queue.session = types.SimpleNamespace(guild_id=guild, store=var.store)
        var.playlist = queue
        return queue

    @staticmethod
    def ask(user, url='http://radio.example/1'):
        return get_cached_wrapper_from_scrap(type='radio', url=url, name='Radio', user=user)


class QueueTest(QueueBase):
    """从队列进曲库。"""

    def test_validation_order_does_not_matter(self):
        a, b = self.ask(ALICE), self.ask(BOB)
        a.asked_at, b.asked_at = 100, 200
        self.queue.extend([a, b])
        with mock.patch.object(library_scope, 'note', side_effect=library_scope.note) as note:
            self.queue._validate_pending()
        self.assertEqual([c.args[2] for c in note.call_args_list], ['Bob', 'Alice'])  # 后点的先校验
        self.assertIsNotNone(var.music_db.query_music_by_id(a.id))
        self.assertEqual(first(a.id), ('Alice', '42', 100))

    def test_mode_switched_before_the_check(self):
        modes = ('one-shot', 'repeat', 'single', 'random', 'autoplay')
        for n, (old, new) in enumerate((old, new) for old in modes for new in modes):
            with self.subTest(old=old, new=new):
                queue, url = self.new_queue(mode=old), f'http://radio.example/mode{n}'
                a, b = self.ask(ALICE, url), self.ask(BOB, url)
                a.asked_at, b.asked_at = 100, 200
                queue.extend([self.ask('AutoPlay', url), a, b])
                queue.current_index = 0
                queue.switch_mode(new)
                queue.randomize()
                queue._validate_pending()
                self.assertEqual(first(a.id), ('Alice', '42', 100))

    def test_restored_queue_does_not_take_over(self):
        a = self.ask(ALICE)
        a.asked_at = 100
        self.queue.append(a)
        self.queue._validate_pending()
        self.queue.append(self.ask(BOB))
        self.queue.current_index = 1
        self.queue.save()

        var.cache = MusicCache(var.music_db)
        again = self.new_queue()
        again.load()
        self.assertEqual([w.user for w in again], ['Alice', 'Bob'])
        again._validate_pending()
        self.assertEqual(first(a.id), ('Alice', '42', 100))

    def test_song_already_in_the_library_is_noted_on_its_first_request(self):
        var.music_db.insert_music(dict(row('f', 'radio', 'F'), url='http://f', ready='yes', duration=0))
        self.assertIsNone(first('f'))
        self.queue.append(get_cached_wrapper_by_id('f', 'AutoPlay'))
        self.queue._validate_pending()
        self.assertIsNone(first('f'))
        self.queue.append(get_cached_wrapper_by_id('f', BOB))
        self.queue._validate_pending()
        self.assertEqual(first('f')[:2], ('Bob', '77'))

    def test_another_guild_asking_gets_its_own_record(self):
        a = self.ask(ALICE)
        self.queue.append(a)
        self.queue._validate_pending()
        other = self.new_queue('g2')
        other.append(self.ask(BOB))
        other._validate_pending()
        self.assertEqual((first(a.id)[0], first(a.id, 'g2')[0]), ('Alice', 'Bob'))

    def test_again_keeps_the_time(self):
        a = self.ask(ALICE)
        a.asked_at = 100
        self.assertEqual((a.again().user, a.again().asked_at), ('Alice', 100))

    def test_gone_before_it_was_checked_leaves_no_record(self):
        a = self.ask(ALICE)
        item = a.item()

        def validate():
            item.version += 1
            var.cache.pop(a.id)  # 校验到一半队列清空了
            return True

        item.validate = validate
        self.queue.append(a)
        self.queue._validate_pending()
        self.assertIsNone(var.music_db.query_music_by_id(a.id))
        self.assertIsNone(first(a.id))

    def test_deleting_from_the_library_then_asking_again(self):
        a = self.ask(ALICE)
        self.queue.append(a)
        self.queue._validate_pending()
        self.queue.remove_by_id(a.id)
        var.cache.free_and_delete(a.id)
        self.assertIsNone(first(a.id))
        self.queue.append(self.ask(BOB))
        self.queue._validate_pending()
        self.assertEqual(first(a.id)[:2], ('Bob', '77'))


class AutoplayTest(QueueBase):
    """自动播放挑的歌写第一次点它的人,但只是写给人看。a:Alice 在这里点过;b:只有别的服务器的 Bob 点过;c:没人点过。"""

    def setUp(self):
        super().setUp()
        saved = {n: getattr(var, n, None) for n in ('config', 'user_db', 'bot', 'play_history')}
        self.addCleanup(lambda: [setattr(var, n, v) for n, v in saved.items()])
        var.config = configparser.ConfigParser(interpolation=None, allow_no_value=True)
        var.config.read(os.path.join(ROOT, 'configuration.default.ini'), encoding='utf-8')
        var.user_db = web_users.UserDatabase(os.path.join(self.tmp.name, 'people.db'))
        constants.load_lang('en_US')
        patcher = mock.patch('media.radio.get_radio_title', return_value='Live')
        patcher.start()
        self.addCleanup(patcher.stop)

        for item_id in 'abc':
            var.music_db.insert_music(dict(row(item_id, 'radio'), url=f'http://radio.example/{item_id}',
                                           ready='yes', duration=0))
        discord_users.remember(42, 'Alice', 'abc123')
        library_scope.note('a', 'g1', ALICE, 100)
        library_scope.note('b', 'g2', BOB, 50)
        self.queue = self.new_queue(mode='autoplay')
        self.session = self.queue.session
        self.session.__dict__.update(
            playlist=self.queue, is_pause=False, playhead=0, said=[],
            volume_helper=types.SimpleNamespace(plain_volume_set=0.5))
        self.session.send_channel_msg = self.session.said.append
        var.bot = self.session

    def client(self):
        from flask import Flask
        import web_api
        app = Flask(__name__)
        app.register_blueprint(web_api.create_blueprint(lambda f: f))
        for target in ('web_api.artwork', 'web_api.lyrics'):
            patcher = mock.patch(target)
            patcher.start()
            self.addCleanup(patcher.stop)
        web_api.artwork.has_hd.return_value = False
        web_api.lyrics.status.return_value = 'off'
        return app.test_client()

    def shown(self, client=None):
        items = (client or self.client()).get('/api/queue').get_json()['items']
        return {i['id']: (i['requester'], i['requester_avatar'], i['first_asked_at']) for i in items}

    def entry(self, item_id):
        return next(w for w in self.queue if w.id == item_id and w.user == 'AutoPlay')

    ALICES = ('Alice', 'https://cdn.discordapp.com/avatars/42/abc123.png?size=128', 100)
    NOBODYS = ('AutoPlay', None, None)

    def test_the_first_asker_is_shown_and_only_from_this_guild(self):
        self.queue.refresh()
        self.assertEqual(self.shown(), {'a': self.ALICES, 'b': self.NOBODYS, 'c': self.NOBODYS})
        self.assertEqual({(w.user, w.user_id) for w in self.queue}, {('AutoPlay', None)})

    def test_current_song_in_the_status_and_in_discord(self):
        self.queue.extend([get_cached_wrapper_by_id(i, 'AutoPlay') for i in 'ac'])
        library_scope.find_first_askers(self.queue, 'g1')
        client = self.client()
        for item_id, shown, name, picked in (
                ('a', self.ALICES, 'Alice', 'picked by</i> Autopilot, Alice <i>asked for it first</i>'),
                ('c', self.NOBODYS, 'AutoPlay', 'picked by</i> Autopilot')):
            self.queue.point_to([w.id for w in self.queue].index(item_id))
            current = client.get('/api/status').get_json()['current']
            self.assertEqual((current['requester'], current['requester_avatar'], current['first_asked_at']), shown)
            self.assertIs(current['autoplay'], True)
            wrapper = self.queue.current_item()
            self.assertEqual(now_playing._requester(wrapper), name)
            for line in (wrapper.format_song_string(), wrapper.format_current_playing()):
                self.assertTrue(line.endswith(picked), line)
                self.assertNotIn('added by', line)  # 不能写得像是他这次点的

    NAMESAKE = Requester('AutoPlay', 5)  # 真有人叫这个名字

    def flags(self, client, key='items'):
        return [(i['id'], i['requester'], i['autoplay']) for i in client.get('/api/queue').get_json()[key]]

    def test_only_what_autoplay_put_there_is_marked(self):
        """开着自动播放的时候有人点的,和自动播放自己放上去的,接口里分得开;重启、放过之后也一样。"""
        client = self.client()
        self.queue.extend([get_cached_wrapper_by_id('a', 'AutoPlay'), get_cached_wrapper_by_id('c', 'AutoPlay')])
        library_scope.find_first_askers(self.queue, 'g1')
        list.append(self.queue, get_cached_wrapper_by_id('a', ALICE))  # 同一首、同一个人,这次是她自己点的
        list.append(self.queue, get_cached_wrapper_by_id('b', self.NAMESAKE))
        self.queue.current_index = 0
        expected = [('a', 'Alice', True), ('c', 'AutoPlay', True), ('a', 'Alice', False), ('b', 'AutoPlay', False)]
        self.assertEqual(self.queue.mode, 'autoplay')
        self.assertEqual(self.flags(client), expected)

        self.queue.save()
        var.cache = MusicCache(var.music_db)
        self.start('autoplay')
        self.queue.load()
        self.assertEqual(self.flags(client), expected)
        self.assertEqual([w.user_id for w in self.queue], [None, None, '42', '5'])

        for _ in range(3):
            self.queue.next()
        self.assertEqual(self.flags(client, 'history'), expected[:3])

    def test_chat_names_a_person_called_autoplay(self):
        line = get_cached_wrapper_by_id('b', self.NAMESAKE).format_song_string()
        self.assertTrue(line.endswith('added by</i> AutoPlay'), line)

    def test_chat_lines_differ_in_every_language(self):
        self.queue.extend([get_cached_wrapper_by_id('a', 'AutoPlay'), get_cached_wrapper_by_id('c', 'AutoPlay')])
        library_scope.find_first_askers(self.queue, 'g1')
        self.addCleanup(constants.load_lang, 'en_US')
        for lang in ('zh_CN', 'en_US', 'ja_JP'):
            with self.subTest(lang=lang):
                constants.load_lang(lang)
                known, unknown = (w.format_song_string() for w in self.queue)
                asked = get_cached_wrapper_by_id('a', ALICE).format_song_string()
                self.assertIn('Autopilot', known)
                self.assertIn('Alice', known)
                self.assertIn('Autopilot', unknown)
                self.assertNotIn('AutoPlay', known + unknown)
                self.assertNotIn('Autopilot', asked)
                self.assertIn('Alice', asked)

    def test_one_query_per_batch_and_none_per_poll(self):
        real, opened = sqlite3.connect, []

        def connect(path, *args, **kwargs):
            opened.append(path)
            return real(path, *args, **kwargs)

        client = self.client()
        with mock.patch.object(var.music_db, 'first_requesters', wraps=var.music_db.first_requesters) as asked:
            self.queue.refresh()
            self.queue._validate_pending()
            self.assertEqual(asked.call_count, 1)
            with mock.patch('sqlite3.connect', side_effect=connect):
                for _ in range(5):
                    rv = client.get('/api/status', headers={'X-DJ-Queue': 'old'})
                    self.assertEqual(len(rv.get_json()['queue']['items']), 3)
            self.assertEqual(asked.call_count, 1)
        self.assertNotIn(var.music_db.db_path, opened)

    def test_playing_it_credits_autoplay_and_leaves_the_record_alone(self):
        played = []
        var.play_history = types.SimpleNamespace(
            record=lambda item_id, title, kind, user, duration, guild_id=None: played.append((item_id, user)))
        self.queue.refresh()
        self.queue._validate_pending()
        player = object.__new__(type('Player', (PlayerMixin,), {'guild_id': 'g1'}))
        player.log, player._ffmpeg_stderr_lines, said = logging.getLogger('test'), [], []
        player.send_channel_msg, player.update_activity = said.append, lambda *a: None
        with mock.patch('bot.player.sp.Popen', side_effect=OSError('no ffmpeg in tests')):
            for item_id in 'ac':
                try:
                    player.launch_music(self.entry(item_id), 0)
                except OSError:
                    pass
        self.assertEqual(played, [('a', 'AutoPlay'), ('c', 'AutoPlay')])
        self.assertEqual(said, [])
        self.assertIn('Alice', self.entry('a').format_current_playing('g1'))  # /np 的回复
        self.assertEqual(first('a'), ('Alice', '42', 100))
        self.assertIsNone(first('c'))

    def test_a_failure_is_not_reported_to_the_first_asker(self):
        self.queue.refresh()
        notices.report(self.session, self.entry('a'), SongError(reason='network'))
        self.assertEqual(self.session.said, [])
        self.assertEqual(len(notices.recent(self.session)), 1)

    def test_restored_queue(self):
        self.queue.refresh()
        self.queue.current_index = 0
        self.queue.save()
        self.assertEqual({e['user'] for e in var.store.load_queue('g1')[1]}, {'AutoPlay'})
        var.cache = MusicCache(var.music_db)
        self.queue = self.session.playlist = self.new_queue(mode='autoplay')
        with mock.patch.object(var.music_db, 'first_requesters', wraps=var.music_db.first_requesters) as asked:
            self.queue.load()
            self.assertEqual(asked.call_count, 1)
        self.assertEqual(self.shown(), {'a': self.ALICES, 'b': self.NOBODYS, 'c': self.NOBODYS})

    def test_someone_asks_for_a_song_autoplay_has_queued(self):
        self.queue.refresh()
        self.queue._validate_pending()
        picked = self.entry('c')
        mine = get_cached_wrapper_by_id('c', BOB)
        mine.asked_at = 300
        self.queue.append(mine)
        mine.version = 99  # 资料没变:版本号往上走只能是因为认出了人
        version = self.queue.version
        self.queue._validate_pending()
        self.assertGreater(self.queue.version, version)  # 网页靠它知道要重新取队列
        self.assertEqual((picked.first_asked, picked.user), ((BOB, 300), 'AutoPlay'))
        self.assertEqual((mine.first_asked, mine.user), (None, 'Bob'))  # 他自己点的那条照常

    OTHER_MODES = ('one-shot', 'repeat', 'single', 'random')
    EVERYONE = {'a': ALICES, 'b': NOBODYS, 'c': NOBODYS}

    def start(self, mode, *wrappers):
        """换一个新队列,这个会话就用它。"""
        self.queue = self.new_queue(mode=mode)
        self.queue.session = self.session
        self.session.playlist = self.queue
        self.queue.extend(wrappers)

    def test_every_way_into_autoplay_after_a_switch(self):
        client = self.client()
        ways = {
            'nothing queued': lambda q: q.next(),
            'the last song ends': lambda q: (q.append(self.ask(BOB)), q.next(), q.next()),
            'cleared': lambda q: (q.append(self.ask(BOB)), q.next(), q.clear()),
            'cleared, then played': lambda q: (q.clear(), q.next()),
        }
        for mode in self.OTHER_MODES:
            for way, walk in ways.items():
                with self.subTest(mode=mode, way=way):
                    self.start(mode)
                    self.queue.switch_mode('autoplay')
                    walk(self.queue)
                    self.assertEqual(self.shown(client), self.EVERYONE)

    def test_songs_of_people_keep_their_names_in_autoplay(self):
        client = self.client()
        for mode in self.OTHER_MODES:
            with self.subTest(mode=mode):
                self.start(mode, get_cached_wrapper_by_id('a', BOB))
                self.queue.switch_mode('autoplay')
                self.assertEqual(self.shown(client), {'a': ('Bob', None, None)})

    def test_picked_songs_keep_the_name_after_autoplay(self):
        client = self.client()
        for mode in self.OTHER_MODES:
            with self.subTest(mode=mode):
                library_scope.note('a', 'g1', ALICE, 100)
                self.start('autoplay')
                self.queue.next()
                self.queue.switch_mode(mode)
                self.assertEqual(self.shown(client), self.EVERYONE)

                # 换了模式再重启
                self.queue.save()
                self.start(mode)
                self.queue.load()
                self.assertEqual(self.shown(client), self.EVERYONE)

                # 换了模式之后才有人点
                mine = get_cached_wrapper_by_id('c', BOB)
                mine.asked_at = 300
                self.queue.append(mine)
                self.queue._validate_pending()
                self.assertEqual(self.entry('c').first_asked, (BOB, 300))
                with sqlite3.connect(var.music_db.db_path) as conn:
                    conn.execute("DELETE FROM music_origin WHERE item_id='c'")
                conn.close()

    def test_a_visitor_is_never_shown_as_the_first_asker(self):
        for user in (Requester('Guest'), Requester('Discord')):
            with self.subTest(user=user):
                self.start('autoplay')
                self.queue.refresh()
                self.queue.append(get_cached_wrapper_by_id('c', user))
                self.queue._validate_pending()
                self.assertIsNone(self.entry('c').first_asked)
                self.queue.clear()  # 再挑一批
                self.assertEqual(self.shown(), self.EVERYONE)

    def test_repeating_keeps_it_and_people_are_never_replaced(self):
        self.queue.refresh()
        self.assertEqual(self.entry('a').again().first_asked, (ALICE, 100))
        for user in (BOB, Requester('AutoPlay', 5)):  # 真有人叫这个名字
            wrapper = get_cached_wrapper_by_id('a', user)
            self.assertFalse(library_scope.find_first_askers([wrapper], 'g1'))
            self.assertIs(wrapper.shown_user, user)


class SaveToLibraryTest(cs.Base):
    def saved(self, item_id, **kwargs):
        rel = cache_store.save_to_library(item_id, guild_id='g1', **kwargs)
        rows = var.music_db.query_music(Condition().and_equal('path', rel))
        return first(rows[0]['id'])

    def test_takes_over_the_first_requester_of_the_cached_song(self):
        a = self.make('a')
        library_scope.note(a, 'g1', ALICE, 100)
        self.assertEqual(self.saved(a, user=BOB), ('Alice', '42', 100))

    def test_otherwise_the_one_who_saved_it(self):
        a = self.make('a')
        library_scope.note(a, 'g2', ALICE, 100)  # 别的服务器的不算
        self.assertEqual(self.saved(a, user=BOB)[:2], ('Bob', '77'))

    def test_the_web_button_passes_the_name(self):
        from flask import Flask
        import web_cache
        app = Flask(__name__)
        app.register_blueprint(web_cache.create_blueprint(lambda f: f))
        a = self.make('a')
        with mock.patch('web_cache.can_manage', return_value=True), \
                mock.patch('web_context.guild_id', return_value='g1'), \
                mock.patch('web_cache.current_user_name', return_value=BOB):
            rv = app.test_client().post('/api/cache/save', json={'id': a})
        self.assertEqual(200, rv.status_code, rv.data)
        rows = var.music_db.query_music(Condition().and_equal('path', rv.get_json()['path']))
        self.assertEqual(first(rows[0]['id'])[:2], ('Bob', '77'))


class ApiTest(unittest.TestCase):
    """借用 test_web_library 的 Flask 环境;当前服务器是 g1,范围是整个曲库。"""
    query = wl.WebLibraryTestCase.query

    def setUp(self):
        wl.WebLibraryTestCase.setUp(self)
        self._user_db = getattr(var, 'user_db', None)
        var.user_db = web_users.UserDatabase(os.path.join(self.tmp.name, 'people.db'))
        patcher = mock.patch('web_context.guild_id', return_value='g1')
        patcher.start()
        self.addCleanup(patcher.stop)

    def tearDown(self):
        var.user_db = self._user_db
        wl.WebLibraryTestCase.tearDown(self)

    def item(self, name):
        item_id = wl.file_row(name)['id']
        return next(i for i in self.query(page=1)['items'] if i['id'] == item_id)

    def shown(self, name):
        return tuple(self.item(name)[k] for k in ('requester', 'requester_avatar', 'asked_at'))

    def test_name_and_real_avatar(self):
        discord_users.remember(42, 'Alice', 'abc123')
        library_scope.note(wl.file_row('rock/a.mp3')['id'], 'g1', ALICE, 100)
        library_scope.note(wl.file_row('rock/b.mp3')['id'], 'g1', Requester('carol'), 200)
        self.assertEqual(self.shown('rock/a.mp3'),
                         ('Alice', 'https://cdn.discordapp.com/avatars/42/abc123.png?size=128', 100))
        self.assertEqual(self.shown('rock/b.mp3'), ('carol', None, 200))
        self.assertEqual(self.shown('jazz/c.mp3'), (None, None, None))

    def test_linked_people_show_their_web_name(self):
        var.user_db.touch('mallory@example.com', 'mallory@example.com')
        code, _ = var.user_db.create_bind_code('mallory@example.com')
        var.user_db.consume_bind_code(code, 'discord:77', 'Bob')
        library_scope.note(wl.file_row('rock/a.mp3')['id'], 'g1', BOB, 100)
        self.assertEqual(self.shown('rock/a.mp3')[0], 'mallory')

    def test_people_of_other_guilds_stay_private(self):
        library_scope.note(wl.file_row('rock/a.mp3')['id'], 'g2', ALICE, 100)
        self.assertEqual(self.shown('rock/a.mp3'), (None, None, None))

    def test_one_query_for_the_whole_page(self):
        for i in range(50):
            name = wl.file_row(f'many/{i:02d}.mp3')
            var.music_db.insert_music(dict(name))
            library_scope.note(name['id'], 'g1', Requester(f'user{i}', 1000 + i), 100 + i)
        real, opened = sqlite3.connect, []
        with mock.patch('sqlite3.connect', side_effect=lambda *a, **k: opened.append(1) or real(*a, **k)), \
                mock.patch.object(var.music_db, 'first_requesters', wraps=var.music_db.first_requesters) as asked:
            self.query(page=1)
            full = len(opened)
            opened.clear()
            self.query(page=2)  # 只有 3 首,都没有记录
            self.assertEqual(asked.call_count, 2)
        # 第一次还要读一遍认识的账号和绑定的名字;和这一页有几首无关
        self.assertLessEqual(full - len(opened), 6)


if __name__ == '__main__':
    unittest.main()
