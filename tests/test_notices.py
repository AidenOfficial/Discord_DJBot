# coding=utf-8
"""点的歌放不了时一定有人告诉点歌的人:每一条把歌移出队列的路径都要留下 Discord 消息
和网页提示(bot/notices.py),说的是同一个原因,只说一次,只说给排着这首歌的服务器。"""
import json
import os
import re
import sys
from unittest import mock

import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import constants  # noqa: E402
import variables as var  # noqa: E402
from bot import downloads, notices  # noqa: E402
from bot.discord_users import Requester  # noqa: E402
from bot.player import PlayerMixin  # noqa: E402
from media import failure  # noqa: E402
from media import playlist as mp  # noqa: E402
from media.cache import discard_everywhere  # noqa: E402
from media.item import BlockedHereError, PreparationFailedError, SongError, ValidationFailedError  # noqa: E402
from tests.test_queue_integrity import FakeProc, Player, fill, ids  # noqa: E402
from tests.test_shared_cache import SharedCacheBase, W  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def reasons(session):
    return [(n['title'], n['reason']) for n in notices.recent(session)]


class Session(Player):
    """async_download_next / _prefetch_upcoming / start_download 走真实代码。"""
    async_download_next = PlayerMixin.async_download_next


class EveryDropIsReportedTest(SharedCacheBase):
    def session(self, names, ready='yes'):
        s = Session()
        s.set_playlist(fill(mp.RepeatPlaylist(), [W(n, ready) for n in names], 0))
        self.queues.append(s.playlist)
        return s

    def assert_told(self, session, title, reason):
        self.assertEqual([(title, reason)], reasons(session))
        self.assertEqual(1, len(session.messages))
        self.assertIn(title, session.messages[0])
        self.assertIn('requested by u', session.messages[0])
        self.assertNotIn(title, ids(session.playlist))

    # ---- 播放循环 ----

    def test_failed_download(self):
        s = self.session('AB')
        var.cache['A'].ready = 'failed'
        var.cache['A'].failure = PreparationFailedError(reason='rate_limited')
        s.wait_for_ready = True
        s.run(1)
        self.assert_told(s, 'A', 'rate_limited')
        self.assertIn('the bot comes by too often', s.messages[0])

    def test_failed_without_a_known_reason(self):
        s = self.session('AB')
        var.cache['A'].ready = 'failed'
        s.wait_for_ready = True
        s.run(1)
        self.assert_told(s, 'A', 'network')

    def test_each_server_waiting_for_it_is_told(self):
        a, b = self.session('AB'), self.session('CA')
        var.cache['A'].ready = 'failed'
        var.cache['A'].failure = PreparationFailedError(reason='unavailable')
        a.wait_for_ready = True
        a.run(1)
        self.assert_told(a, 'A', 'unavailable')
        self.assertEqual([], reasons(b))      # 还没轮到,到时会再试一次下载
        b.playlist.current_index = 1
        b.wait_for_ready = True
        b.run(1)
        self.assert_told(b, 'A', 'unavailable')

    def test_failed_prefetch_gets_its_retry_before_being_dropped(self):
        s = self.session('AB')
        var.cache['A'].ready = 'failed'
        s.wait_for_ready = True
        downloads.begin('A')                  # start_download 正在重试
        s.run(1)
        self.assertEqual(['A', 'B'], ids(s.playlist))
        self.assertEqual([], s.messages)

    def test_download_that_never_starts(self):
        s = self.session('AB', ready='validated')
        s.wait_for_ready = True
        s.run(PlayerMixin.MAX_DOWNLOAD_KICKS + 2)   # 补发几次,判失败,移出队列
        self.assert_told(s, 'A', 'network')

    def test_song_deleted_by_someone_else(self):
        s = self.session('AB')
        s.wait_for_ready = True
        var.cache.pop('A')
        s.run(1)
        self.assert_told(s, 'A', 'removed')   # 缓存里已经没了,歌名还说得出来

    def test_undecodable_file(self):
        s = self.session('AB')
        s.thread = FakeProc(1)
        s.run(1)
        self.assert_told(s, 'A', 'unplayable')

    def test_file_without_any_sound(self):
        s = self.session('AB')
        s.thread = FakeProc(0)                # ffmpeg 正常退出,但一个采样都没给
        s.run(1)
        self.assert_told(s, 'A', 'unplayable')

    def test_song_played_to_the_end_is_not_a_failure(self):
        s = self.session('AB')
        s.thread, s.read_pcm_size, s.playhead = FakeProc(0), 48000 * 4 * 30, 30
        s.run(1)
        self.assertEqual([], s.messages)

    def test_resuming_at_the_very_end_is_not_a_failure(self):
        s = self.session('AB')
        s.thread, s.playhead = FakeProc(0), 99.9
        s.run(1)
        self.assertEqual([], s.messages)

    def test_radio_that_does_not_answer(self):
        s = self.session('AB')
        var.cache['A'].type = 'radio'
        s.playlist[0].type = 'radio'
        s.thread = FakeProc(1)
        s.run(1)
        self.assert_told(s, 'A', 'stream_down')

    def test_live_stream_that_ended(self):
        s = self.session('AB')
        var.cache['A'].type = s.playlist[0].type = 'livestream'
        for _ in range(PlayerMixin.LIVESTREAM_MAX_RETRIES + 1):
            s.wait_for_ready = False
            s.thread = FakeProc(0)
            s.run(1)
        self.assert_told(s, 'A', 'stream_down')

    def test_song_fails_validation_when_its_turn_comes(self):
        s = self.session('AB', ready='validated')
        var.cache['A'].validate = mock.Mock(side_effect=ValidationFailedError(reason='login'))
        s.playlist.current_index = -1
        with mock.patch.object(Session, 'async_download', lambda self, w: w.validate()):
            s.run(3)
        self.assertIn(('A', 'login'), reasons(s))

    def test_unexpected_error_in_the_loop(self):
        s = self.session('AB')
        with mock.patch.object(s, '_loop_iteration', side_effect=[RuntimeError('boom'), SystemExit]), \
                pytest.raises(SystemExit):
            s.loop()
        self.assertEqual([('A', 'error')], reasons(s))

    # ---- 下载线程 ----

    def test_validation_failure_in_the_download_thread(self):
        a, b = self.session('AB', ready='validated'), self.session('CA')
        var.cache['A'].validate = mock.Mock(side_effect=ValidationFailedError(
            reason='too_long', duration='3:00:00', max='1:00:00'))
        wrapper = a.playlist[0]
        downloads.begin('A')
        self.assertFalse(a._download(wrapper))
        self.assert_told(a, 'A', 'too_long')
        self.assertIn('3:00:00', a.messages[0])
        self.assert_told(b, 'A', 'too_long')  # 另一个服务器也说同一个原因
        self.assertEqual({'duration': '3:00:00', 'max': '1:00:00'}, notices.recent(b)[0]['params'])

    def test_song_blocked_in_one_server_only(self):
        a, b = self.session('AB', ready='validated'), self.session('CA')
        var.cache['A'].validate = mock.Mock(side_effect=BlockedHereError(reason='banned'))
        downloads.begin('A')
        self.assertFalse(a._download(a.playlist[0]))
        self.assert_told(a, 'A', 'banned')
        self.assertEqual(([], ['C', 'A']), (b.messages, ids(b.playlist)))

    def test_unexpected_error_in_the_download_thread(self):
        s = self.session('AB', ready='validated')
        var.cache['A'].validate = mock.Mock(side_effect=TypeError('None > 60'))
        downloads.begin('A')
        self.assertFalse(s._download(s.playlist[0]))
        self.assert_told(s, 'A', 'error')

    def test_download_failure_is_told_once_by_the_loop(self):
        for error, reason in ((PreparationFailedError(reason='too_big', max='300 MB'), 'too_big'),
                              (OSError('disk full'), 'error')):
            with self.subTest(reason):
                self.queues.clear()
                var.cache.clear()
                s = self.session('AB', ready='validated')
                var.cache['A'].prepare = mock.Mock(side_effect=error)
                downloads.begin('A')
                self.assertFalse(s._download(s.playlist[0]))
                self.assertEqual([], s.messages)      # 可能只是提前下载:轮到它时还会再试
                s.wait_for_ready = True
                s.run(1)
                self.assert_told(s, 'A', reason)

    def test_queue_cleared_while_checking_is_not_a_failure(self):
        # 以前 is_ready() 在这里抛 ItemNotCachedError,打死下载线程
        for step in ('validate', 'prepare'):
            with self.subTest(step):
                self.queues.clear()
                var.cache.clear()
                s = self.session('AB', ready='validated')
                wrapper, item = s.playlist[0], var.cache['A']
                item.prepare = lambda: True

                def cleared(result=True):
                    var.cache.pop('A', None)
                    return result

                setattr(item, step, cleared)
                downloads.begin('A')
                s._download(wrapper)
                self.assertEqual([], s.messages)
                self.assertFalse(downloads.is_active('A'))

    # ---- 提前下载、校验线程 ----

    def test_next_song_fails_while_looking_ahead(self):
        s = self.session('ABC', ready='validated')
        var.cache['A'].ready = 'yes'
        var.cache['B'].validate = mock.Mock(side_effect=ValidationFailedError(reason='unavailable'))
        with mock.patch.object(Session, 'async_download', lambda self, w: w.validate()):
            s.async_download_next()
        self.assert_told(s, 'B', 'unavailable')
        self.assertIn('A', ids(s.playlist))

    def test_next_song_vanishing_does_not_stop_the_current_one(self):
        s = self.session('ABC', ready='validated')
        var.cache['A'].ready = 'yes'
        var.cache.pop('B')
        s.async_download_next()               # 以前抛出来,主循环把正在放的 A 停掉
        self.assertEqual([('B', 'removed')], reasons(s))

    def test_validation_thread(self):
        for error, reason in ((ValidationFailedError(reason='unreadable'), 'unreadable'),
                              (BlockedHereError(reason='banned'), 'banned'),
                              (RuntimeError('boom'), 'error')):
            with self.subTest(reason):
                self.queues.clear()
                var.cache.clear()
                s = self.session('AB')
                var.cache['B'].validate = mock.Mock(side_effect=error)
                s.playlist.pending_items.append(s.playlist[1])
                s.playlist._validate_pending()
                self.assert_told(s, 'B', reason)

    def test_removed_from_the_library(self):
        a, b = self.session('AB'), self.session('C')
        discard_everywhere('B')
        self.assert_told(a, 'B', 'removed')
        self.assertEqual([], b.messages)

    # ---- 提示本身 ----

    def test_same_failure_seen_by_two_threads_is_told_once(self):
        s = self.session('AB')
        wrapper = s.playlist[0]
        notices.report(s, wrapper, SongError(reason='network'))
        notices.report(s, wrapper, SongError(reason='error'))
        self.assertEqual([('A', 'network')], reasons(s))
        self.assertEqual(1, len(s.messages))

    def test_requesting_it_again_is_told_again(self):
        s = self.session('A')
        notices.report(s, W('A'), SongError(reason='network'))
        notices.report(s, W('A'), SongError(reason='network'))
        self.assertEqual(2, len(s.messages))
        first, second = notices.recent(s)
        self.assertLess(first['id'], second['id'])

    def test_old_notices_expire(self):
        s = self.session('A')
        notices.report(s, W('A'), SongError(reason='network'))
        with mock.patch('bot.notices.time.time', return_value=notices.time.time() + notices.KEEP_SECONDS + 1):
            self.assertEqual([], notices.recent(s))

    def test_title_and_name_are_escaped_and_autoplay_is_not_a_person(self):
        s = self.session('A')
        wrapper = W('<b>X</b>')
        wrapper.user = '<i>me</i>'
        notices.report(s, wrapper, SongError(reason='network'))
        self.assertIn('&lt;b&gt;X&lt;/b&gt;', s.messages[0])
        self.assertIn('&lt;i&gt;me&lt;/i&gt;', s.messages[0])
        self.assertEqual('<b>X</b>', notices.recent(s)[0]['title'])  # 网页自己转义
        auto = W('Y')
        auto.user = 'AutoPlay'
        notices.report(s, auto, SongError(reason='network'))
        self.assertNotIn('AutoPlay', s.messages[1])
        named = W('Z')
        named.user = Requester('AutoPlay', 5)  # 真有人叫这个名字
        notices.report(s, named, SongError(reason='network'))
        self.assertIn('AutoPlay', s.messages[2])


