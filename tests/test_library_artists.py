# coding=utf-8
"""曲库的歌手列表和按歌手筛选:/api/library/artists、/api/library/query,以及可见范围。"""
import os
import sqlite3
import sys
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import test_web_library as wl  # noqa: E402
import variables as var  # noqa: E402
from bot import library_scope  # noqa: E402
from bot.store import GuildStore  # noqa: E402
from database import Condition, DatabaseMigration, MusicDatabase, SettingsDatabase  # noqa: E402
from media import artists  # noqa: E402


class ArtistApiTest(unittest.TestCase):
    """借用 test_web_library 的 Flask 环境。g1 是当前服务器。"""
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
        for item_id, guild, title, artist in (
                ('1', 'g1', 'APT.', 'ROSÉ, Bruno Mars'), ('2', 'g1', 'Grenade', 'Bruno Mars'),
                ('3', 'g1', 'bliss', ''), ('4', 'g1', '王妃', 'Jam Hsiao'), ('5', 'g2', '新不了情', '蕭敬騰'),
                ('6', 'g2', '阿飛的小蝴蝶', '蕭敬騰'), ('7', 'g2', 'Secret', 'Hidden Artist'), ('8', 'g2', 'meme', '')):
            var.music_db.insert_music({'id': item_id, 'type': 'url', 'title': title, 'path': '', 'url': 'http://x',
                                       'tags': ['fav'] if item_id in '13' else [], 'keywords': title,
                                       'artist': artist, 'duration': 1, 'ready': 'yes', 'thumbnail': None})
            var.music_db.add_origin(item_id, guild)
        var.music_db.artists.save_lookup('jamhsiao', 'Jam Hsiao', [['蕭敬騰', 'Jam Hsiao']])
        artists.Classifier(var.music_db).rebuild()

    def tearDown(self):
        var.db, var.store = self._saved_store
        wl.WebLibraryTestCase.tearDown(self)

    def artists(self, **body):
        rv = self.client.post('/api/library/artists', json=body)
        self.assertEqual(200, rv.status_code, rv.data)
        data = rv.get_json()
        return {a['name']: a['count'] for a in data['artists']}, data['uncategorised']

    def key(self, name, **body):
        data = self.client.post('/api/library/artists', json=body).get_json()
        return next(a['key'] for a in data['artists'] if a['name'] == name)

    def titles(self, **body):
        return sorted(i['title'] for i in self.query(**body)['items'])

    def test_counts(self):
        self.assertEqual(({'蕭敬騰': 3, 'Someone': 3, 'Bruno Mars': 2, 'ROSÉ': 1, 'Hidden Artist': 1}, 2),
                         self.artists())

    def test_filters_apply_to_the_counts(self):
        # Bruno Mars 在 tag=fav 的歌里只是客串,但他在曲库里有自己的歌,照样列出来
        self.assertEqual(({'Someone': 2, 'Bruno Mars': 1, 'ROSÉ': 1}, 1), self.artists(tags='fav'))
        self.assertEqual(({'Someone': 3}, 0), self.artists(type='file'))

    def test_songs_of_an_artist(self):
        data = self.query(artist=self.key('蕭敬騰'))
        self.assertEqual(3, data['total'])
        self.assertEqual({'新不了情', '阿飛的小蝴蝶', '王妃'}, {i['title'] for i in data['items']})
        self.assertEqual(['APT.', 'Grenade'], self.titles(artist=self.key('Bruno Mars')))
        self.assertEqual('ROSÉ, Bruno Mars', self.query(keywords='APT.')['items'][0]['artist'])
        self.assertEqual([], self.titles(artist='nobody'))

    def test_uncategorised_songs(self):
        self.assertEqual(['bliss', 'meme'], self.titles(uncategorised=True))

    def test_search_finds_artists_in_any_spelling(self):
        for text in ('bruno', 'BRUNO mars'):
            self.assertEqual(['APT.', 'Grenade'], self.titles(keywords=text), text)
        for text in ('萧敬腾', '蕭敬騰', 'jam hsiao'):
            self.assertEqual(3, len(self.titles(keywords=text)), text)
        self.assertEqual(['Grenade'], self.titles(keywords='gren'))
        self.assertEqual({'Bruno Mars': 2}, self.artists(keywords='mars BRUNO')[0])
        self.assertEqual({'蕭敬騰': 3}, self.artists(keywords='hsiao')[0])
        self.assertEqual({}, self.artists(keywords='APT.')[0])
        self.assertEqual({}, self.artists(keywords='!!')[0])

    def test_guild_scope_hides_other_servers(self):
        library_scope.set_scope('g1', 'guild')
        seen, uncategorised = self.artists()
        # 名字用本服务器自己的写法,数量也只数本服务器的
        self.assertEqual({'Bruno Mars': 2, 'ROSÉ': 1, 'Jam Hsiao': 1}, seen)
        self.assertEqual(1, uncategorised)
        self.assertEqual('jamhsiao', self.key('Jam Hsiao'))
        self.assertEqual(['王妃'], self.titles(artist=self.key('Jam Hsiao')))
        self.assertEqual(['王妃'], self.titles(artist='萧敬腾'))
        self.assertEqual([], self.titles(artist='hiddenartist'))
        self.assertEqual([], self.titles(keywords='hidden'))
        self.assertEqual(['bliss'], self.titles(uncategorised=True))

    def test_most_played_artists_for_autopilot(self):
        # Auto Autopilot 的口味提示:这个服务器放得最多的主要歌手,同一位的不同写法算一个
        from database import PlayHistoryDatabase
        history = PlayHistoryDatabase(var.music_db.db_path)
        for item_id, guild, times in (('2', 'g1', 3), ('1', 'g1', 1), ('4', 'g1', 2), ('6', 'g1', 2),
                                      ('7', 'g1', 5), ('5', 'g2', 9), ('3', 'g1', 4)):
            for _ in range(times):
                history.record(item_id, '', 'url', 'u', guild_id=guild)

        def top(limit=15):
            return var.music_db.top_artists('g1', limit, library_scope.restrict(Condition(), 'g1'))
        self.assertEqual(['Hidden Artist', '蕭敬騰', 'Bruno Mars', 'ROSÉ'], top())
        self.assertEqual(['Hidden Artist'], top(1))
        library_scope.set_scope('g1', 'guild')              # 看不到别的服务器的歌:那些不算
        self.assertEqual(['Bruno Mars', 'Jam Hsiao', 'ROSÉ'], top())
        self.assertEqual([], var.music_db.top_artists('', 15, Condition()))

    def test_most_played_artists_follow_this_servers_corrections(self):
        # 歌手分类跟着更正走:g1 自己填的歌手进 g1 的口味提示,别的服务器还是原来的歌手
        from database import PlayHistoryDatabase
        from media import song_name
        item_id = 'c' * 32
        var.music_db.insert_music({'id': item_id, 'type': 'url', 'title': 'Talking to the Moon', 'path': '',
                                   'url': 'http://y', 'tags': [], 'keywords': 'Talking to the Moon',
                                   'artist': 'Bruno Mars', 'duration': 1, 'ready': 'yes', 'thumbnail': None})
        artists.Classifier(var.music_db).rebuild()
        history = PlayHistoryDatabase(var.music_db.db_path)
        for guild in ('g1', 'g2'):
            for _ in range(20):
                history.record(item_id, '', 'url', 'u', guild_id=guild)
        song_name.set_manual('g1', {'id': item_id, 'type': 'url', 'title': 'Talking to the Moon'},
                             'Talking to the Moon', 'Typed Singer', 'u1', 'Ann')

        def top(guild):
            return var.music_db.top_artists(guild, 15, library_scope.restrict(Condition(), guild))
        self.assertEqual('Typed Singer', top('g1')[0])
        self.assertNotIn('Bruno Mars', top('g1'))
        self.assertEqual('Bruno Mars', top('g2')[0])
        self.assertNotIn('Typed Singer', top('g2'))

    def test_members_of_a_multi_server_bot_only_see_files(self):
        with mock.patch('web_context.hub', return_value=object()), \
                mock.patch('web_context.is_owner', return_value=False):
            self.assertEqual(({'Someone': 3}, 0), self.artists())
            self.assertEqual(({}, 0), self.artists(type='url'))
            self.assertEqual([], self.titles(artist='hiddenartist'))
            self.assertEqual([], self.titles(uncategorised=True))

    def test_cover_is_the_newest_song_that_has_one(self):
        def cover(**body):
            data = self.client.post('/api/library/artists', json=body).get_json()
            return next(a['cover'] for a in data['artists'] if a['name'] == 'Bruno Mars')

        self.assertIsNone(cover())
        with sqlite3.connect(var.music_db.db_path) as conn:
            conn.execute("UPDATE music SET create_at='2026-01-0' || id")
            conn.execute("UPDATE music SET metadata=json_set(metadata, '$.thumbnail', 'x') WHERE id='1'")
        self.assertEqual('1', cover())

    def test_enqueue_all_songs_of_an_artist(self):
        rv = self.client.post('/api/library/enqueue_all',
                              json={'artist': self.key('Bruno Mars'), 'name': 'Bruno Mars'})
        self.assertEqual({'queued': 2}, rv.get_json())
        self.assertEqual({'1', '2'}, {w.id for w in var.playlist})
        self.assertEqual(1, len({w.group['key'] for w in var.playlist}))
        self.assertEqual({'Bruno Mars'}, {w.group['name'] for w in var.playlist})

    def test_enqueue_all_only_reaches_visible_songs(self):
        library_scope.set_scope('g1', 'guild')
        rv = self.client.post('/api/library/enqueue_all', json={'artist': 'hiddenartist'})
        self.assertEqual({'queued': 0}, rv.get_json())
        rv = self.client.post('/api/library/enqueue_all', json={'uncategorised': True})
        self.assertEqual(({'queued': 1}, ['3']), (rv.get_json(), [w.id for w in var.playlist]))
        self.assertEqual(400, self.client.post('/api/library/enqueue_all', json={}).status_code)

    def test_bad_type(self):
        self.assertEqual(400, self.client.post('/api/library/artists', json={'type': 'evil'}).status_code)

    def test_deleted_songs_leave_the_list(self):
        var.music_db.delete_music(Condition().and_equal('id', '7'))
        self.assertNotIn('Hidden Artist', self.artists()[0])


if __name__ == '__main__':
    unittest.main()
