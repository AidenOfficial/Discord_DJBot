# coding=utf-8
"""Song names (and other names strangers write) on Discord: chat lines, the now-playing embed, the voice
channel status and the bot's presence. Video titles, radio ICY titles and typed corrections are all
attacker-chosen, so every sink goes through one helper in bot/discord_format.py (tests/test_guards.py
fails when a name is put into a Discord-bound string without it)."""
import os
import re
import sys
import types

import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import constants  # noqa: E402
import variables as var  # noqa: E402
from bot import discord_format as fmt  # noqa: E402
from bot import notices  # noqa: E402
from bot import now_playing as np  # noqa: E402

EVIL = [
    '@everyone',
    '@here look',
    '<@123456789012345678> hi',
    '<@&42> <#42> </play:42> <:x:42> <t:0:R>',
    '[click](https://evil.example)',
    '**bold** __under__ ~~gone~~ ||spoiler||',
    '`code` ```block```',
    '</b><a href="https://evil.example">x</a>',
    'first line\nsecond line\u2028third\r\n# heading',
    '> quoted',
    '# big title',
    '- list item',
]


@pytest.fixture(autouse=True)
def lang(monkeypatch):
    constants.load_lang('en_US')
    monkeypatch.setattr(var, 'music_db', None)


def inert(out, payload):
    """out is what Discord gets for a message that carried payload."""
    assert '@everyone' not in out and '@here' not in out
    assert not re.search(r'<([@#:]|a:|t:|/[\w -]+:)', out), out  # <@id> <#id> </cmd:id> <:emoji:id> <t:..>
    # a bare URL may auto-link (acceptable); a masked link [text](url) must not form
    assert not re.search(r'(?<!\\)\]\(<?https://evil', out), out
    for marker in ('**bold**', '__under__', '~~gone~~', '||spoiler||', '`code`'):
        if marker in payload:
            assert marker not in out, out
    if '\n' in payload or '\u2028' in payload:
        assert 'second line' not in out.split('first line', 1)[0]
        assert '\n' not in out.split('first line', 1)[1].split('third', 1)[0], out
    assert not re.search(r'(^|\n)(#|>|-) ', out.replace('\\#', '').replace('\\>', '').replace('\\-', '')), out


# ---- helpers -------------------------------------------------------------------

@pytest.mark.parametrize('payload', EVIL)
def test_chat_text_through_the_markdown_converter(payload):
    inert(fmt.html_to_markdown(f"Queued <b>{fmt.chat_text(payload)}</b>."), payload)


@pytest.mark.parametrize('payload', EVIL)
def test_embed_text(payload):
    inert(fmt.embed_text(payload, 256), payload)


@pytest.mark.parametrize('payload', EVIL)
def test_plain_text(payload):
    out = fmt.plain_text(payload, 128)
    assert '\n' not in out and '\u2028' not in out
    assert '@everyone' not in out and not re.search(r'<([@#:]|a:|t:|/[\w -]+:)', out)


def test_plain_names_stay_readable():
    assert fmt.html_to_markdown(f"<b>{fmt.chat_text('周杰伦 — 晴天 (Live)')}</b>") == '**周杰伦 — 晴天 (Live)**'
    assert fmt.embed_text('Lemon', 256) == 'Lemon'
    assert fmt.embed_text('a_b', 256) == 'a\\_b'
    assert fmt.plain_text('AC/DC', 128) == 'AC/DC'


def test_cutting_never_leaves_half_an_escape():
    text = '*' * 300
    out = fmt.embed_text(text, 101)
    assert len(out) <= 101 and out.endswith('…')
    assert re.fullmatch(r'(\\\*)+…', out)


# ---- sinks ---------------------------------------------------------------------

def url_item(title):
    from media.item import dict_to_item
    import media.url  # noqa: F401  (registers the url type)
    return dict_to_item({'id': 'a' * 32, 'type': 'url', 'title': title, 'path': '', 'tags': [], 'keywords': '',
                         'url': 'https://www.youtube.com/watch?v=x', 'duration': 10, 'ready': 'yes',
                         'thumbnail': None})


@pytest.mark.parametrize('payload', EVIL)
def test_chat_lines_about_a_song(payload):
    item = url_item(payload)
    line = fmt.html_to_markdown(constants.tr_cli('file_added', item=item.format_song_string(payload, 'g1')))
    inert(line, payload)
    inert(fmt.html_to_markdown(item.format_current_playing('someone', 'g1')), payload)
    inert(fmt.html_to_markdown(item.format_song_string(payload, 'g1', autoplay=True)), payload)


@pytest.mark.parametrize('payload', EVIL)
def test_cannot_play_notice(payload):
    error = types.SimpleNamespace(reason='network', params={})
    inert(fmt.html_to_markdown(notices._message(payload, payload, error)), payload)


def snap(title, artist='', album='', requester=''):
    return {'id': 'a' * 32, 'status': 'playing', 'active': True, 'title': title, 'artist': artist, 'album': album,
            'url': '', 'live': False, 'duration': 100, 'position': 1, 'autoplay': False, 'requester': requester,
            'mode': 'one-shot', 'index': 1, 'total': 1, 'volume': 50, 'cover_key': None, 'cover_path': None, 'cover_b64': None}


@pytest.mark.parametrize('payload', EVIL)
def test_now_playing_embed(payload):
    panel = np.build_panel(snap(payload, artist=payload, album=payload, requester=payload))
    inert(panel['title'], payload)
    for _, value in panel['fields']:
        inert(value, payload)
    assert '\n' not in panel['footer'] and '@everyone' not in panel['footer']
    inert(np.build_ended(snap(payload))['title'], payload)


@pytest.mark.parametrize('payload', EVIL)
def test_voice_status(payload):
    inert(np.voice_status(snap(payload, artist=payload)), payload)


def test_voice_status_long_name():
    status = np.voice_status(snap('*' * 500 + '@everyone', artist='[x](https://evil.example)'))
    # an escaped '*' is two characters, so the cut may land one short of the limit
    assert np.VOICE_STATUS_MAX - 1 <= len(status) <= np.VOICE_STATUS_MAX
    assert status.endswith('\\*…') and '@everyone' not in status
    status = np.voice_status(snap('x' * 499 + '\n@everyone'))
    assert len(status) <= np.VOICE_STATUS_MAX and '\n' not in status