def test_status_carries_the_notices_of_this_server_only():
    from tests.test_web_api import FakeBot, WebApiTestCase
    case = WebApiTestCase('test_status_with_current_item')
    case.setUp()
    try:
        assert case.client.get('/api/status').get_json()['notices'] == []
        other = FakeBot()
        other.send_channel_msg = var.bot.send_channel_msg = lambda msg: None
        constants.load_lang('en_US')
        wrapper = mock.Mock(spec=['format_title', 'user'], user='u')
        wrapper.format_title.return_value = 'Song'
        notices.report(other, wrapper, SongError(reason='network'))
        assert case.client.get('/api/status').get_json()['notices'] == []
        notices.report(var.bot, mock.Mock(user='u', _failure_told=False, format_title=lambda: 'Mine'),
                       SongError(reason='too_big', max='300 MB'))
        [notice] = case.client.get('/api/status').get_json()['notices']
        assert (notice['title'], notice['reason'], notice['params']) == ('Mine', 'too_big', {'max': '300 MB'})
    finally:
        case.tearDown()


# ---- 文案 ------------------------------------------------------------------------------

PARAMS = {'too_long': {'duration', 'max'}, 'too_big': {'max'}}


def placeholders(text):
    return set(re.findall(r'{(\w+)}', text))


