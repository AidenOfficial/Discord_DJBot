# coding=utf-8
"""De-dupe (media/same_song.py) and per-server name fixes (media/song_name.py) working together.

Both modules import each other lazily; these tests use the real ones, the real databases and the real
HTTP routes. Only who is asking (identity, membership) and the full status payload are stubbed."""
import os
import sys
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import test_same_song as ts  # noqa: E402
import variables as var  # noqa: E402
import web_context  # noqa: E402
import web_security  # noqa: E402
from database import Condition  # noqa: E402
from media import artists, same_song, song_name  # noqa: E402
from media.cache import CachedItemWrapper, MusicCache  # noqa: E402
from media.playlist import OneshotPlaylist  # noqa: E402
from media.url import URLItem  # noqa: E402
from web_users import Identity  # noqa: E402

G, H = ts.G, ts.H
GUESS = {'by': 'shazam', 'level': 'guess', 'ref': 'shazam:1'}


class Base(ts.Base):
    def setUp(self):
        super().setUp()
        song_name._forget()
        self.addCleanup(song_name._forget)

    def merged_while_playing(self, **duplicate):
        """O is in G's library; D was requested and played in G, recognised as O, finished and swept."""
        o, d = self.original_and_duplicate(**duplicate)
        session = self.queue(G, [d], current=0, cls=OneshotPlaylist)
        self.play(session, self.requested(session, d, ts.BOB))
        same_song.on_recognised(var.cache.get_item_by_id(d))
        session.playlist.next()
        same_song.sweep()
        self.queues.clear()
        return o, d

    def merged_kept(self):
        """Same, but H has D as its own song, so D's row stays and G only hides it."""
        o, d = self.original_and_duplicate(owners=[(H, ts.BOB)])
        session = self.queue(G, [d], current=-1)
        self.requested(session, d, ts.ALICE)
        same_song.on_recognised(var.cache.get_item_by_id(d))
        self.queues.clear()
        self.assertEqual(o, same_song.merged_into(G, d))
        return o, d


class RecogRoundTripTest(Base):
    """`guess` must not turn into `likely` on the way db row -> item -> saved queue -> item."""

    def test_recog_survives_every_round_trip(self):
        item = URLItem('https://www.youtube.com/watch?v=dQw4w9WgXcQ')
        item.title, item.keywords, item.duration, item.ready = 'some upload (sped up)', 'x', 200, 'yes'
        item.track, item.artist, item.recog = 'Wrong Song', 'Wrong Artist', dict(GUESS)
        self.assertEqual(GUESS, URLItem(None, item.to_dict()).recog)
        var.music_db.insert_music(item.to_dict())
        self.assertEqual(GUESS, var.music_db.query_music_by_id(item.id)['recog'])

        queue = OneshotPlaylist()
        queue.append(CachedItemWrapper(var.cache, item.id, 'url', ts.ALICE))
        queue.save()
        var.cache = MusicCache(var.music_db)  # a restart: nothing in memory
        restored = OneshotPlaylist()
        restored.load()
        [wrapper] = list(restored)
        self.assertEqual(GUESS, wrapper.item().recog)

        # guess never changes the shown name, on the queue as in the library
        shown = song_name.shown(wrapper, G)
        self.assertEqual(('some upload (sped up)', '', 'none'), (shown.title, shown.artist, shown.source))
        self.assertEqual('guess', song_name.recognised(wrapper)['level'])
        self.assertEqual('none', song_name.shown(var.music_db.query_music_by_id(item.id), G).source)
        session = ts.Session(G, restored)
        [summary] = ts.PlayingTest.web_queue(session)
        self.assertEqual(('', ''), (summary['track'], summary['artist']))


class FixBlocksMergeTest(Base):
    def check(self, fixed):
        o, d = self.original_and_duplicate()
        target = o if fixed == 'original' else d
        song_name.set_manual(G, var.cache.get_item_by_id(target), '海芋恋', '萧敬腾', 'u1', 'Ann')
        here = self.queue(G, [d], current=-1)
        self.requested(here, d)
        same_song.on_recognised(var.cache.get_item_by_id(d))
        self.assertIsNone(same_song.merged_into(G, d))
        self.assertIsNotNone(var.music_db.query_music_by_id(d))
        self.assertEqual([d], [w.id for w in here.playlist])
        # the fix is G's alone: in H the same pair still merges
        there = self.queue(H, [d], current=-1)
        self.requested(there, d)
        same_song.on_recognised(var.cache.get_item_by_id(d))
        self.assertEqual(o, same_song.merged_into(H, d))
        self.assertEqual([o], [w.id for w in there.playlist])

    def test_a_fixed_original_is_not_a_merge_target(self):
        self.check('original')

    def test_a_fixed_duplicate_is_not_merged(self):
        self.check('duplicate')


