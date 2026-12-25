# coding=utf-8
"""曲库按服务器分开(bot.library_scope + music_origin 表)。"""
import os
import sqlite3
import sys
import tempfile
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import variables as var  # noqa: E402
from bot import library_scope  # noqa: E402
from bot.store import GuildStore  # noqa: E402
from database import Condition, DatabaseMigration, MusicDatabase, PlayHistoryDatabase, SettingsDatabase  # noqa: E402

import tests.test_web_library as wl  # noqa: E402


def row(item_id, item_type='url', title=None, tags=()):
    return {'id': item_id, 'type': item_type, 'title': title or item_id, 'path': '', 'tags': list(tags),
            'keywords': (title or item_id).lower()}


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self._saved = {n: getattr(var, n, None) for n in ('db', 'music_db', 'store')}
        var.db = SettingsDatabase(os.path.join(self.tmp.name, 's.db'))
        var.music_db = MusicDatabase(os.path.join(self.tmp.name, 'm.db'))
        DatabaseMigration(var.db, var.music_db).migrate()
        var.store = GuildStore(var.db.db_path)

    def tearDown(self):
        for n, v in self._saved.items():
            setattr(var, n, v)
        self.tmp.cleanup()


class ScopeTest(Base):
    def setUp(self):
        super().setUp()
        for item_id in ('a', 'b', 'c'):
            var.music_db.insert_music(row(item_id, tags=['fav']))
        library_scope.note('a', 'g1')
        library_scope.note('b', 'g2')
        library_scope.note('c', 'g1')
        library_scope.note('c', 'g2')

    def ids(self, condition):
        return sorted(d['id'] for d in var.music_db.query_music(condition))

    def test_default_is_the_whole_library(self):
        self.assertEqual(library_scope.scope_of('g1'), 'all')
        self.assertIsNone(library_scope.scoped_guild('g1'))
        self.assertEqual(self.ids(library_scope.restrict(Condition(), 'g1')), ['a', 'b', 'c'])

    def test_guild_scope_only_lists_its_own_items(self):
        library_scope.set_scope('g1', 'guild')
        self.assertEqual(self.ids(library_scope.restrict(Condition(), 'g1')), ['a', 'c'])
        self.assertEqual(self.ids(library_scope.restrict(Condition(), 'g2')), ['a', 'b', 'c'])  # g2 没改
        self.assertTrue(library_scope.in_scope('a', 'g1'))
        self.assertFalse(library_scope.in_scope('b', 'g1'))
        self.assertTrue(library_scope.in_scope('b', 'g2'))

    def test_or_conditions_stay_inside_the_guild(self):
        cond = Condition().or_equal('id', 'a').or_equal('id', 'b')
        cond.and_from_guild('g1')
        self.assertEqual(self.ids(cond), ['a'])

    def test_tags_keywords_and_random(self):
        var.music_db.insert_music(row('d', tags=['other']))
        self.assertEqual(sorted(var.music_db.query_all_tags('g1')), ['fav'])
        self.assertEqual(sorted(var.music_db.query_all_tags()), ['fav', 'other'])
        self.assertEqual(sorted(d['id'] for d in var.music_db.query_music_by_tags(['fav'], guild_id='g2')),
                         ['b', 'c'])
        self.assertEqual([d['id'] for d in var.music_db.query_music_by_keywords(['b'], guild_id='g1')], [])
        picked = var.music_db.query_random_music(10, Condition().and_from_guild('g2'))
        self.assertEqual(sorted(d['id'] for d in picked), ['b', 'c'])

    def test_rejects_unknown_scope(self):
        with self.assertRaises(ValueError):
            library_scope.set_scope('g1', 'everything')

    def test_log_lines_stay_single(self):
        broken = mock.Mock(get=mock.Mock(side_effect=sqlite3.OperationalError('locked')))
        with self.assertLogs('bot', level='DEBUG') as logs:
            self.assertEqual(library_scope.scope_of('g1\nINFO: forged', broken), 'all')
            with mock.patch.object(var.music_db, 'add_origin', side_effect=sqlite3.OperationalError('locked')):
                library_scope.note('a\r\nINFO: forged', 'g1\nINFO: forged')
        self.assertEqual(len(logs.records), 2)
        self.assertFalse(any('\n' in r.getMessage() or '\r' in r.getMessage() for r in logs.records))

    def test_note_never_raises(self):
        with mock.patch.object(var.music_db, 'add_origin', side_effect=sqlite3.OperationalError('locked')):
            library_scope.note('a', 'g1')
        library_scope.note('', 'g1')
        library_scope.note('a', '')


