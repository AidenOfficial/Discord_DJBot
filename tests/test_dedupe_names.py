# coding=utf-8
"""De-dupe (media/same_song.py) and per-server name fixes (media/song_name.py) working together.

Both modules import each other lazily; these tests use the real ones, the real databases and the real
HTTP routes. Only who is asking (identity, membership) and the full status payload are stubbed."""
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import test_same_song as ts  # noqa: E402
import variables as var  # noqa: E402
from media import same_song, song_name  # noqa: E402
from media.cache import CachedItemWrapper, MusicCache  # noqa: E402
from media.playlist import OneshotPlaylist  # noqa: E402
from media.url import URLItem  # noqa: E402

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


if __name__ == '__main__':
    unittest.main()
