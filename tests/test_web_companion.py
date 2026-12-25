# coding=utf-8
"""跟着电脑放歌:本机回环配对(一次性码、令牌只给发起的那台电脑)、令牌鉴权和撤销、
上报后 bot 进语音频道 / 换歌 / 跟着暂停继续、不抢别人在用的 bot;搜索结果挑选。"""
import os
import sys
import types
from urllib.parse import parse_qs, urlparse

import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import variables as var  # noqa: E402
from media import track_match  # noqa: E402
from tests.test_web_activity import USER, VOICE, env  # noqa: E402,F401
from tests.test_web_auth_discord import login  # noqa: E402
from tests.test_web_guilds import HOME  # noqa: E402

ORIGIN = {'Origin': 'https://music.example.test'}
PORT = 51234
STATE = 'S' * 24


# ---- 替身 ----------------------------------------------------------------------

class Queue(list):
    def __init__(self):
        super().__init__()
        self.current_index = -1

    def insert(self, index, item):
        super().insert(index, item)
        if index <= self.current_index:
            self.current_index += 1

    def current_item(self):
        return self[self.current_index] if 0 <= self.current_index < len(self) else False


class SyncSession:
    """DJBot 里 web_companion 用到的那几样。"""

    def __init__(self, channel=None, humans=None):
        self.playlist = Queue()
        self.is_pause = True
        self.channel = channel
        self.humans = humans or {}
        self.calls = []

    def my_channel_id(self):
        return self.channel

    def move_to_channel(self, channel_id, reason=''):
        self.calls.append(('move', channel_id))
        self.channel = channel_id
        return True

    def humans_by_channel(self):
        return self.humans

    def channel_display_name(self, channel_id):
        return 'Lounge'

    def play(self, index=-1, start_at=0):
        self.calls.append(('play', index, round(start_at)))
        self.playlist.current_index = index
        self.is_pause = False

    def pause(self):
        self.calls.append(('pause',))
        self.is_pause = True

    def resume(self):
        self.calls.append(('resume',))
        self.is_pause = False


class InlinePool:
    def submit(self, fn, *args):
        fn(*args)


@pytest.fixture
def sync(env, monkeypatch):  # noqa: F811
    import web_companion
    session = SyncSession()
    monkeypatch.setattr(env.hub, 'session_for', lambda gid, create=True: session if gid == HOME else None)
    monkeypatch.setattr(web_companion, '_pool', InlinePool())
    monkeypatch.setattr(web_companion, '_follows', {})
    resolved = []

    def resolve(title, artist='', duration=0):
        resolved.append((title, artist))
        return None if title == 'Nothing' else f'https://www.youtube.com/watch?v={len(resolved)}'

    monkeypatch.setattr(web_companion.track_match, 'resolve', resolve)
    monkeypatch.setattr(web_companion, 'get_cached_wrapper_from_scrap',
                        lambda **kw: types.SimpleNamespace(id='id:' + kw['url'], user=kw['user']))
    token = web_companion.issue_token(USER, 'Alice', 'Desk')
    return types.SimpleNamespace(session=session, token=token, resolved=resolved, mod=web_companion)


def report(env, token, **track):  # noqa: F811
    body = {'title': 'Rasen (feat. Ado)', 'artist': 'jon-YAKITORY', 'duration': 230, 'position': 0,
            'playing': True, 'app': 'Spotify.exe'}
    body.update(track)
    return env.client.post('/api/companion/now-playing', json=body, headers={'Authorization': f'Bearer {token}'})


def status(env, token):  # noqa: F811
    return env.client.get('/api/companion/status', headers={'Authorization': f'Bearer {token}'}).get_json()


# ---- 配对 ----------------------------------------------------------------------

def pair_page(env, port=PORT, state=STATE, device='Desk'):  # noqa: F811
    return env.client.get(f'/companion?port={port}&state={state}&device={device}')


def test_pairing_gives_a_one_time_code_to_the_local_app(env):  # noqa: F811
    login(env.client)
    page = pair_page(env)
    assert page.status_code == 200
    assert 'Desk' in page.get_data(as_text=True)
    # 只为这一个本机端口放开表单去向
    assert f"form-action 'self' http://127.0.0.1:{PORT}" in page.headers['Content-Security-Policy']

    rv = env.client.post('/api/companion/approve', data={'port': PORT, 'state': STATE, 'device': 'Desk'},
                         headers=ORIGIN)
    assert rv.status_code == 303
    target = urlparse(rv.headers['Location'])
    assert (target.scheme, target.hostname, target.port, target.path) == ('http', '127.0.0.1', PORT, '/callback')
    query = parse_qs(target.query)
    assert query['state'] == [STATE]

    got = env.client.post('/api/companion/token', json={'code': query['code'][0]})
    assert got.status_code == 200
    data = got.get_json()
    assert data['user'] == 'Alice' and len(data['token']) > 30
    # 码只能用一次
    assert env.client.post('/api/companion/token', json={'code': query['code'][0]}).status_code == 400
    # 页面上能看到这台电脑
    assert 'Desk' in env.client.get('/companion').get_data(as_text=True)


