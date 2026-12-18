# coding=utf-8
"""存在 settings 库里的 Discord token 和服务器列表不能出现在任何日志、日志面板、接口响应,
也不能被读写整张设置表的代码带到别处。

登录、续期、Discord 拒绝、请求出错、重启、退出都走一遍,日志按 DEBUG 全部收下来,
再以 bot 主人的身份把会返回设置或日志的接口都请求一遍,最后找 token 和服务器名的"金丝雀"值。"""
import logging
import os
import sqlite3
import sys

import pytest
import requests

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import variables as var  # noqa: E402
import web_logs  # noqa: E402
from bot import logbuffer  # noqa: E402
from tests import test_hardening_auth  # noqa: E402
from tests.test_web_auth_discord import FakeResp, login  # noqa: E402
from tests.test_web_guilds import OWNER  # noqa: E402

env = test_hardening_auth.env

CANARY = 'TOKEN-CANARY'
GUILD_CANARY = 'GUILD-CANARY'
# 只在这个人的 Discord 服务器列表里、bot 不服务的服务器:哪个响应都不该提到它
PRIVATE_GUILD = {'id': '987654321', 'name': GUILD_CANARY + '-private', 'icon': None, 'owner': True,
                 'permissions': '8'}

ENDPOINTS = ('/api/me', '/api/guilds', '/api/guild/settings', '/api/guild/bans', '/api/status',
             '/api/logs?level=DEBUG&limit=2000', '/api/logs/download?level=DEBUG', '/api/activity/config',
             '/api/companion/status')


class Capture(logging.Handler):
    def __init__(self):
        super().__init__(logging.DEBUG)
        self.setFormatter(logging.Formatter('%(levelname)s %(name)s %(message)s'))
        self.lines = []

    def emit(self, record):
        self.lines.append(self.format(record))


@pytest.fixture
def capture(monkeypatch):
    handler = Capture()
    buf = logbuffer.LogBuffer(capacity=5000)
    buf.setLevel(logging.DEBUG)
    monkeypatch.setattr(web_logs, 'buffer', buf)
    loggers = [logging.getLogger(), logging.getLogger('bot'), logging.getLogger('werkzeug')]
    levels = [lg.level for lg in loggers]
    for lg in loggers:
        lg.setLevel(logging.DEBUG)
        lg.addHandler(handler)
    logging.getLogger('bot').addHandler(buf)
    yield handler, buf
    logging.getLogger('bot').removeHandler(buf)
    for lg, level in zip(loggers, levels):
        lg.removeHandler(handler)
        lg.setLevel(level)


def canary_tokens(fake):
    def issue():
        fake.issued += 1
        return FakeResp(200, {'access_token': f'{CANARY}-access-{fake.issued}',
                              'refresh_token': f'{CANARY}-refresh-{fake.issued}',
                              'expires_in': 604800, 'token_type': 'Bearer', 'scope': 'identify guilds'})
    fake._token = issue


def invalid_header(value):
    # requests 自己的写法(requests.utils._validate_header_part):把整个头的值贴进异常文字
    return requests.exceptions.InvalidHeader(
        f"Invalid leading whitespace, reserved character(s), or return character(s) in header value: {value!r}")


