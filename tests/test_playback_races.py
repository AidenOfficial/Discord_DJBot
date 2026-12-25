# coding=utf-8
import threading
from unittest import mock

import variables as var
from bot import downloads
from bot.player import PlayerMixin
from media import playlist as mp
from media.cache import ItemNotCachedError
from tests.test_queue_integrity import Base, FakeProc, Player, W, fill, ids


class DownloadRegistrationTest(Base):
    def setUp(self):
        super().setUp()
        self.addCleanup(downloads.end, 'A')
        self.wrapper = W('A', ready='validated')
        var.playlist = fill(mp.RepeatPlaylist(), [self.wrapper], 0)
        self.player = Player()

    def test_thread_start_failure_releases_the_song(self):
        with mock.patch('bot.player.threading.Thread') as thread:
            thread.return_value.start.side_effect = RuntimeError("can't start new thread")
            self.assertIsNone(PlayerMixin.async_download(self.player, self.wrapper))
        self.assertFalse(downloads.is_active('A'))

    def test_waiting_loop_retries_after_thread_start_failure(self):
        self.player.async_download = PlayerMixin.async_download.__get__(self.player)
        self.player.wait_for_ready = True
        with mock.patch('bot.player.threading.Thread') as thread:
            thread.return_value.start.side_effect = RuntimeError("can't start new thread")
            self.player.run(1)

        def download(wrapper):
            wrapper.item().ready = 'yes'
            downloads.end(wrapper.id)

        self.player._download = download
        self.player.run(1)
        for thread in threading.enumerate():
            if thread.name.startswith('Prepare-'):
                thread.join(2)
        self.player.run(1)
        self.assertEqual(['A'], self.player.launched)

    def test_removed_song_is_not_left_registered(self):
        var.cache.pop('A')
        with self.assertRaises(ItemNotCachedError):
            PlayerMixin.async_download(self.player, self.wrapper)
        self.assertFalse(downloads.is_active('A'))


class ResumeTest(Base):
    def test_loop_running_in_the_middle_of_resume(self):
        var.playlist = fill(mp.RepeatPlaylist(), [W('A'), W('B')], 0)
        player = Player()
        player.playhead = 30.0
        player.pause()
        current_item, fired = var.playlist.current_item, []

        def interleaved():
            if not fired:
                fired.append(True)
                player.run(1)
            return current_item()

        var.playlist.current_item = interleaved
        player.resume()
        player.run(1)
        self.assertEqual(['A'], player.launched)
        self.assertEqual(0, var.playlist.current_index)


class QueueEndTest(Base):
    def test_song_added_right_after_the_last_one_ended(self):
        var.playlist = fill(mp.OneshotPlaylist(), [W('A')], 0)
        player = Player()
        player.thread = FakeProc(rc=0)
        player.read_pcm_size = 48000
        player.playhead = 100
        player.run(1)
        self.assertEqual([], ids(var.playlist))
        list.append(var.playlist, W('B'))
        player.run(2)
        self.assertEqual(['B'], player.launched)