@pytest.mark.parametrize('lang', ['en_US', 'zh_CN', 'ja_JP'])
def test_every_reason_has_a_discord_sentence(lang):
    with open(os.path.join(ROOT, 'lang', lang + '.json'), encoding='utf-8') as f:
        texts = json.load(f)['cli']
    assert {k[5:] for k in texts if k.startswith('fail_')} == set(failure.REASONS)
    for reason in failure.REASONS:
        assert placeholders(texts['fail_' + reason]) == PARAMS.get(reason, set()), reason
    assert placeholders(texts['cannot_play']) == {'item', 'reason'}
    assert placeholders(texts['cannot_play_requested']) == {'item', 'user', 'reason'}


@pytest.mark.parametrize('pack', ['en', 'zh-CN', 'ja'])
def test_every_reason_has_a_web_sentence(pack):
    with open(os.path.join(ROOT, 'webui', 'src', 'i18n', pack + '.ts'), encoding='utf-8') as f:
        texts = dict(re.findall(r"^\s*'notice\.(\w+)': (.+),$", f.read(), re.MULTILINE))
    assert set(texts) - {'label', 'heading'} == set(failure.REASONS)
    for reason in failure.REASONS:
        assert placeholders(texts[reason]) == PARAMS.get(reason, set()), reason