class RawSplitsTest(Base):
    def test_raw_on_a_merged_duplicate_brings_it_back(self):
        o, d = self.merged_while_playing()
        self.assertIsNone(var.music_db.query_music_by_id(d))  # cleaned up after it finished
        self.assertNotIn(d, self.listed(G))

        song_name.set_raw(G, {'id': d}, 'u1', 'Ann')

        self.assertIsNone(same_song.merged_into(G, d))
        record = var.music_db.query_music_by_id(d)
        self.assertEqual('萧敬腾《海芋恋》百万豪装录音棚大声听', record['title'])
        self.assertIn(d, self.listed(G))
        self.assertEqual([(d, None, 0, G)], self.history())  # its play is its own again
        self.assertEqual(('Bob', '77'), var.music_db.first_requesters([d], G)[d][:2])
        self.assertEqual(('Alice', '42'), var.music_db.first_requesters([o], G)[o][:2])
        shown = song_name.shown(record, G)
        self.assertEqual(('萧敬腾《海芋恋》百万豪装录音棚大声听', 'raw'), (shown.title, shown.source))
        self.assertEqual(['raw'], [e['action'] for e in song_name.history(G, d)])
        self.assertEqual([], same_song.merged_list(G, o))


class HttpBase(Base):
    """The real name and library routes in a Flask app; no tests here (test_song_name_payload_keys.py reuses it)."""

    def setUp(self):
        super().setUp()
        import configparser
        from flask import Flask
        import constants
        import web_library
        import web_song_name
        constants.load_lang('en_US')
        var.config = configparser.ConfigParser(interpolation=None, allow_no_value=True)
        saved_user_db = getattr(var, 'user_db', None)
        self.addCleanup(lambda: setattr(var, 'user_db', saved_user_db))
        var.user_db = mock.Mock(discord_id_for=mock.Mock(return_value=None))
        self.guild = G
        self.who = Identity(key='k1')
        self.who.alias = 'Ann'
        patches = [
            mock.patch('web_users.current_identity', side_effect=lambda: self.who),
            mock.patch('web_context.access', side_effect=lambda: web_context.Access({self.guild: False})),
            mock.patch('web_context.hub', return_value=None),
            mock.patch('web_context.session', side_effect=lambda: ts.Session(self.guild, OneshotPlaylist())),
            mock.patch('web_api.status_payload', return_value={}),
            mock.patch('web_library.requester_avatar', return_value=None),
            mock.patch('web_library.requester_display_name', side_effect=str),
        ]
        for p in patches:
            p.start()
            self.addCleanup(p.stop)
        web_security.limiter.reset()
        self.addCleanup(web_security.limiter.reset)
        app = Flask(__name__)
        app.register_blueprint(web_song_name.create_blueprint(lambda fn: fn))
        app.register_blueprint(web_library.create_blueprint(lambda fn: fn))
        self.client = app.test_client()

    def as_guild(self, guild):
        self.guild = guild

    def name(self, item_id):
        rv = self.client.get(f'/api/library/{item_id}/name')
        self.assertEqual(200, rv.status_code, rv.data)
        return rv.get_json()

    def library(self, **body):
        rv = self.client.post('/api/library/query', json={'type': 'url', **body})
        self.assertEqual(200, rv.status_code, rv.data)
        return {i['id']: i for i in rv.get_json()['items']}

    def artist_counts(self, **body):
        rv = self.client.post('/api/library/artists', json={'type': 'url', **body})
        self.assertEqual(200, rv.status_code, rv.data)
        return {a['name']: a['count'] for a in rv.get_json()['artists']}


