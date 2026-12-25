# coding=utf-8
"""在面板里点的歌(Activity、网页、Windows 小程序)不在 Discord 频道里发文字,放不了时只在面板上提示;
用命令点的、Autopilot 挑的照旧(bot.notices.tell_channel)。"""
import os
import sys
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import constants  # noqa: E402
import variables as var  # noqa: E402
from bot import notices  # noqa: E402
from bot.discord_users import Requester  # noqa: E402
from bot.player import PlayerMixin  # noqa: E402
from media import playlist as mp  # noqa: E402
from media.item import PreparationFailedError, SongError  # noqa: E402
from tests.test_queue_integrity import Player, fill, ids  # noqa: E402
from tests.test_shared_cache import SharedCacheBase, W  # noqa: E402

PANEL, SLASH, AUTO = Requester('Alice', 42, from_panel=True), Requester('Alice', 42), 'AutoPlay'


class RealLaunch(Player):
    launch_music = PlayerMixin.launch_music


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


class DownloadTest(QuietBase):
    def download(self, session, wrapper, progress):
        """一次很慢的下载从头播报到尾,每 2 秒看一眼。progress:秒 -> 进度;到 1 就下完了。"""
        item, clock = wrapper.item(), [1000.0]
        item.downloading, item.progress = True, 0.0

        def sleep(seconds):
            clock[0] += seconds
            item.progress = progress(clock[0] - 1000)
            if item.progress >= 1:
                item.downloading, item.ready = False, 'yes'

        session.wait_for_ready = True
        with mock.patch('bot.player.time.time', lambda: clock[0]), mock.patch('bot.player.time.sleep', sleep), \
                mock.patch.object(session, 'prep_status', lambda w: {'stage': 'fetching_info'}):
            session._announce_download(wrapper)
            session._report_download_progress(wrapper)
        self.assertTrue(item.is_ready())
        return session.messages

    @staticmethod
    def slow(seconds):
        return seconds / 100

    def test_slow_download(self):
        for user, spoken in ((PANEL, False), (SLASH, True), (AUTO, True)):
            with self.subTest(user=user, from_panel=not spoken):
                var.cache.clear()
                s = self.session(('A', user), ready='validated')
                said = self.download(s, s.playlist[0], self.slow)
                if not spoken:
                    self.assertEqual([], said)
                    continue
                self.assertIn('Grabbing', said[0])
                self.assertIn('fetching video info', said[1])
                self.assertIn('% downloaded', said[2])
                self.assertIn('download done', said[-1])

    def test_the_entry_being_waited_for_decides(self):
        """同一首只下载一次:面板点的那条先开始下载,等着放的却是用命令点的那条。反过来也一样。"""
        for waited, started, spoken in ((SLASH, PANEL, True), (PANEL, SLASH, False)):
            with self.subTest(waited_from_panel=waited.from_panel):
                var.cache.clear()
                s = self.session(('A', waited), ('A', started), ready='validated')
                self.assertEqual(spoken, bool(self.download(s, s.playlist[1], self.slow)))


class FailureTest(QuietBase):
    def fail(self, *entries):
        s = self.session(*entries)
        item = var.cache['A']
        item.ready, item.failure = 'failed', PreparationFailedError(reason='unavailable')
        s.wait_for_ready = True
        s.run(1)
        self.assertNotIn('A', ids(s.playlist))
        self.assertEqual([('A', 'unavailable')], [(n['title'], n['reason']) for n in notices.recent(s)])
        return s.messages

    def test_only_the_panel_is_told_about_its_own_requests(self):
        self.assertEqual([], self.fail(('A', PANEL), ('B', SLASH)))

    def test_slash_requests_and_autopilot_picks_are_told_as_before(self):
        [message] = self.fail(('A', SLASH), ('B', PANEL))
        self.assertIn('requested by Alice', message)
        var.cache.clear()
        [message] = self.fail(('A', AUTO), ('B', PANEL))
        self.assertNotIn('requested by', message)

    def test_someone_who_asked_in_chat_for_the_same_song_is_told(self):
        """两条一起移出队列:用命令点的那位没有面板提示,得在频道里告诉他。Autopilot 挑的没有人在等。"""
        [message] = self.fail(('A', PANEL), ('A', Requester('Bob', 77)), ('B', SLASH))
        self.assertIn('requested by Bob', message)
        var.cache.clear()
        self.assertEqual([], self.fail(('A', PANEL), ('A', AUTO), ('B', SLASH)))

    def test_error_with_its_own_text(self):
        for user, spoken in ((PANEL, []), (SLASH, ['No.'])):
            s = self.session(('A', user))
            notices.report(s, s.playlist[0], SongError('No.'))
            self.assertEqual(spoken, s.messages)
            self.assertEqual(1, len(notices.recent(s)))


class NowPlayingTextTest(QuietBase):
    def test_text_announcement_without_the_panel(self):
        """关掉"正在播放"面板时,每首歌开始会发一条文字。"""
        var.config.set('bot', 'announce_current_music', 'True')
        for user, spoken in ((PANEL, 0), (SLASH, 1), (AUTO, 1)):
            with self.subTest(user=user, spoken=spoken):
                s = self.session(('A', user), cls=RealLaunch)
                s.redirect_ffmpeg_log = False
                with mock.patch.object(type(s.playlist[0]), 'format_current_playing', lambda w, g: 'Playing A'), \
                        mock.patch('bot.player.sp.Popen'), mock.patch('bot.player.threading.Thread'):
                    s.launch_music(s.playlist[0], 0)
                self.assertEqual(spoken, len(s.messages))


def test_a_repeated_song_keeps_how_it_was_requested():
    lib = mock.MagicMock()
    from media.cache import CachedItemWrapper
    for user in (PANEL, SLASH):
        assert CachedItemWrapper(lib, 'A', 'url', user).again().user.from_panel is user.from_panel
