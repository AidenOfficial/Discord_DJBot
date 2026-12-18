# coding=utf-8
"""有人点的歌排在还没放的 Autopilot 挑的歌前面(media/playlist.py 的 append / insert / extend)。"""
import os
import sys
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import media.playlist as mp  # noqa: E402
import variables as var  # noqa: E402
from bot.discord_users import Requester  # noqa: E402


class W:
    """队列条目替身。"""

    def __init__(self, _id, user='alice', group=None):
        self.id = _id
        self.user = user
        self.group = group


class FakeCache(dict):
    def free(self, _id):
        pass


def ids(playlist):
    return [w.id for w in playlist]


class RequestsGoFirstTest(unittest.TestCase):
    def setUp(self):
        self._saved = {n: getattr(var, n, None) for n in ('cache', 'config')}
        var.cache = FakeCache()
        var.config = None
        patcher = mock.patch.object(mp.BasePlaylist, 'async_validate', lambda self: None)
        patcher.start()
        self.addCleanup(patcher.stop)
        self.q = mp.OneshotPlaylist()
        for w in (W('now'), W('auto1', 'AutoPlay'), W('auto2', 'AutoPlay')):
            list.append(self.q, w)
        self.q.current_index = 0

    def tearDown(self):
        for name, value in self._saved.items():
            setattr(var, name, value)

    def test_append_goes_before_pending_autopilot_picks(self):
        self.q.append(W('req1'))
        self.q.append(W('req2'))
        self.assertEqual(['now', 'req1', 'req2', 'auto1', 'auto2'], ids(self.q))

    def test_autopilot_picks_go_to_the_end(self):
        self.q.append(W('auto3', 'AutoPlay'))
        self.q.append(W('req1'))
        self.assertEqual(['now', 'req1', 'auto1', 'auto2', 'auto3'], ids(self.q))

    def test_someone_named_autoplay_is_a_person(self):
        self.q.append(W('req1', Requester('AutoPlay', '123')))
        self.assertEqual('req1', self.q[1].id)

    def test_insert_cannot_go_behind_autopilot_picks(self):
        self.q.insert(5, W('late'))
        self.q.insert(1, W('next'))
        self.assertEqual(['now', 'next', 'late', 'auto1', 'auto2'], ids(self.q))

    def test_extend_keeps_order_and_splits(self):
        self.q.extend([W('a'), W('auto3', 'AutoPlay'), W('b')])
        self.assertEqual(['now', 'a', 'b', 'auto1', 'auto2', 'auto3'], ids(self.q))

    def test_nothing_played_yet(self):
        q = mp.OneshotPlaylist()
        list.append(q, W('auto1', 'AutoPlay'))
        q.append(W('req1'))
        self.assertEqual(['req1', 'auto1'], ids(q))

    def test_a_playing_autopilot_pick_stays_first(self):
        # 当前曲就是 Autopilot 挑的:点的歌排在它后面,不抢正在放的
        self.q.current_index = 1
        self.q.append(W('req1'))
        self.assertEqual(['now', 'auto1', 'req1', 'auto2'], ids(self.q))

    def test_remove_autopilot_picks_keeps_current_and_requests(self):
        self.q.current_index = 1
        self.q.append(W('req1'))
        list.append(self.q, W('vibe1', 'AutoPlay', {'kind': 'vibe'}))
        self.assertEqual(1, self.q.remove_autopilot_picks(keep=lambda w: (w.group or {}).get('kind') == 'vibe'))
        self.assertEqual(['now', 'auto1', 'req1', 'vibe1'], ids(self.q))
        self.assertEqual(1, self.q.remove_autopilot_picks())
        self.assertEqual(['now', 'auto1', 'req1'], ids(self.q))


if __name__ == '__main__':
    unittest.main()