class HttpTest(HttpBase):
    def test_name_shows_both_sides_of_a_merge(self):
        o, d = self.merged_kept()
        dup, orig = self.name(d), self.name(o)
        self.assertEqual({'id': o, 'name': '海芋恋'}, dup['same_as'])
        self.assertEqual([], dup['merged'])
        self.assertIsNone(orig['same_as'])
        self.assertEqual([(d, '萧敬腾《海芋恋》百万豪装录音棚大声听')],
                         [(m['id'], m['raw_title']) for m in orig['merged']])
        self.assertEqual(1, self.library()[o]['merged'])
        self.as_guild(H)
        self.assertIsNone(self.name(d)['same_as'])
        self.assertEqual([], self.name(o)['merged'])
        self.assertEqual(0, self.library()[o]['merged'])

    def test_split_from_the_original_over_http(self):
        o, d = self.merged_while_playing()
        rv = self.client.post(f'/api/library/{o}/name', json={'action': 'split', 'other': d})
        self.assertEqual(200, rv.status_code, rv.data)
        self.assertEqual([], rv.get_json()['name']['merged'])
        self.assertIsNone(same_song.merged_into(G, d))
        self.assertEqual({o, d}, set(self.library()))
        self.assertEqual(0, self.library()[o]['merged'])
        self.assertEqual([(d, None, 0, G)], self.history())
        self.assertEqual([('split', {'split': d})], [(e['action'], e['after']) for e in song_name.history(G, o)])
        rv = self.client.post(f'/api/library/{o}/name', json={'action': 'split', 'other': d})
        self.assertEqual((409, {'error': 'not_merged'}), (rv.status_code, rv.get_json()))

    def test_merged_duplicate_is_hidden_in_that_server_only(self):
        o, d = self.merged_kept()
        for item_id in (o, d):
            item = var.cache.get_item_by_id(item_id)
            item.add_tags(['rain'])
            var.music_db.insert_music(item.to_dict())
        artists.Classifier(var.music_db).rebuild()
        # G (whole library): library list, artist shelf, panel search, chat search by words and by tag
        self.assertEqual({o}, set(self.library()))
        self.assertEqual({o}, set(self.library(keywords='海芋恋')))
        self.assertEqual({o}, set(self.library(artist=self.artist_key())))
        self.assertEqual({'萧敬腾': 1}, self.artist_counts())
        self.assertEqual(({o}, {o}), self.command_search(G))
        # H owns D: it sees both
        self.as_guild(H)
        self.assertEqual({o, d}, set(self.library()))
        self.assertEqual({o, d}, set(self.library(keywords='海芋恋')))
        self.assertEqual({'萧敬腾': 2}, self.artist_counts())
        self.assertEqual(({o, d}, {o, d}), self.command_search(H))

    def test_not_this_song_without_another_artist_reads_like_any_song_without_one(self):
        fixed = self.song('https://www.youtube.com/watch?v=aaaaaaaaaaa', 'my video', 'Real Song', 'Real Artist',
                          owners=[(G, ts.ALICE)])
        plain = self.song('https://www.youtube.com/watch?v=bbbbbbbbbbb', 'other video', recog=None,
                          owners=[(G, ts.ALICE)])
        artists.Classifier(var.music_db).rebuild()
        self.assertEqual(('Real Song', 'Real Artist'), (self.library()[fixed]['track'], self.library()[fixed]['artist']))
        rv = self.client.post(f'/api/library/{fixed}/name', json={'action': 'raw'})
        self.assertEqual(200, rv.status_code, rv.data)
        rows = self.library()
        # the panel then shows its usual line for a song with no artist (the item type), no new label
        self.assertEqual(('', ''), (rows[fixed]['track'], rows[fixed]['artist']))
        self.assertEqual(('', ''), (rows[plain]['track'], rows[plain]['artist']))

    def artist_key(self):
        rv = self.client.post('/api/library/artists', json={'type': 'url'})
        return next(a['key'] for a in rv.get_json()['artists'] if a['name'] == '萧敬腾')

    @staticmethod
    def command_search(guild):
        """The same lookups /search and /findtagged make in commands/library.py."""
        from bot import library_scope
        scoped = library_scope.scoped_guild(guild)
        words = var.music_db.query_music_by_keywords(['海芋恋'], guild_id=scoped, hide_merged_in=guild)
        tags = var.music_db.query_music_by_tags(['rain'], guild_id=scoped, hide_merged_in=guild)
        return {r['id'] for r in words}, {r['id'] for r in tags}


class TasteTest(Base):
    def test_plays_of_a_merged_duplicate_count_for_the_original_artist(self):
        # only D was ever played in G; the taste list still has the singer, through O
        o, d = self.merged_while_playing()
        artists.Classifier(var.music_db).rebuild()
        self.assertEqual([(o, d, 0, G)], self.history())
        from bot import library_scope
        self.assertEqual(['萧敬腾'], var.music_db.top_artists(G, 15, library_scope.restrict(Condition(), G)))


if __name__ == '__main__':
    unittest.main()
