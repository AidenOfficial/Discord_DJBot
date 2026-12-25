# coding=utf-8
"""/autopilot 斜杠命令和面板上的 Autopilot 按钮(commands/playback.cmd_autopilot)。"""
import os
import sys
import types
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from bot import autopilot  # noqa: E402
from bot.discord_users import Requester  # noqa: E402
from tests.test_autopilot import Base  # noqa: E402


class SlashTest(Base):
    def setUp(self):
        super().setUp()
        import constants
        constants.load_lang('en_US')
        self.sent = []
        self.session.send_msg = lambda msg, ctx, button=False: self.sent.append(('button' if button else 'reply', msg))
        self.session.send_channel_msg = lambda msg: self.sent.append(('channel', msg))

    def run_cmd(self, silent=False, **options):
        from commands import playback
        ctx = types.SimpleNamespace(options=options, actor=77, silent=silent)
        playback.cmd_autopilot(self.session, Requester('Aiden', '77'), ctx, 'autopilot', '')

    def test_on_vibe_off(self):
        self.run_with_claude([('A', 'x')])
        self.run_cmd()
        self.assertEqual('autoplay', self.session.playlist.mode)
        self.run_cmd(vibe='city <b>pop</b>')
        self.assertIn('city &lt;b&gt;pop&lt;/b&gt;', self.sent[-1][1])
        self.assertEqual(['A'], [w.id for w in self.session.playlist])
        self.run_cmd(off=True)
        self.assertEqual('one-shot', self.session.playlist.mode)
        self.assertEqual(3, len(self.sent))

    def test_vibe_reply_cannot_ping_link_or_format(self):
        # the sentence somebody typed is shown back in Discord: no mentions, links, markdown or line breaks
        from bot.discord_format import html_to_markdown
        self.run_with_claude([('A', 'x')])
        self.run_cmd(vibe='@everyone **loud** [free](https://evil.example) <@123> # big')
        shown = html_to_markdown(self.sent[-1][1])
        self.assertNotIn('@everyone', shown)
        self.assertNotIn('<@123>', shown)
        self.assertNotIn('**loud**', shown)
        self.assertNotIn('[free](', shown)
        self.assertIn('\\*\\*loud\\*\\*', shown)

    def test_no_key_is_a_friendly_reply(self):
        self.run_with_claude()
        with mock.patch.dict(os.environ, {'ANTHROPIC_API_KEY': ''}):
            self.run_cmd(vibe='city pop')
        self.assertIn("isn't switched on", self.sent[-1][1])

    def test_slash_and_web_share_the_person_limit(self):
        self.run_with_claude()
        for i in range(5):
            autopilot.start(self.session, 'u', f'v{i}', person='discord:77')  # 网页上绑定了同一个 Discord 账号
        self.run_cmd(vibe='city pop')
        self.assertIn('min', self.sent[-1][1])

    def test_panel_button_with_an_empty_library_tells_the_presser(self):
        # 面板按钮不回复(结果看面板),可没歌可挑时面板不会变
        with mock.patch.object(autopilot, 'library_has_songs', lambda gid: False):
            self.run_cmd(silent=True)
        [(where, message)] = self.sent
        self.assertEqual('button', where)
        self.assertIn('library is empty', message)


if __name__ == '__main__':
    unittest.main()
