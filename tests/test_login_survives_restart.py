# coding=utf-8
"""重启不掉登录:Discord 登录的 token 和服务器列表存在 settings 库里,重启后接着用;
封禁、被踢、allowed_guilds、Discord 收回授权在重启后照样生效。

最后一组测试真的起一个新的 Python 进程,用同一份数据库建 Web 应用、重放重启前的 Cookie:
登录状态只放在内存里(模块级的 dict、进程内的缓存)的写法过不了这一关。"""
import json
import os
import subprocess
import sys
import textwrap
import time
import types

import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import util  # noqa: E402
import variables as var  # noqa: E402
from tests import test_hardening_auth  # noqa: E402
from tests.test_hardening_auth import USER  # noqa: E402
from tests.test_web_auth_discord import login  # noqa: E402
from tests.test_web_guilds import HOME, OWNER, SECOND, THIRD  # noqa: E402

env = test_hardening_auth.env   # 同一个 fixture:假的 Discord、Hub,真的 settings 库
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def restart(env):
    """进程重启在这个模块里能模拟的部分:内存里的登录缓存全没了。"""
    env.auth._cache.clear()


def discord_calls(env):
    return len(env.discord.calls)


# ---- 同一进程里清空内存 -------------------------------------------------------------------

def test_login_survives_restart_without_calling_discord(env):
    login(env.client)
    calls = discord_calls(env)
    restart(env)
    rv = env.client.get('/api/me')
    assert rv.status_code == 200 and rv.get_json()['identity'] == 'discord:42'
    assert [g for g in guild_ids(env)] and discord_calls(env) == calls   # 列表还新鲜,不去问 Discord


def guild_ids(env, **kw):
    return [g['id'] for g in env.client.get('/api/guilds', **kw).get_json()['guilds']]


def test_token_not_in_cookie_but_in_settings_db(env):
    login(env.client)
    with env.client.session_transaction() as s:
        assert 'rt1' not in repr(dict(s))
    saved = json.loads(env.db.get(env.auth.SAVED_SECTION, USER))
    assert saved['token']['refresh_token'] == 'rt1'
    assert [g['id'] for g in saved['guilds']] == ['111', '222', '333']


def test_rotated_refresh_token_is_saved(env):
    # Discord 换出新 refresh token 后旧的就作废:重启后必须拿到新的
    login(env.client)
    entry = env.auth._cache[USER]
    entry['token']['expires_at'] = time.time() - 10
    entry['fetched_at'] = 0
    assert env.client.get('/api/me').status_code == 200
    restart(env)
    assert env.auth._entry(USER)['token']['refresh_token'] == 'rt2'
    assert env.client.get('/api/me').status_code == 200


def test_stale_saved_list_is_refreshed_after_restart(env):
    login(env.client)
    env.auth._cache[USER]['fetched_at'] -= env.auth.GUILDS_TTL + 1
    env.auth._save(USER, env.auth._cache[USER])
    restart(env)
    env.discord.guilds = env.discord.guilds[:1]
    assert guild_ids(env) == [HOME]
    assert env.discord.count('/guilds') == 2


@pytest.mark.parametrize('status', [401, 403])
def test_revoked_grant_stays_revoked_after_restart(env, status):
    login(env.client)
    env.auth._cache[USER]['fetched_at'] = 0
    env.discord.guilds_status = status
    assert env.auth.discord_guilds(USER) == []
    assert env.db.get(env.auth.SAVED_SECTION, USER, fallback=None) is None
    restart(env)
    rv = env.client.get('/api/me')
    assert rv.status_code == 401 and rv.get_json()['error'] == 'login_required'


def test_logged_out_server_side_needs_login(env):
    login(env.client)
    env.auth.forget(USER)
    restart(env)
    assert env.client.get('/api/me').status_code == 401


def saved(env, user=USER):
    return env.db.get(env.auth.SAVED_SECTION, user, fallback=None)


