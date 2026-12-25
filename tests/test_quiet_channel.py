# coding=utf-8
"""bot 不往 Discord 频道里发文字:下载进度只在面板上,命令(包括它们的后台线程)只回发命令的人。
只有用斜杠命令点的歌放不了时才在频道里说(bot.notices);面板点的、Autopilot 挑的只在面板上提示。"""
import os
import sys
import threading
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import constants  # noqa: E402
import variables as var  # noqa: E402
from bot import downloads, notices  # noqa: E402
from bot.discord_users import Requester  # noqa: E402
from bot.player import PlayerMixin  # noqa: E402
from commands import library, playback, streaming  # noqa: E402
from media import playlist as mp  # noqa: E402
from media.item import PreparationFailedError, SongError  # noqa: E402
from tests.test_queue_integrity import Player, fill, ids  # noqa: E402
from tests.test_shared_cache import SharedCacheBase, W  # noqa: E402

PANEL, SLASH, AUTO = Requester('Alice', 42, from_panel=True), Requester('Alice', 42), 'AutoPlay'


class QuietBase(SharedCacheBase):
    def setUp(self):
        super().setUp()
        constants.load_lang('en_US')

    def session(self, *entries, cls=Player, ready='yes'):
        """entries: (歌, 点歌人)"""
        s = cls()
        wrappers = []
        for name, user in entries:
            wrapper = W(name, ready)
            wrapper.user = user
            wrappers.append(wrapper)
        s.set_playlist(fill(mp.RepeatPlaylist(), wrappers, 0))
        self.queues.append(s.playlist)
        return s


class Downloading(Player):
    async_download = PlayerMixin.async_download

    def _download(self, item):
        pass


class DownloadTest(QuietBase):
    def test_slow_download_posts_nothing(self):
        """十分钟才下完的歌,有人一直在等;起的每个线程都跑到底。"""
        for user in (PANEL, SLASH, AUTO):
            with self.subTest(user=user, from_panel=user is PANEL):
                var.cache.clear()
                s = self.session(('A', user), cls=Downloading, ready='validated')
                self.addCleanup(downloads.end, 'A')
                item, clock, started = s.playlist[0].item(), [1000.0], []
                item.downloading, item.progress = True, 0.0

                def sleep(seconds):
                    clock[0] += seconds
                    item.progress = min(1.0, (clock[0] - 1000) / 600)
                    if item.progress >= 1:
                        item.downloading, item.ready = False, 'yes'

                def thread(target, args=(), **_kw):
                    started.append((target, args))
                    return mock.Mock()

                s.wait_for_ready = True
                with mock.patch('bot.player.time.time', lambda: clock[0]), \
                        mock.patch('bot.player.time.sleep', sleep), \
                        mock.patch('bot.player.threading.Thread', side_effect=thread):
                    s.start_download(s.playlist[0])
                    self.assertTrue(started)
                    for target, args in started:
                        target(*args)
                downloads.end('A')
                self.assertEqual([], s.messages)


class FailureTest(QuietBase):
    def fail(self, *entries):
        s = self.session(*entries)
        item = var.cache['A']
        item.ready, item.failure = 'failed', PreparationFailedError(reason='unavailable')
        s.wait_for_ready = True
        s.run(1)
        self.assertNotIn('A', ids(s.playlist))
        # 面板的提示每次都有
        self.assertEqual([('A', 'unavailable')], [(n['title'], n['reason']) for n in notices.recent(s)])
        var.cache.clear()
        return s.messages

    def test_only_a_slash_request_is_told_in_the_channel(self):
        [message] = self.fail(('A', SLASH), ('B', PANEL))
        self.assertIn('requested by Alice', message)
        self.assertEqual([], self.fail(('A', PANEL), ('B', SLASH)))
        self.assertEqual([], self.fail(('A', AUTO), ('B', SLASH)))

    def test_someone_who_asked_with_a_command_for_the_same_song_is_told(self):
        """两条一起移出队列:用命令点的那位没有面板提示,得在频道里告诉他。"""
        for first in (PANEL, AUTO):
            [message] = self.fail(('A', first), ('A', Requester('Bob', 77)), ('B', SLASH))
            self.assertIn('requested by Bob', message)
        self.assertEqual([], self.fail(('A', PANEL), ('A', AUTO), ('B', SLASH)))

    def test_both_entries_of_a_song_reported_is_told_once(self):
        """面板和命令各点了一条,两条先后都被发现放不了:频道里、面板上都只说一次。"""
        for users in ((PANEL, SLASH), (SLASH, PANEL)):
            s = self.session(*(('A', user) for user in users))
            for entry in list(s.playlist):
                notices.report(s, entry, SongError(reason='network'))
            self.assertEqual(1, len(s.messages))
            self.assertIn('requested by Alice', s.messages[0])
            self.assertEqual(1, len(notices.recent(s)))

    def test_an_autopilot_pick_first_requested_with_a_command_is_quiet(self):
        s = self.session(('A', AUTO))
        s.playlist[0].first_asked = ('Alice', '42', 100)
        notices.report(s, s.playlist[0], SongError(reason='network'))
        self.assertEqual([], s.messages)
        self.assertEqual(1, len(notices.recent(s)))

    def test_error_with_its_own_text(self):
        for user, spoken in ((PANEL, []), (AUTO, []), (SLASH, ['No.'])):
            s = self.session(('A', user))
            notices.report(s, s.playlist[0], SongError('No.'))
            self.assertEqual(spoken, s.messages)
            self.assertEqual(1, len(notices.recent(s)))


