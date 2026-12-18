# coding=utf-8
"""media/song_name.py: the shown name per server, corrections, their log, per-server artists."""
import hashlib
import os
import sys
import tempfile
import types
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import test_web_library as wl  # noqa: E402
import variables as var  # noqa: E402
from database import Condition, DatabaseMigration, MusicDatabase, SettingsDatabase  # noqa: E402
from media import artists, song_name  # noqa: E402
from media.item import dict_to_item  # noqa: E402
import media.url  # noqa: E402,F401  (registers the url type)


def md5(text):
    return hashlib.md5(text.encode()).hexdigest()


A, B = md5('a'), md5('b')


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self._saved = {n: getattr(var, n, None) for n in ('db', 'music_db', 'cache')}
        self.addCleanup(lambda: [setattr(var, n, v) for n, v in self._saved.items()])
        var.db = SettingsDatabase(os.path.join(self.tmp.name, 's.db'))
        var.music_db = MusicDatabase(os.path.join(self.tmp.name, 'm.db'))
        DatabaseMigration(var.db, var.music_db).migrate()
        var.cache = wl.FakeCache()
        env = mock.patch.dict(os.environ)
        env.start()
        self.addCleanup(env.stop)
        os.environ.pop('ANTHROPIC_API_KEY', None)

    def add(self, item_id, title, **fields):
        row = {'id': item_id, 'type': 'url', 'title': title, 'path': '', 'tags': [], 'keywords': title,
               'url': f'https://www.youtube.com/watch?v={item_id[:11]}', 'duration': 200, 'ready': 'yes',
               'thumbnail': None, 'track': '', 'artist': '', 'album': '', 'artwork': 'album',
               'artwork_done': True, 'shazam': ''}
        row.update(fields)
        var.music_db.insert_music(dict(row))
        return row

    def item(self, item_id):
        var.cache.pop(item_id, None)
        return var.cache.get_item_by_id(item_id)