def test_logout_deletes_the_saved_login(env):
    login(env.client)
    other = env.client.application.test_client()       # 同一个人的另一个浏览器
    login(other)
    assert saved(env) is not None
    assert env.client.post('/auth/logout', headers={'Accept': 'application/json'}).get_json() == {'ok': True}
    assert saved(env) is None and USER not in env.auth._cache
    assert other.get('/api/me').status_code == 401
    restart(env)
    assert other.get('/api/me').status_code == 401


def test_revoking_a_user_deletes_the_saved_login(env):
    login(env.client)
    env.activity.revoke_user(USER)
    assert saved(env) is None
    assert env.client.get('/api/me').status_code == 401


def test_refresh_finishing_after_forget_does_not_bring_the_row_back(env):
    # 续期的线程拿着缓存项去问 Discord,这时这个人退出了:续完不能把那一行写回去
    login(env.client)
    entry = env.auth._cache[USER]
    entry['fetched_at'] = 0
    entry['token']['expires_at'] = 0
    env.auth.forget(USER)
    env.auth._refresh(USER, entry)
    assert saved(env) is None
    restart(env)
    assert env.client.get('/api/me').status_code == 401


def global_ban(target):
    from commands import admin
    bot = types.SimpleNamespace(store=var.store, send_msg=lambda *a, **kw: None)
    admin.cmd_global_ban(bot, 'owner', types.SimpleNamespace(actor=OWNER, options={'user': target}),
                         'globalban', target)


def test_global_ban_deletes_the_saved_login(env):
    login(env.client)
    global_ban(USER)
    assert var.store.has_rule('user_ban', USER)
    assert saved(env) is None and USER not in env.auth._cache
    restart(env)
    assert env.client.get('/api/me').status_code == 401


def test_global_ban_keeps_the_owners_login(env):
    # 全局封禁管不到 bot 主人,他的登录也不删
    env.discord.user = dict(env.discord.user, id=OWNER)
    login(env.client)
    global_ban(OWNER)
    assert saved(env, OWNER) is not None
    assert env.client.get('/api/queue').status_code == 200


NOT_SERVED = [{'id': '999', 'name': 'X', 'icon': None, 'owner': True, 'permissions': '8'}]


def stale(env, user=USER):
    env.auth._cache[user]['fetched_at'] = 0


def test_fresh_list_without_a_served_guild_deletes_the_login(env):
    login(env.client)
    env.hub.client = object()                 # Hub 连上了:bot 的服务器列表是全的
    env.discord.guilds = NOT_SERVED           # 他退出了 bot 所在的所有服务器
    stale(env)
    rv = env.client.get('/api/me')
    assert rv.status_code == 403 and rv.get_json()['error'] == 'not_a_member'
    assert saved(env) is None and USER not in env.auth._cache
    assert env.client.get('/api/me').status_code == 401


@pytest.mark.parametrize('status', [429, 500])
def test_failed_refresh_keeps_the_login(env, status):
    # Discord 暂时不给列表:不能当成"不是成员"删掉
    login(env.client)
    env.hub.client = object()
    env.discord.guilds_status = status
    stale(env)
    assert env.client.get('/api/me').status_code == 403
    assert saved(env) is not None
    env.discord.guilds_status = 200
    env.auth._cache[USER]['retry_at'] = 0
    assert env.client.get('/api/me').status_code == 200


def test_incomplete_bot_guild_list_keeps_the_login(env):
    # Hub 还没连上 Discord:只知道主服务器,不能据此认定他哪个服务器都不在
    login(env.client)
    env.discord.guilds = NOT_SERVED
    stale(env)
    assert env.client.get('/api/me').status_code == 403
    assert saved(env) is not None


def test_owner_outside_every_guild_keeps_the_login(env):
    env.discord.user = dict(env.discord.user, id=OWNER)
    login(env.client)
    env.hub.client = object()
    env.discord.guilds = NOT_SERVED
    stale(env, OWNER)
    assert [g['id'] for g in env.auth.discord_guilds(OWNER)] == ['999']
    assert saved(env, OWNER) is not None


