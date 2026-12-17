# coding=utf-8
"""上一首:每种播放模式都能用。放完就离开队列的模式(one-shot / autoplay)从放过的歌里拿回来。"""
import os
import sys
import tempfile
import threading
import time
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import variables as var  # noqa: E402
from bot import downloads  # noqa: E402
from bot.discord_users import Requester  # noqa: E402
from media import playlist as mp  # noqa: E402
from media.cache import MusicCache, discard_everywhere, get_cached_wrapper, tag_group  # noqa: E402
from tests.test_queue_integrity import Base, FakeCache, FakeItem, FakeProc, Player, W, fill, ids  # noqa: E402
from tests.test_switching import LiveBase, current_id  # noqa: E402


class Library(FakeCache):
    """缓存背后有曲库:移出缓存的再要还要得回来,删掉的就没有了。"""

    def __init__(self):
        super().__init__()
        self.rows = set()

    def __setitem__(self, key, value):
        super().__setitem__(key, value)
        self.rows.add(key)

    def get_item_by_id(self, id):
        if id not in self and id in self.rows:
            self[id] = FakeItem(id)
        return self.get(id)

    def free_and_delete(self, id):
        super().free_and_delete(id)
        self.rows.discard(id)


class PreviousBase(Base):
    def setUp(self):
        super().setUp()
        var.cache = Library()

    def player(self, playlist, songs='ABC', index=0):
        p = Player()
        p.set_playlist(fill(playlist, [W(x) for x in songs], index))
        p.thread = FakeProc(rc=-9)
        p.playhead = 42.0
        return p

    def settle(self, p):
        """播放循环转一圈:当前曲放起来了。"""
        p.run(1)
        p.thread = FakeProc(rc=-9)

    def state(self, p):
        return ids(p.playlist), current_id(p), [w.id for w in p.playlist.history()]