def test_every_reason_used_in_the_code_exists():
    used = set()
    for folder in ('bot', 'commands', 'media'):
        for base, _, files in os.walk(os.path.join(ROOT, folder)):
            for name in files:
                if name.endswith('.py'):
                    with open(os.path.join(base, name), encoding='utf-8') as f:
                        source = f.read()
                    used |= set(re.findall(r"Error\((?:self, )?reason='(\w+)'", source))
    assert used and used <= set(failure.REASONS)


@pytest.mark.parametrize('text, reason', [
    ('ERROR: [BiliBili] 1GJ411x7h7: This video may be deleted or geo-restricted. You might want to try a VPN',
     'unavailable'),
    ('ERROR: [youtube] x: Private video. Sign in if you have been granted access to this video', 'unavailable'),
    ('ERROR: [youtube] x: Video unavailable', 'unavailable'),
    ('ERROR: [youtube] x: Sign in to confirm you’re not a bot. Use --cookies', 'rate_limited'),
    ('ERROR: [BiliBili] x: Unable to download JSON metadata: HTTP Error 412: Precondition Failed', 'rate_limited'),
    ('ERROR: [youtube] x: Join this channel to get access to members-only content', 'login'),
    ('ERROR: [BiliBili] x: This is a supporter-only video', 'login'),
    ('ERROR: [youtube] x: Premieres in 3 hours', 'not_started'),
    ('ERROR: Unsupported URL: https://example.com/', 'unreadable'),
    ('ERROR: unable to download video data: HTTP Error 403: Forbidden', 'network'),
    ('ERROR: unable to write data: [Errno 28] No space left on device', 'error'),
    ('', 'unreadable'),
])
def test_classify(text, reason):
    assert failure.classify(text) == reason