def test_saved_tokens_never_leave_the_settings_row(env, capture, monkeypatch):
    handler, buf = capture
    canary_tokens(env.discord)
    env.discord.user = dict(env.discord.user, id=OWNER)
    env.discord.guilds = env.discord.guilds + [PRIVATE_GUILD]
    auth = env.auth
    bodies = []

    def hit_everything(client):
        for path in ENDPOINTS:
            rv = client.get(path)
            assert rv.status_code < 500, path
            bodies.append((path, rv.get_data(as_text=True) + repr(dict(rv.headers))))
        with client.session_transaction() as s:
            bodies.append(('session', repr(dict(s))))

    bodies.append(('callback', login(env.client).get_data(as_text=True)))
    assert CANARY in env.db.get(auth.SAVED_SECTION, OWNER)      # 金丝雀确实存进去了
    hit_everything(env.client)

    # 拉服务器列表时 requests 报错,异常文字里带着 Authorization 头
    entry = auth._cache[OWNER]
    entry['fetched_at'] = 0
    real_get, real_post = auth.requests.get, auth.requests.post

    def bad_get(url, headers=None, **kw):
        raise invalid_header(headers['Authorization'])
    monkeypatch.setattr(auth.requests, 'get', bad_get)
    auth.discord_guilds(OWNER)
    # 续期时报错,异常文字里带着整个请求体(refresh token、client secret)
    entry['retry_at'] = 0
    entry['token']['expires_at'] = 0

    def bad_post(url, data=None, **kw):
        raise invalid_header(repr(data))
    monkeypatch.setattr(auth.requests, 'post', bad_post)
    auth.discord_guilds(OWNER)
    monkeypatch.setattr(auth.requests, 'get', real_get)
    monkeypatch.setattr(auth.requests, 'post', real_post)

    # 正常续期:换出新 token,存进库
    entry['retry_at'] = 0
    auth.discord_guilds(OWNER)
    assert f'{CANARY}-refresh-2' in env.db.get(auth.SAVED_SECTION, OWNER)
    # 有人把缓存项、token 直接写进日志
    logging.getLogger('bot').debug("entry %s %r token %s %r", entry, entry, entry['token'], entry['token'])

    # 重启后从库里读回来
    auth._cache.clear()
    hit_everything(env.client)

    # Discord 拒绝:那一行删掉,接着要重新登录
    auth._cache[OWNER]['fetched_at'] = 0
    env.discord.guilds_status = 401
    auth.discord_guilds(OWNER)
    assert env.db.get(auth.SAVED_SECTION, OWNER, fallback=None) is None
    env.discord.guilds_status = 200
    bodies.append(('after reject', env.client.get('/api/me').get_data(as_text=True)))

    # 再登录、再退出
    bodies.append(('callback 2', login(env.client).get_data(as_text=True)))
    hit_everything(env.client)
    bodies.append(('logout', env.client.post('/auth/logout').get_data(as_text=True)))

    # 读整张旧设置表的迁移代码:token 不能被复制到别的表
    var.store.adopt_legacy('424242')

    for secret in (CANARY, GUILD_CANARY):
        leaked = [line for line in handler.lines if secret in line]
        assert not leaked, leaked
        leaked = [e for e in buf.query(limit=10 ** 6)['entries'] if secret in repr(e)]
        assert not leaked, leaked
        leaked = [path for path, body in bodies if secret in body]
        assert not leaked, leaked
    assert handler.lines   # 真的收到了日志(包括上面那几条出错的)
    assert any('could not refresh Discord guilds' in line for line in handler.lines)

    # 设置库里除了 [discord_oauth] 自己那几行,哪张表、哪一段都没有 token
    with sqlite3.connect(env.db.db_path) as conn:
        tables = [t for (t,) in conn.execute("SELECT name FROM sqlite_master WHERE type='table'")]
        for table in tables:
            for row in conn.execute(f'SELECT * FROM "{table}"'):
                if table == 'botamusique' and row[0] == auth.SAVED_SECTION:
                    continue
                assert CANARY not in repr(row), (table, row)


def test_token_and_entry_repr_hide_secrets(env):
    canary_tokens(env.discord)
    login(env.client)
    entry = env.auth._cache['42']
    for text in (repr(entry), str(entry), repr(entry['token']), str(entry['token']), f"{entry}",
                 repr({'e': entry})):
        assert CANARY not in text and 'Home' not in text, text
    # 存库和读回来照常
    env.auth._cache.clear()
    assert env.auth._entry('42')['token']['access_token'] == f'{CANARY}-access-1'