class HistoryModesTest(PreviousBase):
    def test_previous_brings_the_last_song_back_in_front(self):
        for playlist in (mp.OneshotPlaylist(), mp.AutoPlaylist()):
            with self.subTest(mode=playlist.mode):
                p = self.player(playlist)
                p.skip()
                self.settle(p)
                p.playhead = 30.0
                version = p.playlist.version
                self.assertTrue(p.previous())
                self.assertEqual((['A', 'B', 'C'], 'A', []), self.state(p))
                self.assertEqual((0, True, False), (p.playhead, p.wait_for_ready, p.is_pause))
                self.assertNotEqual(version, p.playlist.version)
                p.launched.clear()
                p.run(1)
                self.assertEqual((['A'], 'A'), (p.launched, current_id(p)))  # 没有越过放回来的那首

    def test_two_back_then_two_forward(self):
        p = self.player(mp.OneshotPlaylist(), 'ABCD')
        p.skip()
        p.skip()
        self.assertEqual((['C', 'D'], 'C', ['A', 'B']), self.state(p))
        p.previous()
        self.assertEqual((['B', 'C', 'D'], 'B', ['A']), self.state(p))
        p.previous()
        self.assertEqual((['A', 'B', 'C', 'D'], 'A', []), self.state(p))
        p.skip()
        self.assertEqual((['B', 'C', 'D'], 'B', ['A']), self.state(p))
        p.skip()
        self.assertEqual((['C', 'D'], 'C', ['A', 'B']), self.state(p))

    def test_songs_that_ended_by_themselves_count(self):
        p = self.player(mp.OneshotPlaylist())
        p.thread = FakeProc(rc=0)
        p.read_pcm_size = 1000
        p.run(1)                                    # A 放完,走到 B
        self.assertEqual((['B', 'C'], 'B', ['A']), self.state(p))

    def test_requester_group_and_entry_survive(self):
        p = self.player(mp.OneshotPlaylist())
        first = p.playlist[0]
        first.user = Requester('Alice', 42)
        tag_group([first], 'Night')
        p.skip()
        p.previous()
        back = p.playlist[0]
        self.assertEqual(('Alice', '42', 'Night'), (back.user, back.user_id, back.group['name']))

    def test_nothing_earlier_restarts_the_current_song(self):
        p = self.player(mp.OneshotPlaylist())
        self.assertTrue(p.previous())
        self.assertEqual((['A', 'B', 'C'], 'A', []), self.state(p))
        self.assertEqual(0, p.playhead)
        p.run(1)
        self.assertEqual(['A'], p.launched)

    def test_empty_queue(self):
        p = self.player(mp.OneshotPlaylist(), 'A')
        p.skip()
        self.assertEqual([], p.playlist.history())
        self.assertFalse(p.previous())
        p.playlist.append(W('B'))                   # 又有歌了:放过的还在
        self.assertEqual(['A'], [w.id for w in p.playlist.history()])

    def test_full_queue_restarts_instead_of_failing(self):
        p = self.player(mp.OneshotPlaylist())
        p.skip()
        with mock.patch.object(mp.BasePlaylist, 'check_room', side_effect=mp.QueueFullError(2)):
            self.assertTrue(p.previous())
        self.assertEqual((['B', 'C'], 'B', ['A']), self.state(p))
        self.assertEqual(0, p.playhead)

    def test_removed_by_hand_is_not_history(self):
        p = self.player(mp.OneshotPlaylist())
        p.remove_from_queue(0)
        p.run(1)
        self.assertEqual((['B', 'C'], 'B', []), self.state(p))
        p.remove_from_queue(1)
        self.assertEqual((['B'], 'B', []), self.state(p))

    def test_jumping_ahead_remembers_only_the_song_that_played(self):
        p = self.player(mp.OneshotPlaylist(), 'ABCD')
        p.play(3)
        self.assertEqual((['D'], 'D', ['A']), self.state(p))
        p.play(0)                                   # 点的就是当前这首:重新放,不算放过
        self.assertEqual((['D'], 'D', ['A']), self.state(p))

    def test_jumping_ahead_right_after_removing_the_current_song(self):
        p = self.player(mp.OneshotPlaylist(), 'ABCD')
        p.remove_from_queue(0)                      # B 还没放
        p.play(1)
        self.assertEqual((['C', 'D'], 'C', []), self.state(p))

    def test_clear_forgets(self):
        p = self.player(mp.OneshotPlaylist())
        p.skip()
        p.clear()
        list.append(p.playlist, W('X'))
        self.assertEqual([], p.playlist.history())

    def test_history_is_capped(self):
        songs = ['s%d' % i for i in range(mp.HISTORY_MAX + 10)]
        p = self.player(mp.OneshotPlaylist(), songs)
        for _ in range(mp.HISTORY_MAX + 5):
            p.skip()
        history = [w.id for w in p.playlist.history()]
        self.assertEqual((mp.HISTORY_MAX, 's5', 's54'), (len(history), history[0], history[-1]))

    def test_switching_modes_keeps_the_history_and_never_reuses_a_version(self):
        p = self.player(mp.OneshotPlaylist())
        p.skip()
        with mock.patch.object(mp.BasePlaylist, 'async_validate'):
            versions = [p.playlist.version]
            for mode in ('repeat', 'single', 'one-shot'):
                p.set_playlist(mp.get_playlist(mode, p.playlist))
                versions.append(p.playlist.version)
                if mode != 'one-shot':
                    self.assertEqual([], p.playlist.history())
        self.assertEqual(sorted(set(versions)), versions)
        p.previous()
        self.assertEqual((['A', 'B', 'C'], 'A', []), self.state(p))

    def test_deleted_from_the_library_is_dropped(self):
        p = self.player(mp.OneshotPlaylist(), 'ABCD')
        for _ in range(3):
            p.skip()
        version = p.playlist.version
        discard_everywhere('C')                     # 不在队列里了,放过的歌里也要拿掉
        self.assertEqual(['A', 'B'], [w.id for w in p.playlist.history()])
        self.assertNotEqual(version, p.playlist.version)
        var.cache.rows.discard('B')                 # 直接删了库记录的(清理缓存):按上一首时才发现
        p.previous()
        self.assertEqual((['A', 'D'], 'A', []), self.state(p))

    def test_failed_song_does_not_come_back(self):
        p = self.player(mp.OneshotPlaylist())
        p.thread = FakeProc(rc=1)                   # A 解码失败
        p.run(2)
        self.assertEqual(['B', 'C'], ids(p.playlist))
        self.assertEqual([], p.playlist.history())

    def test_paused_previous_plays(self):
        p = self.player(mp.OneshotPlaylist())
        p.skip()
        p.is_pause, p.pause_at_id = True, 'B'
        p.previous()
        self.assertEqual(('A', False, 0), (current_id(p), p.is_pause, p.playhead))

    def test_next_song_failing_its_prefetch_meanwhile(self):
        p = self.player(mp.OneshotPlaylist())
        p.skip()
        self.settle(p)                              # B 在放,C 在预下载
        p.previous()
        p.drop_from_queue('C')
        p.run(1)
        self.assertEqual((['A', 'B'], 'A', []), self.state(p))


class IndexModesTest(PreviousBase):
    def test_repeat_wraps_to_the_end(self):
        p = self.player(mp.RepeatPlaylist(), index=1)
        p.previous()
        self.assertEqual(('A', 0), (current_id(p), p.playhead))
        p.previous()
        self.assertEqual('C', current_id(p))
        p.run(1)
        self.assertEqual(['C'], p.launched)

    def test_single_and_random_step_back_and_stop_at_the_first(self):
        for playlist in (mp.SingleLoopPlaylist(), mp.RandomPlaylist()):
            with self.subTest(mode=playlist.mode):
                p = self.player(playlist, index=1)
                version = p.playlist.version
                p.previous()
                self.assertEqual('A', current_id(p))
                self.assertNotEqual(version, p.playlist.version)
                p.playhead = 10.0
                p.previous()
                self.assertEqual(('A', 0), (current_id(p), p.playhead))
                p.run(1)
                self.assertEqual((['A'], 'A'), (p.launched, current_id(p)))

    def test_removed_current_then_previous(self):
        p = self.player(mp.RepeatPlaylist(), index=1)
        p.remove_from_queue(1)                      # 指针在 C 上,等着原地不动的那次 next()
        p.previous()
        p.run(1)
        self.assertEqual((['A', 'C'], ['A']), (ids(p.playlist), p.launched))