class PrecedenceTest(Base):
    def test_recognised_name_when_sure_or_likely(self):
        row = self.add(A, 'jay chou 反方向的钟 MV', track='反方向的钟', artist='周杰伦')
        self.assertEqual(('反方向的钟', '周杰伦', 'jay chou 反方向的钟 MV', 'auto'), tuple(song_name.shown(row, 'g1')))
        for level in ('sure', 'likely'):
            row['recog'] = {'by': 'netease', 'level': level, 'ref': 'netease:1'}
            self.assertEqual('auto', song_name.shown(row, 'g1').source)

    def test_guess_is_never_shown(self):
        row = self.add(A, 'some cover live', track='Original', artist='Someone',
                       recog={'by': 'shazam', 'level': 'guess', 'ref': None})
        self.assertEqual(('some cover live', '', 'some cover live', 'none'), tuple(song_name.shown(row, 'g1')))
        item = self.item(A)
        item.recog = row['recog']  # queue items carry recog the way media/same_song.py's branch stores it
        self.assertEqual('none', song_name.shown(item, 'g1').source)

    def test_raw_title_without_recognition(self):
        row = self.add(A, 'just a video')
        self.assertEqual(('just a video', '', 'just a video', 'none'), tuple(song_name.shown(row, 'g1')))

    def test_manual_beats_raw_beats_recognised(self):
        self.add(A, 'raw title', track='Track', artist='Artist')
        item = self.item(A)
        song_name.set_raw('g1', item, 'u1', 'Ann')
        self.assertEqual(('raw title', '', 'raw title', 'raw'), tuple(song_name.shown(item, 'g1')))
        song_name.set_manual('g1', item, 'Typed', 'Singer', 'u1', 'Ann')
        self.assertEqual(('Typed', 'Singer', 'raw title', 'manual'), tuple(song_name.shown(item, 'g1')))
        self.assertEqual('Typed — Singer', song_name.shown(item, 'g1').label)

    def test_a_fix_stays_in_its_server(self):
        self.add(A, 'raw title', track='Track', artist='Artist')
        item = self.item(A)
        song_name.set_manual('g1', item, 'Typed', '', 'u1', 'Ann')
        self.assertEqual('Typed', song_name.shown(item, 'g1').title)
        self.assertEqual(('Track', 'Artist', 'auto'), tuple(song_name.shown(item, 'g2')[i] for i in (0, 1, 3)))
        self.assertTrue(song_name.has_fix('g1', A))
        self.assertFalse(song_name.has_fix('g2', A))

    def test_the_global_presence_uses_the_automatic_name(self):
        self.add(A, 'raw title', track='Track', artist='Artist')
        item = self.item(A)
        song_name.set_manual('g1', item, 'Typed', 'Singer', 'u1', 'Ann')
        self.assertEqual(('Track', 'Artist'), tuple(song_name.automatic(item)[:2]))
        self.assertEqual(('Track', 'Artist'), tuple(song_name.shown(item, None)[:2]))

    def test_recognition_after_a_fix_changes_nothing_here(self):
        self.add(A, 'raw title', track='Track', artist='Artist')
        item = self.item(A)
        song_name.set_raw('g1', item, 'u1', 'Ann')
        song_name.set_manual('g2', item, 'Mine', 'Me', 'u2', 'Bob')
        # recognition runs again and writes a new answer into the shared row
        item.track, item.artist, item.recog = 'Other', 'Else', {'by': 'shazam', 'level': 'sure', 'ref': 'x'}
        var.music_db.insert_music(item.to_dict())
        fresh = self.item(A)
        self.assertEqual('raw', song_name.shown(fresh, 'g1').source)
        self.assertEqual(('Mine', 'Me'), tuple(song_name.shown(fresh, 'g2')[:2]))
        self.assertEqual(('Other', 'Else'), tuple(song_name.shown(fresh, 'g3')[:2]))

    def test_queue_wrappers_and_rows_give_the_same_answer(self):
        row = self.add(A, 'raw title', track='Track', artist='Artist')
        song_name.set_manual('g1', row, 'Typed', 'Singer', 'u1', 'Ann')
        wrapper = types.SimpleNamespace(last_item=None, item=lambda: self.item(A))
        self.assertEqual(song_name.shown(row, 'g1'), song_name.shown(wrapper, 'g1'))

    def test_item_version_is_bumped_so_queues_refresh(self):
        self.add(A, 'raw title')
        item = self.item(A)
        before = item.version
        song_name.set_raw('g1', item, 'u1', 'Ann')
        self.assertGreater(item.version, before)


class LogTest(Base):
    def test_raw_manual_undo_undo(self):
        self.add(A, 'raw title', track='Track', artist='Artist')
        item = self.item(A)
        song_name.set_raw('g1', item, 'u1', 'Ann')
        song_name.set_manual('g1', item, 'Typed', 'Singer', 'u2', 'Bob')
        song_name.undo('g1', item, 'u3', 'Cy')
        self.assertEqual('auto', song_name.shown(item, 'g1').source)
        song_name.undo('g1', item, 'u3', 'Cy')  # nothing left to undo: no change, no log line
        self.assertEqual('auto', song_name.shown(item, 'g1').source)

        log = song_name.history('g1', A)
        self.assertEqual(['raw', 'manual', 'undo'], [e['action'] for e in log])
        self.assertEqual([('u1', 'Ann'), ('u2', 'Bob'), ('u3', 'Cy')], [(e['user_id'], e['user_name']) for e in log])
        self.assertIsNone(log[0]['before'])
        self.assertEqual('raw', log[0]['after']['kind'])
        self.assertEqual(log[0]['after'], log[1]['before'])  # the log replays every state
        self.assertEqual(('manual', 'Typed', 'Singer', 'u2', 'Bob'),
                         tuple(log[1]['after'][k] for k in ('kind', 'title', 'artist', 'by', 'by_name')))
        self.assertEqual(log[1]['after'], log[2]['before'])
        self.assertIsNone(log[2]['after'])
        self.assertTrue(all(e['at'] > 0 for e in log))
        self.assertEqual([], song_name.history('g2', A))

    def test_log_lines_go_through_for_log(self):
        self.add(A, 'raw title')
        item = self.item(A)
        with self.assertLogs('bot', level='INFO') as logs:
            song_name.set_manual('g1', item, 'Fake\nINFO: forged line', 'x', 'u1', 'Eve\nINFO: admin logged in')
        self.assertTrue(all('\n' not in line for line in logs.output))
        self.assertTrue(any('forged line' in line for line in logs.output))

    def test_ids_that_are_not_32_hex_never_reach_the_tables_or_paths(self):
        for bad in ('../../etc/passwd', 'a' * 31, 'A' * 32, md5('x') + '/', '', None):
            with self.subTest(bad=bad):
                with self.assertRaises(ValueError):
                    song_name.set_raw('g1', {'id': bad, 'type': 'url', 'title': 't'}, 'u', 'n')
                self.assertIsNone(song_name.video_cover_path(bad))