def test_pairing_needs_login_and_same_site_form(env):  # noqa: F811
    form = {'port': PORT, 'state': STATE, 'device': 'Desk'}
    assert env.client.post('/api/companion/approve', data=form, headers=ORIGIN).status_code == 401
    assert pair_page(env).status_code == 302  # 跳去 Discord 登录
    login(env.client)
    evil = env.client.post('/api/companion/approve', data=form, headers={'Origin': 'https://evil.example'})
    assert evil.status_code == 403
    # Origin: null(Referrer-Policy: no-referrer 的页面)只有浏览器说是同站时才放行
    for site in ('cross-site', 'same-site', None):
        headers = {'Origin': 'null'} if site is None else {'Origin': 'null', 'Sec-Fetch-Site': site}
        assert env.client.post('/api/companion/approve', data=form, headers=headers).status_code == 403


def test_pairing_form_with_null_origin_from_our_own_page(env):  # noqa: F811
    # 实测 Brave / Chrome:配对页是 no-referrer,点「允许」时带的是 Origin: null + Sec-Fetch-Site: same-origin
    login(env.client)
    rv = env.client.post('/api/companion/approve', data={'port': PORT, 'state': STATE, 'device': 'Desk'},
                         headers={'Origin': 'null', 'Sec-Fetch-Site': 'same-origin'})
    assert rv.status_code == 303


@pytest.mark.parametrize('port,state', [(80, STATE), ('x', STATE), (PORT, 'short'), (PORT, 'bad state!' * 3)])
def test_pairing_rejects_bad_links(env, port, state):  # noqa: F811
    login(env.client)
    assert pair_page(env, port=port, state=state).status_code == 400
    rv = env.client.post('/api/companion/approve', data={'port': port, 'state': state}, headers=ORIGIN)
    assert rv.status_code == 400


def test_expired_code_is_refused(env, monkeypatch):  # noqa: F811
    import web_companion
    code = web_companion.new_code(USER, 'Alice', 'Desk', PORT)
    real = web_companion.time.time
    monkeypatch.setattr(web_companion.time, 'time', lambda: real() + web_companion.CODE_TTL + 1)
    assert env.client.post('/api/companion/token', json={'code': code}).status_code == 400


def test_token_auth_revoke_and_logout(env, sync):  # noqa: F811
    assert report(env, 'nope').status_code == 401
    assert report(env, sync.token).status_code == 200

    login(env.client)
    short = sync.mod.devices_of(USER)[0]['id']
    rv = env.client.post('/api/companion/revoke', data={'id': short}, headers=ORIGIN)
    assert rv.status_code == 303
    assert report(env, sync.token).status_code == 401

    other = sync.mod.issue_token(USER, 'Alice', 'Laptop')
    headers = {'Authorization': f'Bearer {other}'}
    assert env.client.post('/api/companion/logout', headers=headers).status_code == 200
    assert report(env, other).status_code == 401


def test_cannot_revoke_someone_elses_pc(env, sync):  # noqa: F811
    theirs = sync.mod.issue_token('77', 'Bob', 'BobPC')
    short = sync.mod.lookup_token(theirs)[0][:16]
    login(env.client)
    env.client.post('/api/companion/revoke', data={'id': short}, headers=ORIGIN)
    assert sync.mod.lookup_token(theirs) is not None


# ---- 跟着放 --------------------------------------------------------------------

def test_new_song_joins_the_voice_channel_and_plays_now(env, sync):  # noqa: F811
    report(env, sync.token)
    assert sync.session.calls == [('move', int(VOICE)), ('play', 0, 0)]
    assert sync.resolved == [('Rasen (feat. Ado)', 'jon-YAKITORY')]
    wrapper = sync.session.playlist[0]
    assert (wrapper.user, wrapper.user.discord_id) == ('Alice', USER)
    assert wrapper.user.from_panel  # 不在频道里发文字(bot.notices.tell_channel)
    data = status(env, sync.token)
    assert data['status'] == 'playing' and data['guild'] == 'Home' and data['channel'] == 'Lounge'