class NeverStoredTest(PreviousBase):
    """刚点就被跳过:条目还没写进曲库就移出了缓存。"""

    def setUp(self):
        super().setUp()
        from database import DatabaseMigration, MusicDatabase, SettingsDatabase
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        db = MusicDatabase(os.path.join(self.tmp.name, 'music.db'))
        DatabaseMigration(SettingsDatabase(os.path.join(self.tmp.name, 's.db')), db).migrate()
        self.db = db
        var.cache = MusicCache(db)

    def item(self, name):
        from media.radio import RadioItem
        item = RadioItem('https://radio.test/' + name, name)
        item.ready = 'pending'
        return item

    def queue(self, *names):
        p = Player()
        p.set_playlist(fill(mp.OneshotPlaylist(), [get_cached_wrapper(self.item(n), 'u') for n in names], 0))
        p.thread = FakeProc(rc=-9)
        return p

    def test_the_same_object_comes_back(self):
        p = self.queue('a', 'b')
        first = p.playlist[0].item()
        p.skip()
        self.assertNotIn(first.id, var.cache)
        p.previous()
        self.assertIs(first, p.playlist[0].item())

    def test_stored_after_it_came_back(self):
        p = self.queue('a', 'b')
        wrapper = p.playlist[0]
        item = wrapper.item()
        p.skip()
        item.ready, item.version = 'yes', 1         # 下载线程这时才做完:已经不在缓存里,不写库
        wrapper._sync(item)
        self.assertFalse(self.db.query_music_by_id(item.id))
        p.previous()
        self.assertIs(item, p.playlist[0].item())
        wrapper._sync(item)
        self.assertTrue(self.db.query_music_by_id(item.id))

    def test_stored_songs_are_read_from_the_library_again(self):
        p = self.queue('a', 'b')
        item = p.playlist[0].item()
        item.ready = 'yes'
        var.cache.save_item(item)
        p.skip()
        p.previous()
        self.assertEqual(item.id, current_id(p))
        self.assertIsNot(item, p.playlist[0].item())

    def test_still_downloading_keeps_the_object(self):
        p = self.queue('a', 'b')
        item = p.playlist[0].item()
        item.ready = 'validated'
        var.cache.save_item(item)
        downloads.begin(item.id)
        p.skip()
        p.previous()
        self.assertIs(item, p.playlist[0].item())


class ConcurrentTest(LiveBase):
    def setUp(self):
        super().setUp()
        var.cache = Library()

    def test_back_and_forth_from_two_threads_ends_where_it_should(self):
        songs = ['s%d' % i for i in range(60)]
        p = self.live(fill(mp.OneshotPlaylist(), [W(s) for s in songs], 0))
        self.settle(p)
        for _ in range(20):
            p.skip()

        def click(step):
            for n in range(15):
                step()
                time.sleep(0.004 * (n % 4))

        threads = [threading.Thread(target=click, args=(step,)) for step in (p.skip, p.previous)]
        for t in threads:
            t.start()
        for t in threads:
            t.join(30)
        self.assertEqual('s20', self.settle(p))
        self.assertEqual(songs[20:], ids(p.playlist))
        self.assertEqual(songs[:20], [w.id for w in p.playlist.history()])
        self.assertEqual(([], ['s20']), (p.errors, [s.name for s in p.songs if not s.killed]))


class ApiTest(PreviousBase):
    def setUp(self):
        super().setUp()
        from flask import Flask
        import web_api
        app = Flask(__name__)
        app.register_blueprint(web_api.create_blueprint(lambda f: f))
        self.client = app.test_client()
        patcher = mock.patch('web_api._status_payload',
                             lambda: {'current': current_id(var.bot)})  # 状态的内容另有测试
        patcher.start()
        self.addCleanup(patcher.stop)

    def test_previous_answers_with_the_new_state(self):
        var.bot = self.player(mp.OneshotPlaylist())
        self.assertEqual({'current': 'B'}, self.client.post('/api/controls', json={'action': 'skip'}).get_json())
        rv = self.client.post('/api/queue', json={'action': 'previous'})
        self.assertEqual((200, {'current': 'A'}), (rv.status_code, rv.get_json()))

    def test_previous_on_an_empty_queue(self):
        var.bot = self.player(mp.OneshotPlaylist(), '')
        self.assertEqual(400, self.client.post('/api/queue', json={'action': 'previous'}).status_code)


if __name__ == '__main__':
    unittest.main()
