# coding=utf-8
"""/rbquery、/rbplay:回复用 bot 的语言,放不了的电台不说"排上了"。"""
import os
import sys
import types
from unittest import mock

import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import constants  # noqa: E402
from commands import sources  # noqa: E402


def station(n=0, url='https://radio.example/stream'):
    return {'stationuuid': f'id-{n}', 'name': f'Jazz {n}', 'countrycode': 'JP', 'codec': 'MP3', 'bitrate': 128,
            'tags': 'jazz', 'homepage': 'https://radio.example', 'url': url}


class FakeBot:
    def __init__(self):
        self.sent = []
        self.playlist = []

    def send_msg(self, msg, text=None):
        self.sent.append(msg)

    def async_download_next(self):
        pass


@pytest.fixture
def bot(monkeypatch):
    constants.load_lang('zh_CN')
    b = FakeBot()
    b.stations = [station()]
    monkeypatch.setattr(sources, 'RadioBrowser', lambda: types.SimpleNamespace(
        search=lambda name, name_exact: b.stations, station_by_uuid=lambda uuid: b.stations))
    wrapper = mock.Mock()
    wrapper.format_debug_string.return_value = 'radio'
    monkeypatch.setattr(sources, 'get_cached_wrapper_from_scrap', lambda **kw: wrapper)
    yield b
    constants.load_lang('en_US')


def test_results_are_in_the_bots_language(bot):
    sources.cmd_rb_query(bot, 'alice', None, 'rbquery', 'jazz')
    assert 'Jazz 0' in bot.sent[0] and '<th>电台</th>' in bot.sent[0] and 'Station' not in bot.sent[0]


def test_nothing_found_and_blank_query(bot):
    bot.stations = []
    sources.cmd_rb_query(bot, 'alice', None, 'rbquery', '<b>x')
    sources.cmd_rb_query(bot, 'alice', None, 'rbquery', '')
    assert bot.sent == [constants.tr_cli('rb_no_match', query='&lt;b&gt;x'),
                        constants.tr_cli('bad_parameter', command='rbquery')]


def test_too_many_to_list(bot):
    bot.stations = [station(n) for n in range(150)]             # 放得下:一行一个
    sources.cmd_rb_query(bot, 'alice', None, 'rbquery', 'jazz')
    assert bot.sent[-1].count('<br>id-') == 150
    bot.stations = [station(n) for n in range(500)]
    sources.cmd_rb_query(bot, 'alice', None, 'rbquery', 'jazz')
    assert bot.sent[-1] == constants.tr_cli('rb_too_many')


def test_play_says_queued_only_when_it_can_play(bot):
    sources.cmd_rb_play(bot, 'alice', None, 'rbplay', 'id-0')
    assert bot.sent[-1].startswith(constants.tr_cli('rb_added')) and len(bot.playlist) == 1
    bot.stations = [station(url='-1')]
    sources.cmd_rb_play(bot, 'alice', None, 'rbplay', 'id-0')
    assert bot.sent[1:] == [constants.tr_cli('rb_unplayable')] and len(bot.playlist) == 1
