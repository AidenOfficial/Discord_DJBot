# coding=utf-8
"""换歌:跳过一按就换(网页拿返回的状态直接换画面),连按几次就是过几首。

单线程的用例直接驱动真实的 _loop_iteration;并发的用例让播放循环在另一个线程里真的转着。"""
import os
import sys
import threading
import time
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import variables as var  # noqa: E402
from bot import notices  # noqa: E402
from bot.player import PlayerMixin  # noqa: E402
from commands import playback  # noqa: E402
from media import playlist as mp  # noqa: E402
from media.item import ValidationFailedError  # noqa: E402
from tests.test_queue_integrity import Base, FakeProc, Player, W, fill, ids  # noqa: E402


def current_id(p):
    current = p.playlist.current_item()
    return current.id if current else None


class SkipTest(Base):
    def player(self, playlist, playing=True):
        p = Player()
        p.set_playlist(playlist)
        p.playhead = 42.0
        if playing:
            p.thread = FakeProc(rc=-9)
        else:
            p.wait_for_ready = True
        return p

    def test_the_next_song_is_current_when_skip_returns(self):
        p = self.player(fill(mp.OneshotPlaylist(), [W('A'), W('B', ready='validated'), W('C')], 0))
        version = p.playlist.version
        p.skip()
        self.assertEqual(('B', 0, True), (current_id(p), p.playhead, p.wait_for_ready))
        self.assertEqual(['B', 'C'], ids(p.playlist))
        self.assertEqual(['B'], p.downloads)
        self.assertNotEqual(version, p.playlist.version)
        p.run(1)                                    # 播放循环不能再走一步
        self.assertEqual('B', current_id(p))

    def test_three_quick_skips_are_three_songs(self):
        for playlist in (mp.OneshotPlaylist(), mp.RepeatPlaylist()):
            with self.subTest(mode=playlist.mode):
                p = self.player(fill(playlist, [W(x) for x in 'ABCDE'], 0))
                for expected in 'BCD':
                    p.skip()
                    self.assertEqual(expected, current_id(p))
                p.run(1)
                self.assertEqual(['D'], p.launched)

    def test_skip_while_the_current_song_is_still_downloading(self):
        p = self.player(fill(mp.RepeatPlaylist(), [W('A', ready='validated'), W('B')], 0), playing=False)
        p.skip()                                    # 以前没有声音可停,跳过什么都不做
        p.run(1)
        self.assertEqual(['B'], p.launched)

    def test_single_mode_breaks_out_one_step(self):
        p = self.player(fill(mp.SingleLoopPlaylist(), [W('A'), W('B'), W('C')], 0))
        p.skip()
        self.assertEqual('B', current_id(p))
        p.run(2)                                    # 放 B,放完再从头放 B
        self.assertEqual('B', current_id(p))

    def test_last_song_in_one_shot_leaves_an_empty_queue(self):
        p = self.player(fill(mp.OneshotPlaylist(), [W('A')], 0))
        p.skip()
        self.assertEqual((0, None, False), (len(p.playlist), current_id(p), p.wait_for_ready))
        self.assertEqual([], p.run(2))

    def test_autoplay_refills_at_once(self):
        p = self.player(fill(mp.AutoPlaylist(), [W('A')], 0))
        more = [W('X'), W('Y')]
        with mock.patch.object(p.playlist, 'refresh', lambda: p.playlist.from_list(more, -1)), \
                mock.patch.object(mp.BasePlaylist, 'async_validate'):
            p.skip()
        self.assertEqual(('X', ['X', 'Y']), (current_id(p), ids(p.playlist)))

    def test_paused_stays_paused(self):
        p = self.player(fill(mp.RepeatPlaylist(), [W('A'), W('A'), W('B')], 0), playing=False)
        p.is_pause, p.pause_at_id = True, 'A'
        p.skip()
        self.assertEqual((1, True, 0), (p.playlist.current_index, p.is_pause, p.playhead))
        p.resume()
        self.assertEqual(0, p.playhead)             # 又是 A,但这是另一条,从头放
        p.run(1)
        self.assertEqual(['A'], p.launched)

    def test_songs_that_cannot_be_played_are_reported_and_passed(self):
        p = self.player(fill(mp.OneshotPlaylist(), [W(x) for x in 'ABCD'], 0))
        broken = {'B'}
        del var.cache['C']                          # 在别处从曲库删掉了
        real = p.start_download

        def start(wrapper):
            if wrapper.id in broken:
                raise ValidationFailedError('too long')
            real(wrapper)

        with mock.patch.object(p, 'start_download', start), \
                mock.patch.object(notices, 'report') as report:
            p.skip()
        self.assertEqual((['D'], 'D'), (ids(p.playlist), current_id(p)))
        self.assertEqual(['B', 'C'], [call.args[1].id for call in report.call_args_list])
        p.run(1)
        self.assertEqual(['D'], p.launched)

    def test_skip_right_after_removing_the_current_song(self):
        p = self.player(fill(mp.OneshotPlaylist(), [W('A'), W('B'), W('C')], 0))
        p.remove_from_queue(0)
        self.assertEqual('B', current_id(p))        # 画面上已经是 B
        p.skip()
        self.assertEqual('C', current_id(p))

    def test_statistics_mark_only_what_was_heard(self):
        var.play_history = mock.Mock()
        p = self.player(fill(mp.RepeatPlaylist(), [W(x) for x in 'ABC'], 0))
        p.skip()
        p.skip()                                    # B 还没出声
        self.assertEqual(['A'], [c.args[0] for c in var.play_history.mark_skipped.call_args_list])
        p.is_pause = True
        p.skip()
        self.assertEqual(1, var.play_history.mark_skipped.call_count)

    def test_the_old_song_ending_at_that_moment_is_not_held_against_the_new_one(self):
        # 旧歌正好在换歌时自己读到结尾:播放循环看到的"一声没出就结束了"说的不是新歌
        p = self.player(fill(mp.RepeatPlaylist(), [W('A'), W('B')], 0))
        p.thread = FakeProc(rc=0)
        p.skip()
        p.run(1)
        self.assertEqual((['A', 'B'], ['B']), (ids(p.playlist), p.launched))

    def test_discord_skip_uses_the_same_switch(self):
        p = self.player(fill(mp.OneshotPlaylist(), [W('A'), W('B')], 0))
        p.send_msg = mock.Mock()
        playback.cmd_skip(p, 'u', 'txt', 'skip', '')
        self.assertEqual('B', current_id(p))
        p.send_msg.assert_not_called()
        playback.cmd_skip(p, 'u', 'txt', 'skip', '')
        p.send_msg.assert_called_once()

    def test_download_is_announced_once_for_the_song_we_stop_at(self):
        p = self.player(fill(mp.OneshotPlaylist(), [W(x, ready='validated') for x in 'ABCD'], 0))
        started = []
        with mock.patch('bot.player.threading.Thread',
                        lambda target, args=(), **kw: started.append((target, args)) or mock.Mock()):
            for _ in range(3):
                p.skip()
        self.assertEqual([], p.messages)            # 发消息要等 Discord,不在换歌里发
        for target, args in started:
            target(*args)
        self.assertEqual(1, len(p.messages))
        self.assertIn('D', p.messages[0])