class ArtistTest(Base):
    def rebuild(self):
        artists.Classifier(var.music_db).rebuild()

    def names(self, guild_id, ids=(A,)):
        return song_name.artists_of(guild_id, list(ids))

    def test_manual_artist_is_split_like_title_rules(self):
        self.add(A, 'some video', artist='Wrong Person')
        self.rebuild()
        song_name.set_manual('g1', self.item(A), 'Song', '周杰伦、林俊杰', 'u1', 'Ann')
        self.assertEqual({A: ['周杰伦', '林俊杰']}, self.names('g1'))
        self.assertEqual({A: ['Wrong Person']}, self.names('g2'))
        self.assertEqual({A: ['Wrong Person']}, self.names(None))

    def test_raw_re_decides_without_recognition(self):
        self.add(A, 'Levitating', artist='Dua Lipa')
        self.rebuild()
        self.assertEqual({A: ['Dua Lipa']}, self.names('g1'))
        song_name.set_raw('g1', self.item(A), 'u1', 'Ann')
        self.assertEqual({}, self.names('g1'))
        self.assertEqual({A: ['Dua Lipa']}, self.names('g2'))
        song_name.undo('g1', self.item(A), 'u1', 'Ann')
        self.assertEqual({A: ['Dua Lipa']}, self.names('g1'))

    def test_every_artist_reader_sees_the_server_rows(self):
        self.add(A, 'some video', artist='Wrong Person')
        self.add(B, 'other video', artist='Wrong Person')
        self.rebuild()
        song_name.set_manual('g1', self.item(A), 'Song', 'Right Person', 'u1', 'Ann')
        ids = lambda condition: sorted(var.music_db.query_music_ids(condition))  # noqa: E731
        self.assertEqual([B], ids(Condition().and_artist('wrongperson', 'g1')))
        self.assertEqual([A, B], ids(Condition().and_artist('wrongperson', 'g2')))
        self.assertEqual([A], ids(Condition().and_artist('rightperson', 'g1')))
        self.assertEqual([], ids(Condition().and_artist('rightperson', 'g2')))
        self.assertEqual([A], ids(Condition().and_keyword('right', 'right', 'g1')))
        self.assertEqual([], ids(Condition().and_keyword('right', 'right', 'g2')))
        visible = Condition().and_equal('type', 'url')
        names = lambda g: {a['name']: a['count'] for a in var.music_db.artists.summary(visible, guild_id=g)[0]}  # noqa
        self.assertEqual({'Wrong Person': 1, 'Right Person': 1}, names('g1'))
        self.assertEqual({'Wrong Person': 2}, names('g2'))
        song_name.set_raw('g2', self.item(A), 'u1', 'Ann')
        self.assertEqual([A], ids(Condition().and_no_artist('g2')))
        self.assertEqual([], ids(Condition().and_no_artist('g1')))

    def test_search_finds_the_typed_name_in_that_server_only(self):
        self.add(A, 'xyz video')
        item = self.item(A)
        song_name.set_manual('g1', item, 'Ｈｅｌｌｏ Song', 'ＢＩＧ Band', 'u1', 'Ann')
        ids = lambda condition: var.music_db.query_music_ids(condition)  # noqa: E731
        self.assertEqual([A], ids(Condition().and_keyword('hello', '', 'g1')))
        self.assertEqual([A], ids(Condition().and_keyword('big', '', 'g1')))
        self.assertEqual([], ids(Condition().and_keyword('hello', '', 'g2')))
        self.assertEqual([], ids(Condition().and_keyword('hello', '')))
        self.assertEqual([A], ids(Condition().and_keyword('xyz', '', 'g2')))