def age(env, seconds, user=USER):
    entry = env.auth._cache[user]
    entry['used_at'] = time.time() - seconds
    env.auth._save(user, entry)


def test_idle_limit_follows_the_session_cookie():
    # 行只有 Cookie 找得到;Cookie 不用就过期,行留得比它久没有意义
    from bot import startup
    import web_auth_discord as auth
    assert auth.SAVED_IDLE_MAX == startup.SESSION_LIFETIME.total_seconds() + auth.USED_TOUCH_EVERY


def test_unused_row_expires_when_read_after_restart(env):
    login(env.client)
    age(env, env.auth.SAVED_IDLE_MAX + 1)
    restart(env)
    assert env.client.get('/api/me').status_code == 401
    assert saved(env) is None


def test_unused_entry_in_memory_expires(env):
    login(env.client)
    age(env, env.auth.SAVED_IDLE_MAX + 1)
    assert env.client.get('/api/me').status_code == 401
    assert saved(env) is None and USER not in env.auth._cache


def test_use_keeps_the_login_alive(env):
    login(env.client)
    age(env, env.auth.SAVED_IDLE_MAX - 60)
    restart(env)
    assert env.client.get('/api/me').status_code == 200
    assert time.time() - json.loads(saved(env))['used_at'] < 60     # 用了一次就重新计时


def test_startup_purges_unused_and_unreadable_rows(env):
    for uid in ('71', '72'):
        env.discord.user = dict(env.discord.user, id=uid)
        login(env.client.application.test_client())
    age(env, env.auth.SAVED_IDLE_MAX + 1, '71')
    env.db.set(env.auth.SAVED_SECTION, '73', '{not json')
    assert env.auth.purge_saved() == 2
    assert [k for k, _ in env.db.items(env.auth.SAVED_SECTION)] == ['72']


def test_banned_user_rejected_after_restart(env):
    login(env.client)
    restart(env)
    var.store.add_rule('', 'user_ban', USER)
    rv = env.client.get('/api/queue')
    assert rv.status_code == 403 and rv.get_json()['error'] == 'user_banned'


def test_removed_member_rejected_after_restart(env):
    login(env.client)
    restart(env)
    env.hub.client = object()                   # Hub 连上了,它说不是成员就当真
    env.hub.members = {SECOND: {USER}}          # 被 HOME 踢了
    assert HOME not in guild_ids(env)
    assert env.client.get('/api/queue', headers={'X-DJ-Guild': HOME}).status_code == 403


def test_not_allowed_guild_rejected_after_restart(env, monkeypatch):
    # allowed_guilds 改了,bot 只服务 THIRD(这个用户不在里面)
    login(env.client)
    restart(env)
    monkeypatch.setattr(env.hub, 'guild_ids', lambda: [THIRD])
    rv = env.client.get('/api/me')
    assert rv.status_code == 403 and rv.get_json()['error'] == 'not_a_member'


def test_hub_not_connected_keeps_the_session(env):
    # Hub 还没连上 Discord 时只知道主服务器(bot.hub.Hub.guild_ids):主服务器的人照常进;
    # 连主服务器都还不知道时是 403,不是 401(网页不会跳去 Discord),会话也不清,连上后接着用
    login(env.client)
    restart(env)
    env.hub.guild_ids = lambda: [HOME]
    assert env.client.get('/api/me').status_code == 200
    env.hub.guild_ids = lambda: []
    assert env.client.get('/api/me').status_code == 403
    del env.hub.guild_ids
    assert env.client.get('/api/me').status_code == 200


def test_memory_eviction_reloads_from_db(env, monkeypatch):
    monkeypatch.setattr(env.auth, 'CACHE_MAX_USERS', 1)
    login(env.client)
    other = env.client.application.test_client()
    env.discord.user = dict(env.discord.user, id='77')
    login(other)
    assert USER not in env.auth._cache
    assert env.client.get('/api/me').get_json()['identity'] == 'discord:42'