class CommandTest(QuietBase):
    """命令自己起的线程、列表也只回发命令的人:每条回复都带着这次命令的 ctx。"""

    def setUp(self):
        super().setUp()
        self.ctx, self.replies = object(), []
        self.bot = self.session(('A', SLASH))
        self.bot.link.max_message_length = 0
        self.bot.send_msg = self.reply
        self.bot.async_download_next = lambda: None

    def reply(self, msg, text):
        self.assertIs(self.ctx, text)
        self.replies.append(msg)

    def run_threads(self, call):
        threads, real = [], threading.Thread

        def thread(*args, **kwargs):
            threads.append(real(*args, **kwargs))
            return threads[-1]
        with mock.patch.object(streaming.threading, 'Thread', thread):
            call()
            for t in threads:
                t.join(5)
        self.assertEqual([], self.bot.messages)

    def test_repeat(self):
        playback.cmd_repeat(self.bot, SLASH, self.ctx, 'repeat', '2')
        self.assertEqual((1, []), (len(self.replies), self.bot.messages))

    def test_live_search(self):
        with mock.patch.object(streaming.media.livestream, 'search_live_streams', return_value=[]):
            self.run_threads(lambda: streaming.cmd_play_live(self.bot, SLASH, self.ctx, 'live', 'lofi'))
        self.assertEqual(constants.tr_cli('live_no_match', query='lofi'), self.replies[-1])

    def spotify(self, parameter):
        var.config.read_dict({'spotify': {'client_id': 'x', 'client_secret': 'x'}})
        with mock.patch.dict(streaming._spotify_last_request, clear=True), \
                mock.patch.object(streaming.media.spotify, 'list_spotify_tracks', return_value=[]), \
                mock.patch.object(streaming.media.spotify, 'download_tracks', return_value=[]):
            self.run_threads(lambda: streaming.cmd_play_spotify(self.bot, SLASH, self.ctx, 'spotify', parameter))
        return self.replies

    @unittest.skipUnless(streaming._spotify_available, 'media.spotify is optional')
    def test_spotify(self):
        self.assertEqual(constants.tr_cli('spotify_no_match', url='some song'), self.spotify('some song')[-1])
        url = 'https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M'
        self.assertEqual(constants.tr_cli('spotify_no_match', url=url), self.spotify(url)[-1])

    def test_deleting_several_songs_says_deleted(self):
        var.config.read_dict({'bot': {'delete_allowed': 'True'}})
        self.bot.song_shortlist = [{'id': 'B'}, {'id': 'C'}]
        self.bot.drop_from_queue = lambda _id: None
        with mock.patch.object(library, 'get_cached_wrapper_by_id', lambda id_, user: W(id_)), \
                mock.patch.object(library.song_name, 'chat', lambda w, guild_id=None: w.id), \
                mock.patch.object(library, 'discard_everywhere'):
            library.cmd_delete_from_library(self.bot, SLASH, self.ctx, 'delete', '1 2')
        [message] = self.replies
        self.assertTrue(message.startswith(constants.tr_cli('multiple_file_deleted')), message)
        self.assertEqual([], self.bot.messages)


if __name__ == '__main__':
    unittest.main()