class Song:
    """一直有声音的假 ffmpeg。"""

    def __init__(self, name):
        self.name = name
        self.killed = False
        self.stdout = self

    def read(self, n):
        time.sleep(0.001)
        return b'' if self.killed else b'\0' * n

    def wait(self, timeout=None):
        return -9

    def kill(self):
        self.killed = True


class LivePlayer(Player):
    """播放循环在自己的线程里转,起歌要一点时间(和真的 ffmpeg 一样)。"""
    LAUNCH_SECONDS = 0.01

    def __init__(self):
        super().__init__()
        self.songs = []
        self.errors = []
        self.volume_cycle = lambda: None

    def launch_music(self, wrapper, start_from=0):
        wrapper.uri()
        time.sleep(self.LAUNCH_SECONDS)
        wrapper.uri()                               # 启动到一半被切走的话,这里已经不在缓存里了
        self.launched.append(wrapper.id)
        self.thread = Song(wrapper.id)
        self.songs.append(self.thread)

    def spin(self):
        while not self.exit:
            try:
                self._loop_iteration()
            except Exception as e:
                self.errors.append(e)
                self.thread = None
                self.wait_for_ready = False


class LiveBase(Base):
    def setUp(self):
        super().setUp()
        real_sleep = time.sleep
        patcher = mock.patch('bot.player.time.sleep', lambda s: real_sleep(min(s, 0.1) / 20))
        patcher.start()
        self.addCleanup(patcher.stop)

    def live(self, playlist):
        p = LivePlayer()
        p.set_playlist(playlist)
        p.wait_for_ready = True
        thread = threading.Thread(target=p.spin, daemon=True)
        thread.start()

        def stop():
            p.exit = True
            thread.join(5)
        self.addCleanup(stop)
        return p

    def settle(self, p, timeout=5):
        """等到当前曲真的在放。"""
        deadline = time.time() + timeout
        while time.time() < deadline:
            song = p.thread
            if song is not None and not song.killed and not p.wait_for_ready and not p.on_interrupting:
                return song.name
            time.sleep(0.002)
        self.fail('nothing is playing')


class ConcurrentSkipTest(LiveBase):
    def test_two_threads_skipping_at_once_pass_exactly_that_many_songs(self):
        songs = ['s%d' % i for i in range(60)]
        for playlist in (mp.OneshotPlaylist(), mp.RepeatPlaylist()):
            with self.subTest(mode=playlist.mode):
                p = self.live(fill(playlist, [W(s) for s in songs], 0))
                self.assertEqual('s0', self.settle(p))

                def click():
                    for n in range(20):
                        p.skip()
                        time.sleep(0.004 * (n % 4))  # 有时紧接着,有时正碰上下一首在启动

                threads = [threading.Thread(target=click) for _ in range(2)]
                for t in threads:
                    t.start()
                for t in threads:
                    t.join(30)
                self.assertEqual('s40', self.settle(p))
                self.assertEqual('s40', current_id(p))
                self.assertEqual([], p.errors)
                # 切走的都停掉了,没有一首在后面偷偷放着
                self.assertEqual(['s40'], [s.name for s in p.songs if not s.killed])

    def test_skip_while_the_song_is_starting(self):
        p = self.live(fill(mp.OneshotPlaylist(), [W(x) for x in 'ABC'], 0))
        p.LAUNCH_SECONDS = 0.1
        self.settle(p)
        p.skip()
        time.sleep(0.05)                            # B 正在启动
        started = time.monotonic()
        p.skip()
        self.assertLess(time.monotonic() - started, 0.05)  # 不等它启动完
        self.assertEqual('C', current_id(p))
        self.assertEqual('C', self.settle(p))
        self.assertEqual(([], ['C']), (p.errors, [s.name for s in p.songs if not s.killed]))


class LockTest(unittest.TestCase):
    def test_every_session_has_its_own_lock(self):
        a, b = PlayerMixin(), PlayerMixin()
        self.assertIs(a._switch_lock, a._switch_lock)
        self.assertIsNot(a._switch_lock, b._switch_lock)


if __name__ == '__main__':
    unittest.main()