def test_saved_rows_capped(env, monkeypatch):
    monkeypatch.setattr(env.auth, 'SAVED_MAX_USERS', 2)
    for uid in ('71', '72', '73'):
        env.discord.user = dict(env.discord.user, id=uid)
        login(env.client.application.test_client())
    assert sorted(k for k, _ in env.db.items(env.auth.SAVED_SECTION)) == ['72', '73']


def test_unreadable_saved_row_means_logged_out(env):
    login(env.client)
    env.db.set(env.auth.SAVED_SECTION, USER, '{not json')
    restart(env)
    assert env.client.get('/api/me').status_code == 401


# ---- 真的换一个进程 -----------------------------------------------------------------------

CHILD = textwrap.dedent('''
    import configparser, json, sys, types
    sys.path.insert(0, {root!r})
    import util, variables as var, web_users
    from bot.store import GuildStore
    from database import SettingsDatabase
    from tests.test_web_guilds import FakeHub, HOME
    cfg = json.loads({config!r})
    config = configparser.ConfigParser(interpolation=None, allow_no_value=True)
    config.read_dict(cfg)
    var.config = config
    var.language = 'en_US'
    var.db = SettingsDatabase({db!r})
    var.store = GuildStore(var.db.db_path)
    var.user_db = web_users.UserDatabase({users!r})
    var.hub = FakeHub()
    var.bot = var.hub._sessions[HOME]
    import constants
    constants.load_lang('en_US')
    import interface, web_auth_discord

    def no_discord(*a, **kw):
        raise AssertionError('called Discord after the restart')
    web_auth_discord.requests.get = web_auth_discord.requests.post = no_discord
    interface.web.secret_key = util.resolve_flask_secret()
    out = {{}}
    for name, cookie in json.loads({cookies!r}).items():
        config.set('webinterface', 'auth_method', 'token' if name == 'token' else 'discord')
        client = interface.web.test_client()
        client.set_cookie('session', cookie)
        rv = client.get('/api/me', headers={{'Accept': 'application/json'}})
        body = rv.get_json(silent=True) or {{}}
        out[name] = [rv.status_code, body.get('error') or body.get('identity')]
    print('RESULT ' + json.dumps(out))
''')


def run_in_new_process(env, tmp_path, cookies):
    cfg = {s: dict(env.config.items(s, raw=True)) for s in env.config.sections()}
    code = CHILD.format(root=ROOT, config=json.dumps(cfg), db=env.db.db_path,
                        users=var.user_db.db_path, cookies=json.dumps(cookies))
    proc = subprocess.run([sys.executable, '-c', code], cwd=ROOT, capture_output=True, text=True, timeout=120)
    line = next((ln for ln in proc.stdout.splitlines() if ln.startswith('RESULT ')), None)
    assert line, proc.stdout + proc.stderr
    return json.loads(line[len('RESULT '):])


def test_cookie_replayed_in_a_new_process(env, tmp_path, monkeypatch):
    env.config.set('webinterface', 'flask_secret', '')
    monkeypatch.setattr(env.client.application, 'secret_key', util.resolve_flask_secret())
    login(env.client)
    discord_cookie = env.client.get_cookie('session').value

    env.config.set('webinterface', 'auth_method', 'token')
    var.db.set('web_token', 'tok-restart', 'webuser')
    var.db.set('user', 'webuser', json.dumps({'token': 'tok-restart'}))
    token_client = env.client.application.test_client()
    assert token_client.get('/api/me?token=tok-restart').status_code == 200
    token_cookie = token_client.get_cookie('session').value
    env.config.set('webinterface', 'auth_method', 'discord')

    result = run_in_new_process(env, tmp_path, {'discord': discord_cookie, 'token': token_cookie})
    assert result == {'discord': [200, 'discord:42'], 'token': [200, 'user:webuser']}

    # 收回授权之后,新进程里也不认
    env.auth._cache[USER]['fetched_at'] = 0
    env.discord.guilds_status = 401
    assert env.auth.discord_guilds(USER) == []
    result = run_in_new_process(env, tmp_path, {'discord': discord_cookie})
    assert result == {'discord': [401, 'login_required']}