class BackfillTest(unittest.TestCase):
    def test_first_migration_fills_origins_from_play_history(self):
        with tempfile.TemporaryDirectory() as tmp:
            settings = SettingsDatabase(os.path.join(tmp, 's.db'))
            music = MusicDatabase(os.path.join(tmp, 'm.db'))
            # 旧库:有 music 表和带 guild_id 的播放记录,还没有 music_origin
            DatabaseMigration(settings, music).migrate()
            conn = sqlite3.connect(music.db_path)
            conn.execute("DROP TABLE music_origin")
            conn.commit()
            conn.close()
            history = PlayHistoryDatabase(music.db_path)
            history.record('x', 'X', 'url', 'alice', played_at=100, guild_id='g1')
            history.record('x', 'X', 'url', 'bob', played_at=50, guild_id='g1')
            history.record('y', 'Y', 'url', 'bob', played_at=200, guild_id='g2')
            history.record('z', 'Z', 'url', 'bob', played_at=300)  # 加 guild_id 列之前的旧记录

            DatabaseMigration(settings, music).migrate()
            conn = sqlite3.connect(music.db_path)
            rows = sorted(conn.execute("SELECT item_id, guild_id, added_at FROM music_origin").fetchall())
            conn.close()
            self.assertEqual(rows, [('x', 'g1', 50), ('y', 'g2', 200)])

            # 之后再启动不会重复补
            music.add_origin('y', 'g1')
            DatabaseMigration(settings, music).migrate()
            self.assertTrue(music.has_origin('y', 'g1'))


class WebLibraryScopeTest(unittest.TestCase):
    """借用 test_web_library 的 Flask 环境(不继承,免得把那边的用例再跑一遍)。"""
    query = wl.WebLibraryTestCase.query

    def setUp(self):
        wl.WebLibraryTestCase.setUp(self)
        self._saved_store = (var.db, var.store)
        var.db = SettingsDatabase(os.path.join(self.tmp.name, 's.db'))
        DatabaseMigration(var.db, MusicDatabase(os.path.join(self.tmp.name, 'unused.db'))).migrate()
        var.store = GuildStore(var.db.db_path)
        patcher = mock.patch('web_context.guild_id', return_value='g1')
        patcher.start()
        self.addCleanup(patcher.stop)
        self.a = wl.file_row('rock/a.mp3')['id']
        var.music_db.add_origin(self.a, 'g1')
        var.music_db.insert_music(row('u' * 32, 'url', title='Someone else'))
        var.music_db.add_origin('u' * 32, 'g2')

    def tearDown(self):
        var.db, var.store = self._saved_store
        wl.WebLibraryTestCase.tearDown(self)

    def test_whole_library_by_default(self):
        data = self.client.get('/api/library/info').get_json()
        self.assertEqual(data['scope'], 'all')
        self.assertEqual(len(self.query(type='file')['items']), 3)

    def test_guild_scope(self):
        library_scope.set_scope('g1', 'guild')
        data = self.client.get('/api/library/info').get_json()
        self.assertEqual(data['scope'], 'guild')
        self.assertEqual(set(data['dirs']), {'.', 'rock'})
        self.assertEqual([i['id'] for i in self.query(page=1)['items']], [self.a])
        c = wl.file_row('jazz/c.mp3')['id']
        self.assertEqual(404, self.client.post('/api/library/enqueue', json={'id': c}).status_code)
        self.assertEqual(200, self.client.post('/api/library/enqueue', json={'id': self.a}).status_code)


if __name__ == '__main__':
    unittest.main()