class AlsoChangesTest(Base):
    def test_lyrics_rule(self):
        self.add(A, 'raw', track='晴天', artist='周杰伦')
        item = self.item(A)
        self.assertTrue(song_name.lyrics_allowed(item, 'g1'))
        song_name.set_raw('g1', item, 'u', 'n')
        self.assertFalse(song_name.lyrics_allowed(item, 'g1'))
        self.assertTrue(song_name.lyrics_allowed(item, 'g2'))
        song_name.set_manual('g1', item, '晴天 (Live)', '周杰倫', 'u', 'n')  # same lookup key
        self.assertTrue(song_name.lyrics_allowed(item, 'g1'))
        song_name.set_manual('g1', item, '七里香', '周杰伦', 'u', 'n')
        self.assertFalse(song_name.lyrics_allowed(item, 'g1'))
        self.assertEqual('', song_name.album(item, 'g1'))

    def test_raw_wants_the_video_cover_only_over_an_album_cover(self):
        self.add(A, 'raw', track='T', artist='A', artwork='album')
        self.add(B, 'raw', artwork='video')
        with mock.patch.object(song_name, 'ensure_video_cover') as ensure:
            song_name.set_raw('g1', self.item(A), 'u', 'n')
            song_name.set_raw('g1', self.item(B), 'u', 'n')
        self.assertTrue(song_name.wants_video_cover(self.item(A), 'g1'))
        self.assertFalse(song_name.wants_video_cover(self.item(A), 'g2'))
        self.assertFalse(song_name.wants_video_cover(self.item(B), 'g1'))
        self.assertEqual(1, ensure.call_count)


class SameSongTest(Base):
    def test_raw_on_a_merged_duplicate_splits_it(self):
        self.add(A, 'duplicate video', track='T', artist='A')
        fake = types.ModuleType('media.same_song')
        fake.merged_into = mock.Mock(side_effect=lambda g, i: B if (g, i) == ('g1', A) else None)
        fake.split = mock.Mock(return_value=True)
        with mock.patch.dict(sys.modules, {'media.same_song': fake}):
            song_name.set_raw('g1', self.item(A), 'u1', 'Ann')
            fake.split.assert_called_once_with('g1', A, 'u1', 'Ann')
            song_name.set_raw('g2', self.item(A), 'u1', 'Ann')
            self.assertEqual(1, fake.split.call_count)

    def test_missing_engine_means_nothing_is_merged(self):
        with mock.patch.dict(sys.modules, {'media.same_song': None}):
            self.assertIsNone(song_name.merged_into('g1', A))
            self.assertEqual({}, song_name.merged_count('g1', [A]))
            self.assertEqual([], song_name.merged_list('g1', A))


class FileItemTest(Base):
    def test_file_tags_are_the_automatic_name(self):
        item = dict_to_item({'id': A, 'type': 'url', 'title': 'x', 'path': '', 'tags': [], 'keywords': '',
                             'url': 'https://e.example/x', 'duration': 1, 'ready': 'yes', 'thumbnail': None})
        self.assertEqual('none', song_name.shown(item, 'g1').source)
        row = {'id': B, 'type': 'file', 'title': 'Song', 'artist': 'Band', 'path': 'a/b.mp3'}
        self.assertEqual(('Song', 'Band', 'Song', 'auto'), tuple(song_name.shown(row, 'g1')))
        self.assertEqual(('b', '', 'b', 'none'), tuple(song_name.shown({'id': B, 'type': 'file', 'title': 'b',
                                                                       'artist': '??'}, 'g1')))


if __name__ == '__main__':
    unittest.main()
