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


nap = time.sleep  # 用例里 bot 的 sleep 会被换掉,这里留一个真的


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
        nap(0.001)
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
        nap(self.LAUNCH_SECONDS)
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
        patcher = mock.patch('bot.player.time.sleep', lambda s: nap(min(s, 0.1) / 20))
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
            nap(0.002)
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
                        nap(0.004 * (n % 4))  # 有时紧接着,有时正碰上下一首在启动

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
        nap(0.05)                                   # B 正在启动
        started = time.monotonic()
        p.skip()
        self.assertLess(time.monotonic() - started, 0.05)  # 不等它启动完
        self.assertEqual('C', current_id(p))
        self.assertEqual('C', self.settle(p))
        self.assertEqual(([], ['C']), (p.errors, [s.name for s in p.songs if not s.killed]))


MODES = ('one-shot', 'repeat', 'single', 'random', 'autoplay')


def uids(wrappers):
    return sorted(w.uid for w in wrappers)


def cases():
    """每种模式换到每种模式,指针在头、中、尾。放完就离开队列的模式指针只会在队首。"""
    for old in MODES:
        for new in MODES:
            for index in (0,) if old in ('one-shot', 'autoplay') else (0, 2, 4):
                yield old, new, index


class ModeTest(Base):
    """换播放模式、打乱:正在放的接着放,队列里一首都不少。"""

    def setUp(self):
        super().setUp()
        patcher = mock.patch.object(mp.BasePlaylist, 'async_validate')
        patcher.start()
        self.addCleanup(patcher.stop)

    def player(self, mode, index, songs='ABCDE'):
        p = Player()
        p.set_playlist(fill(mp.get_playlist(mode), [W(x) for x in songs], index))
        p.send_msg = mock.Mock()
        p.interrupt = mock.Mock(side_effect=p.interrupt)
        return p

    def playing(self, mode, index, songs='ABCDE'):
        p = self.player(mode, index, songs)
        p.thread = FakeProc(rc=0)
        p.read_pcm_size = 1000
        p.playhead, p.song_start_at = 42.0, 1000.0
        return p

    def switch(self, p, mode):
        playback.cmd_mode(p, 'u', 'txt', 'mode', mode)
        self.assertEqual(mode, p.playlist.mode)

    def transport(self, p):
        return (p.thread, p.playhead, p.song_start_at, p.wait_for_ready, p.is_pause, p.pause_at_id,
                p.on_interrupting, p.read_pcm_size, list(p.downloads), list(p.launched))

    def test_the_song_goes_on_and_the_queue_stays_whole(self):
        for old, new, index in cases():
            with self.subTest(old=old, new=new, index=index):
                p = self.playing(old, index)
                songs, current, before = uids(p.playlist), p.playlist[index], self.transport(p)
                version = p.playlist.version
                self.switch(p, new)
                self.assertEqual(songs, uids(p.playlist))
                self.assertIs(current, p.playlist.current_item())
                self.assertEqual(before, self.transport(p))
                p.interrupt.assert_not_called()
                self.assertGreater(p.playlist.version, version)

    def test_the_next_song_after_a_switch(self):
        for old, new, index in cases():
            with self.subTest(old=old, new=new, index=index):
                p = self.playing(old, index)
                self.switch(p, new)
                following = 'ABCDE'[index] if new == 'single' else 'ABCDE'[(index + 1) % 5]
                if new == 'random':
                    following = p.playlist[1].id
                p.run(1)                            # 这首自己放完了,走到下一首
                self.assertEqual(following, current_id(p))

    def test_songs_before_the_current_one_go_to_the_end(self):
        for new in ('one-shot', 'autoplay'):
            with self.subTest(new=new):
                p = self.playing('repeat', 2)
                self.switch(p, new)
                self.assertEqual((list('CDEAB'), 0), (ids(p.playlist), p.playlist.current_index))
        for new in ('repeat', 'single'):
            with self.subTest(new=new):
                p = self.playing('repeat', 2)
                self.switch(p, new)
                self.assertEqual((list('ABCDE'), 2), (ids(p.playlist), p.playlist.current_index))

    def test_paused_resumes_where_it_was(self):
        for old, new, index in cases():
            with self.subTest(old=old, new=new, index=index):
                p = self.player(old, index)
                p.playhead, p.is_pause, p.pause_at_id = 42.0, True, 'ABCDE'[index]
                self.switch(p, new)
                self.assertTrue(p.is_pause)
                p.resume()
                p.run(1)
                self.assertEqual((['ABCDE'[index]], 42.0, 5), (p.launched, p.playhead, len(p.playlist)))

    def test_the_song_being_prepared_is_still_the_one_that_plays(self):
        for old, new, index in cases():
            with self.subTest(old=old, new=new, index=index):
                p = self.player(old, index)
                p.wait_for_ready = True
                self.switch(p, new)
                p.run(1)
                self.assertEqual((['ABCDE'[index]], 5), (p.launched, len(p.playlist)))

    def test_nothing_started_yet(self):
        for old in MODES:
            for new in MODES:
                for paused in (False, True):
                    with self.subTest(old=old, new=new, paused=paused):
                        p = self.player(old, -1)
                        p.is_pause = paused
                        self.switch(p, new)
                        self.assertEqual((-1, False, []),
                                         (p.playlist.current_index, p.wait_for_ready, p.launched))
                        order = ids(p.playlist)
                        self.assertEqual(list('ABCDE'), sorted(order) if new == 'random' else order)
                        p.playlist.current_item()   # 网页读一次状态
                        if paused:
                            p.resume()
                        p.run(2)
                        self.assertEqual((order[:1], order), (p.launched, ids(p.playlist)))

    def test_removed_current_song_then_switched(self):
        for old, new, index in cases():
            with self.subTest(old=old, new=new, index=index):
                p = self.playing(old, index)
                p.remove_from_queue(index)
                rest = uids(p.playlist)
                self.switch(p, new)
                self.assertEqual(rest, uids(p.playlist))
                p.run(2)
                self.assertEqual(rest, uids(p.playlist))
                if index < 4:                       # 原来的下一首,没有越过它
                    self.assertEqual('ABCDE'[index + 1], current_id(p))
                elif new != 'random':               # 删的是队尾那首:从头接着放
                    self.assertEqual('A', current_id(p))
                self.assertEqual([current_id(p)], p.launched)

    def test_skip_that_meets_a_switch_still_moves_on(self):
        for old in ('one-shot', 'repeat', 'single', 'random'):
            for new in ('one-shot', 'repeat', 'single'):
                with self.subTest(old=old, new=new):
                    p = self.playing(old, 0)
                    p.playlist.skip_current()
                    self.switch(p, new)
                    self.assertEqual('B', p.playlist.next().id)
                    self.switch(p, 'single')
                    self.assertEqual('B', p.playlist.next().id)     # 只越过一首

    def test_shuffle_keeps_the_current_song_in_every_mode(self):
        songs = ['s%d' % i for i in range(30)]
        for mode in MODES:
            for index in (0,) if mode in ('one-shot', 'autoplay') else (0, 15, 29):
                with self.subTest(mode=mode, index=index):
                    p = self.playing(mode, index, songs)
                    whole, current, before = uids(p.playlist), p.playlist[index], self.transport(p)
                    version = p.playlist.version
                    playback.cmd_random(p, 'u', 'txt', 'random', '')
                    p.send_msg.assert_called_once()     # 歌没断,不回一句就看不出打乱了
                    self.assertEqual((0, current), (p.playlist.current_index, p.playlist[0]))
                    self.assertEqual(whole, uids(p.playlist))
                    self.assertNotEqual([s for s in songs if s != current.id], ids(p.playlist)[1:])
                    self.assertEqual(before, self.transport(p))
                    p.interrupt.assert_not_called()
                    self.assertGreater(p.playlist.version, version)

    def test_random_round_does_not_start_with_the_song_that_just_ended(self):
        for songs in ('AB', 'ABC', 'ACAB', 'BAA'):  # 同一首排了两次的,换成另一条也还是它
            for _ in range(40):
                p = self.playing('random', len(songs) - 1, songs)
                whole, ended = uids(p.playlist), songs[-1]
                self.assertNotEqual(ended, p.playlist.next().id)
                self.assertEqual((0, whole), (p.playlist.current_index, uids(p.playlist)))
        for songs in ('A', 'AA'):
            self.assertEqual('A', self.playing('random', len(songs) - 1, songs).playlist.next().id)

    def test_starting_the_first_song_of_a_one_shot_queue_by_hand(self):
        for start in (lambda p: p.play(0), lambda p: p.play(-1), lambda p: (p.pause(), p.resume())):
            p = self.player('one-shot', -1)
            start(p)
            p.run(1)
            self.assertEqual((['A'], list('ABCDE')), (p.launched, ids(p.playlist)))
            p.run(2)                                # A 放完了:离开队列,不再来一遍
            self.assertEqual((['A', 'B'], list('BCDE')), (p.launched, ids(p.playlist)))

    def test_the_saved_mode_is_the_one_in_use(self):
        p = self.playing('repeat', 2)
        p._store = mock.Mock()
        self.switch(p, 'random')
        p._store.set.assert_called_once_with('', 'playback_mode', 'random')

    def test_restoring_a_queue_saved_in_another_mode(self):
        # 换模式马上就存,队列 15 秒存一次:中间崩了,读回来的指针不在队首
        queue = mp.OneshotPlaylist().from_list([W(x) for x in 'ABCDE'], 2)
        self.assertEqual((list('CDEAB'), 0), (ids(queue), queue.current_index))