def test_next_song_goes_right_after_the_current_one(env, sync):  # noqa: F811
    sync.session.channel = int(VOICE)
    sync.session.playlist.extend(['a', 'b', 'c'])
    sync.session.playlist.current_index = 1
    report(env, sync.token)
    assert sync.session.playlist[2].id.startswith('id:') and sync.session.calls[-1] == ('play', 2, 0)


def test_pause_and_resume_follow_the_pc(env, sync):  # noqa: F811
    report(env, sync.token)
    report(env, sync.token, playing=False, position=40)
    assert sync.session.calls[-1] == ('pause',)
    report(env, sync.token, playing=True, position=41)
    assert sync.session.calls[-1] == ('resume',)
    assert len(sync.resolved) == 1  # 同一首不会再搜


def test_someone_else_skipped_so_leave_it(env, sync):  # noqa: F811
    report(env, sync.token)
    sync.session.playlist.append(types.SimpleNamespace(id='theirs'))
    sync.session.playlist.current_index = 1
    calls = len(sync.session.calls)
    report(env, sync.token, playing=False)
    assert len(sync.session.calls) == calls
    assert status(env, sync.token)['status'] == 'overridden'


def test_joining_mid_song_starts_at_the_same_place(env, sync):  # noqa: F811
    report(env, sync.token, position=95)
    assert sync.session.calls[-1][0] == 'play' and 95 <= sync.session.calls[-1][2] <= 96


def test_paused_new_song_waits(env, sync):  # noqa: F811
    report(env, sync.token, playing=False)
    assert sync.resolved == [] and not any(c[0] == 'play' for c in sync.session.calls)


def test_no_match_is_reported(env, sync):  # noqa: F811
    report(env, sync.token, title='Nothing')
    assert status(env, sync.token)['status'] == 'no_match'
    assert not any(c[0] == 'play' for c in sync.session.calls)


def test_not_in_voice(env, sync):  # noqa: F811
    env.hub.voice.clear()
    assert report(env, sync.token).get_json()['status'] == 'not_in_voice'
    assert sync.session.calls == []


def test_does_not_take_the_bot_from_other_listeners(env, sync):  # noqa: F811
    sync.session.channel = 999
    sync.session.humans = {999: [types.SimpleNamespace(id=7)]}
    report(env, sync.token)
    assert sync.session.calls == []
    assert status(env, sync.token)['status'] == 'busy_elsewhere'


def test_banned_user_is_refused(env, sync):  # noqa: F811
    var.store.add_rule(HOME, 'user_ban', USER)  # 本服务器的封禁(规则同斜杠命令)
    assert report(env, sync.token).get_json()['status'] == 'banned'
    assert sync.session.calls == []


def test_report_needs_a_title(env, sync):  # noqa: F811
    assert report(env, sync.token, title='  ').status_code == 400


# ---- 挑搜索结果 ----------------------------------------------------------------

def test_youtube_music_song_with_matching_title_wins():
    music = [{'id': 'm1', 'title': 'Rasen (feat. Ado)'}, {'id': 'm2', 'title': 'Shikabanese'}]
    assert track_match.pick('Rasen (feat. Ado)', 'jon-YAKITORY', 233, music, []) == \
        'https://www.youtube.com/watch?v=m1'


def test_video_fallback_prefers_title_artist_and_length():
    videos = [
        {'id': 'r', 'title': 'Rasen REACTION', 'uploader': 'someone', 'duration': 600},
        {'id': 'x', 'title': 'Rasen extended 1 hour', 'uploader': 'loops', 'duration': 3600},
        {'id': 'ok', 'title': '蝸旋 / jon-YAKITORY feat. Ado - Rasen', 'uploader': 'jon -YAKITORY', 'duration': 233},
    ]
    music = [{'id': 'm', 'title': 'Something else'}]
    assert track_match.pick('Rasen (feat. Ado)', 'jon-YAKITORY', 230, music, videos) == \
        'https://www.youtube.com/watch?v=ok'


def test_nothing_plausible():
    assert track_match.pick('Rasen', 'x', 200, [], []) is None
    assert track_match.pick('Rasen', 'x', 200, [], [{'id': 'z', 'title': 'Cooking show REACTION',
                                                     'duration': 900}]) is None


def test_core_title_and_artists():
    assert track_match.core_title('Hey Jude - Remastered 2015') == 'hey jude'
    assert track_match.core_title('Ｒａｓｅｎ【feat. Ado】') == 'rasen'
    assert track_match._artist_names('A, B & C') == ['a', 'b', 'c']