class ConcurrentModeTest(LiveBase):
    """连着换、同时换,播放循环在转、别人在加歌。"""

    def hammer(self, p, *jobs):
        threads = [threading.Thread(target=job) for job in jobs]
        for t in threads:
            t.start()
        for t in threads:
            t.join(60)
        self.assertEqual([], p.errors)

    def player(self, mode, count):
        p = self.live(fill(mp.get_playlist(mode), [W('s%d' % i) for i in range(count)], 0))
        p.send_msg = mock.Mock()
        self.settle(p)
        return p

    def switcher(self, p, start, rounds):
        def run():
            for n in range(rounds):
                playback.cmd_mode(p, 'u', 'txt', 'mode', MODES[(start + n) % len(MODES)])
                if n % 3 == 0:
                    playback.cmd_random(p, 'u', 'txt', 'random', '')
                nap(0.001 * (n % 3))
        return run

    def adder(self, p, added):
        def run():
            for n in range(40):
                added.append(p.playlist.append(W('new%d' % n)))
                nap(0.001 * (n % 2))
        return run

    def test_nothing_is_lost_and_the_song_goes_on(self):
        for mode in MODES:
            with self.subTest(mode=mode):
                p = self.player(mode, 20)
                songs, added, proc, current = list(p.playlist), [], p.thread, p.playlist.current_item()
                self.hammer(p, *(self.switcher(p, start, 30) for start in range(3)), self.adder(p, added))
                self.assertEqual(uids(songs + added), uids(p.playlist))
                self.assertIs(current, p.playlist.current_item())
                self.assertIs(proc, p.thread)
                self.assertEqual((False, ['s0']), (proc.killed, p.launched))

    def test_skipping_meanwhile_loses_nothing_either(self):
        p = self.player('repeat', 80)
        songs, added = list(p.playlist), []

        def skipper():
            for n in range(25):
                p.skip()
                nap(0.002 * (n % 3))

        self.hammer(p, self.switcher(p, 0, 60), self.switcher(p, 3, 60), self.adder(p, added), skipper)
        self.assertEqual(current_id(p), self.settle(p))
        # 播完即删的模式下跳过的歌在"上一首"里,其余都还在队列里,没有一首两边都在
        self.assertEqual(uids(songs + added), uids(list(p.playlist) + list(p.playlist._played)))
        self.assertEqual([current_id(p)], [s.name for s in p.songs if not s.killed])


class LockTest(unittest.TestCase):
    def test_every_session_has_its_own_lock(self):
        a, b = PlayerMixin(), PlayerMixin()
        self.assertIs(a._switch_lock, a._switch_lock)
        self.assertIsNot(a._switch_lock, b._switch_lock)


if __name__ == '__main__':
    unittest.main()
