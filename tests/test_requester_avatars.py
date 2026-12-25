# coding=utf-8
"""点歌人的真实 Discord 头像:账号 id 从每个入口跟到队列、存盘、接口;头像换了跟着换;
重名时宁可不给;发给前端的地址都登记给 Activity。"""
import concurrent.futures
import json
import os
import sqlite3
import sys
import types
from unittest import mock

import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import bot.discord_link as dl  # noqa: E402
import variables as var  # noqa: E402
import web_activity  # noqa: E402
import web_users  # noqa: E402
from bot import discord_users  # noqa: E402
from bot.discord_users import Requester  # noqa: E402
from bot.store import GuildStore  # noqa: E402
from database import DatabaseMigration, MusicDatabase, SettingsDatabase  # noqa: E402
from media.cache import CachedItemWrapper  # noqa: E402
from media.playlist import BasePlaylist  # noqa: E402
from tests.test_channels import Bot as ChannelBot  # noqa: E402
from tests.test_core_commands import CoreBase  # noqa: E402
from tests.test_queue_groups import FakeItem  # noqa: E402
from tests.test_web_activity import bearer, queue, token_for  # noqa: E402
from tests.test_web_activity import env as activity  # noqa: E402,F401
from tests.test_web_auth_discord import login  # noqa: E402
from tests.test_web_guilds import HOME, as_email, bind  # noqa: E402
from tests.test_web_guilds import env as guilds  # noqa: E402,F401

ALICE = '42'  # FakeDiscord 登录的用户,头像 abc123
CDN = 'https://cdn.discordapp.com'


def url_of(user_id, avatar):
    return f'{CDN}/avatars/{user_id}/{avatar}.png?size=128'


class Library(dict):
    """共享曲库替身:要哪首就有哪首。"""

    def get_item_by_id(self, _id):
        item = FakeItem(_id)
        item.type = 'url'
        return self.setdefault(_id, item)

    def free(self, _id):
        pass


@pytest.fixture
def panel(guilds, monkeypatch):  # noqa: F811
    """网页面板,单服务器:谁都能看,不用先过服务器授权。"""
    monkeypatch.setattr(var, 'hub', None)
    return guilds


@pytest.fixture
def library(monkeypatch):
    cache = Library()
    monkeypatch.setattr(var, 'cache', cache)
    return cache


@pytest.fixture
def user_db(monkeypatch, tmp_path):
    db = web_users.UserDatabase(str(tmp_path / 'people.db'))
    monkeypatch.setattr(var, 'user_db', db)
    return db


def put(session, library, *users):
    """session 的队列里放几首,第 n 首是 users[n] 点的。"""
    for n, user in enumerate(users):
        session.playlist.append(CachedItemWrapper(library, library.get_item_by_id(f'song{n}').id, 'url', user))
    session.playlist.current_index = 0
    var.cache = library


def listed(client):
    rv = client.get('/api/queue')
    assert rv.status_code == 200, rv.get_data(as_text=True)
    return [(i['requester'], i['requester_avatar']) for i in rv.get_json()['items']]


# ---- 认识的账号 ---------------------------------------------------------------------

def test_known_account_gives_its_avatar_or_the_default_one(user_db):
    discord_users.remember(42, 'Alice', 'abc123')
    discord_users.remember(7 << 22, 'Plain', '')
    assert discord_users.avatar_of('42') == url_of(42, 'abc123')
    assert discord_users.avatar_of(7 << 22) == f'{CDN}/embed/avatars/1.png'
    assert discord_users.avatar_of('43') is None
    assert discord_users.avatar_of(None) is None
    discord_users.remember(43, 'Unknown avatar', None)  # 这次不知道头像:不能当成没设
    assert discord_users.avatar_of('43') is None


def test_known_accounts_survive_a_restart(user_db):
    discord_users.remember(42, 'Alice', 'abc123')
    var.user_db = web_users.UserDatabase(user_db.db_path)  # 新进程
    assert discord_users.avatar_of(42) == url_of(42, 'abc123')


def test_changed_avatar_is_picked_up(user_db):
    discord_users.remember(42, 'Alice', 'old', from_gateway=True)
    discord_users.remember(42, 'Alice', 'new', from_gateway=True)
    assert discord_users.avatar_of(42) == url_of(42, 'new')


def test_stale_gateway_copy_does_not_undo_a_login(user_db):
    discord_users.remember(42, 'Alice', 'old', from_gateway=True)
    discord_users.remember(42, 'Alice', 'new')                     # 登录网页:Discord 现查的
    discord_users.remember(42, 'Alice', 'old', from_gateway=True)  # 还在语音里,discord.py 记着旧的
    assert discord_users.avatar_of(42) == url_of(42, 'new')
    discord_users.remember(42, 'Alice', 'newer', from_gateway=True)
    assert discord_users.avatar_of(42) == url_of(42, 'newer')


def test_database_is_not_touched_for_every_item_or_sighting(user_db):
    discord_users.remember(42, 'Alice', 'abc123')
    with mock.patch.object(user_db, '_conn', side_effect=AssertionError('database used')):
        for _ in range(50):
            assert discord_users.avatar_of(42)
            discord_users.remember(42, 'Alice', 'abc123')
        assert discord_users._known.avatars == {'42': 'abc123'}


def test_broken_database_never_breaks_the_caller(monkeypatch):
    broken = mock.Mock()
    broken.discord_users.side_effect = sqlite3.OperationalError('disk I/O error')
    monkeypatch.setattr(var, 'user_db', broken)
    discord_users.remember(42, 'Alice', 'abc123')
    assert discord_users.avatar_of(42) is None
    monkeypatch.setattr(var, 'user_db', None)
    discord_users.remember(42, 'Alice', 'abc123')
    assert discord_users.avatar_of(42) is None


# ---- 入口:Discord 命令 -------------------------------------------------------------

class CommandEntryTest(CoreBase):
    def setUp(self):
        super().setUp()
        var.user_db = web_users.UserDatabase(os.path.join(self.tmp.name, 'people.db'))

    def test_command_handlers_get_the_account(self):
        ctx = self.ctx('queue')
        ctx.avatar = 'abc123'
        self.bot._handle_command(ctx)
        user = self.calls[0][0]
        self.assertEqual(user, 'Aiden')
        self.assertEqual(user.discord_id, '42')
        self.assertEqual(discord_users.avatar_of(user.discord_id), url_of(42, 'abc123'))

    def test_refused_command_is_not_remembered(self):
        ctx = self.ctx('kill')
        ctx.avatar = 'abc123'
        self.bot._handle_command(ctx)
        self.assertIsNone(discord_users.avatar_of(42))


def test_interaction_carries_the_account_avatar():
    assert dl._avatar_hash(types.SimpleNamespace(avatar=types.SimpleNamespace(key='a_1'))) == 'a_1'
    assert dl._avatar_hash(types.SimpleNamespace(avatar=None)) == ''


def test_playlist_import_keeps_the_account(library):
    """歌单导入把 user 放进一个个 dict,在后台线程里再变成队列条目。"""
    from media.cache import get_cached_wrapper_from_scrap
    entry = {'type': 'url', 'url': 'https://x.test/1', 'user': Requester('Alice', 42)}
    library.get_item_id = lambda **kw: 'song0'
    library.get_item = lambda **kw: library.get_item_by_id('song0')
    with concurrent.futures.ThreadPoolExecutor(1) as pool:
        wrapper = pool.submit(lambda: get_cached_wrapper_from_scrap(**dict(entry))).result()
    assert (wrapper.user, wrapper.user_id) == ('Alice', '42')


# ---- 入口:语音频道 -----------------------------------------------------------------

def voice_link(*members):
    states = {m.id: types.SimpleNamespace(self_mute=False, self_deaf=False, mute=False, deaf=False)
              for m in members}
    channel = types.SimpleNamespace(id=5, voice_states=states)
    guild = types.SimpleNamespace(voice_client=object(), voice_channels=[channel], stage_channels=[],
                                  get_member={m.id: m for m in members}.get)
    client = dl.DiscordClient('token', home_guild_id=1)
    emitted = []
    client.emit = lambda key, fn, *args: emitted.append((key, fn, args))
    link = dl.GuildLink(client, 1)
    link._guild = lambda: guild
    return link, emitted


def member(user_id, name, avatar=None, bot=False):
    return types.SimpleNamespace(id=user_id, name=name.lower(), display_name=name, bot=bot,
                                 avatar=types.SimpleNamespace(key=avatar) if avatar else None)


def test_people_in_voice_are_remembered_once_outside_the_event_loop(user_db):
    alice = member(42, 'Alice', 'abc123')
    link, emitted = voice_link(alice, member(50, 'OtherBot', 'bbb', bot=True))
    link._rebuild_users()
    assert discord_users.avatar_of(42) is None  # 事件循环里只派活,不写库
    (key, fn, args), = emitted
    assert key == (1, 'users')
    fn(*args)
    assert discord_users.avatar_of(42) == url_of(42, 'abc123')
    assert discord_users.avatar_of(50) is None
    link._rebuild_users()
    assert len(emitted) == 1                    # 没变化
    alice.avatar.key = 'changed'
    link._rebuild_users()
    emitted[1][1](*emitted[1][2])
    assert discord_users.avatar_of(42) == url_of(42, 'changed')


def test_channel_tree_shows_avatars(user_db):
    discord_users.remember(42, 'Alice', 'fresh')
    tree_bot = ChannelBot()
    users = tree_bot.link.users
    users[1].user_id, users[1].avatar = 1, ''           # bot 自己:不记,用快照里的
    alice = users.add(2, 'Alice', 3)
    alice.user_id, alice.avatar = 42, 'stale'
    users.add(3, 'Who', 3)
    music = next(c for c in tree_bot.channel_tree()['children'] if c['name'] == 'Music')
    assert {u['name']: u['avatar'] for u in music['users']} == \
        {'DJBot': f'{CDN}/embed/avatars/0.png', 'Alice': url_of(42, 'fresh'), 'Who': None}


# ---- 入口:网页和 Activity ----------------------------------------------------------

def test_web_login_requests_with_the_account(guilds, library):  # noqa: F811
    guilds.config.set('webinterface', 'auth_method', 'discord')
    login(guilds.client)
    session = guilds.hub._sessions[HOME]
    session.async_download_next = lambda: None

    def scrap(user, **kwargs):
        return CachedItemWrapper(library, library.get_item_by_id('song0').id, 'url', user)

    with mock.patch('web_api.get_cached_wrapper_from_scrap', scrap), \
            mock.patch('util.is_public_url', return_value=True):
        rv = guilds.client.post('/api/search/add', json={'url': 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'},
                                headers={'X-DJ-Guild': HOME})
    assert rv.status_code == 200, rv.get_data(as_text=True)
    assert session.playlist[0].user_id == ALICE
    assert session.playlist[0].user.from_panel
    session.playlist.current_index = 0  # 替身队列不会自己动
    rv = guilds.client.get('/api/queue', headers={'X-DJ-Guild': HOME})
    item = rv.get_json()['items'][0]
    assert (item['requester'], item['requester_avatar']) == ('Alice', url_of(ALICE, 'abc123'))


def test_linked_web_login_gets_the_linked_accounts_avatar(panel, library):  # noqa: F811
    bind('mallory@example.com', '77')
    discord_users.remember(77, 'bob', 'bobpic')
    app = panel.client.application
    with app.test_request_context(headers=as_email('mallory@example.com')):
        from flask import g
        g.web_identity = web_users.resolve_identity()
        linked = web_users.current_user_name()
    with app.test_request_context(headers=as_email('stranger@example.com')):
        g.web_identity = web_users.resolve_identity()
        unlinked = web_users.current_user_name()
    assert (linked, linked.discord_id) == ('mallory', '77')
    assert (unlinked, unlinked.discord_id) == ('stranger', None)
    put(panel.hub._sessions[HOME], library, linked, unlinked)
    assert listed(panel.client) == [('mallory', url_of(77, 'bobpic')), ('stranger', None)]


def test_activity_shows_requesters_and_registers_the_images(activity, library):  # noqa: F811
    token = token_for(activity.client)  # 打开 Activity 就记下了头像
    discord_users.remember(99, 'Bob', 'bobpic')
    put(activity.hub._sessions[HOME], library, Requester('Alice', ALICE), Requester('Bob', 99),
        Requester('Nobody knows', 98), 'AutoPlay')
    items = queue(activity.client, token).get_json()['items']
    assert [i['requester_avatar'] for i in items] == [url_of(ALICE, 'abc123'), url_of(99, 'bobpic'), None, None]
    assert web_activity.known_image(url_of(99, 'bobpic'))
    # 登记表在内存里,重启就空:下一次轮询又登记上
    web_activity._known_images.clear()
    queue(activity.client, token)
    assert web_activity.known_image(url_of(99, 'bobpic'))
    web_activity._known_images.clear()
    me = activity.client.get('/api/me', headers=bearer(token)).get_json()
    assert me['discord_avatar'] == url_of(ALICE, 'abc123')
    assert web_activity.known_image(me['discord_avatar'])


def test_channel_tree_images_are_registered(activity):  # noqa: F811
    import web_channels
    node = {'id': 5, 'users': [{'session': 1, 'name': 'Bob', 'avatar': url_of(99, 'bobpic')},
                               {'session': 2, 'name': 'Who', 'avatar': None}]}
    assert [u['avatar'] for u in web_channels._node(node)['users']] == [url_of(99, 'bobpic'), None]
    assert web_activity.known_image(url_of(99, 'bobpic'))


def test_changed_avatar_reaches_songs_already_queued(panel, library):  # noqa: F811
    discord_users.remember(42, 'Alice', 'old')
    put(panel.hub._sessions[HOME], library, Requester('Alice', 42))
    assert listed(panel.client) == [('Alice', url_of(42, 'old'))]
    discord_users.remember(42, 'Alice', 'new')
    assert listed(panel.client) == [('Alice', url_of(42, 'new'))]


def test_requester_with_an_account_is_never_renamed_by_name(user_db):
    """两个人在 Discord 上都叫 bob,只有 77 绑定了网页身份。"""
    user_db.touch('mallory@example.com', 'mallory@example.com')
    bind('mallory@example.com', '77')
    web_users._requester_names['db'] = None
    assert web_users.requester_display_name(Requester('bob', 77)) == 'mallory'
    assert web_users.requester_display_name(Requester('bob', 78)) == 'bob'
    assert web_users.requester_display_name('bob') == 'mallory'  # 以前存的队列只有名字


# ---- 统计 --------------------------------------------------------------------------

def top_users(env, *rows):
    env.history.stats = lambda **kw: {'top_users': [{'user': u, 'count': c} for u, c in rows]}
    rv = env.client.get('/api/stats')
    assert rv.status_code == 200, rv.get_data(as_text=True)
    return [(r['user'], r['count'], r['avatar']) for r in rv.get_json()['top_users']]


def test_stats_show_an_avatar_only_when_the_name_is_one_account(panel):  # noqa: F811
    discord_users.remember(42, 'Alice', 'abc123')
    discord_users.remember(50, 'Sam', 'sam1')
    discord_users.remember(51, 'Sam', 'sam2')
    assert top_users(panel, ('Alice', 5), ('Sam', 4), ('Nobody', 3), ('Guest', 2), ('AutoPlay', 1)) == \
        [('Alice', 5, url_of(42, 'abc123')), ('Sam', 4, None), ('Nobody', 3, None), ('Guest', 2, None),
         ('AutoPlay', 1, None)]


def test_stats_remember_names_from_other_servers(panel):  # noqa: F811
    discord_users.remember(50, 'Sam', 'sam1')
    discord_users.remember(50, 'Sammy', 'sam1')
    discord_users.remember(51, 'Sammy', 'sam2')
    discord_users.remember(51, 'Other', 'sam2')
    assert top_users(panel, ('Sam', 2), ('Sammy', 1)) == [('Sam', 2, url_of(50, 'sam1')), ('Sammy', 1, None)]


def test_stats_web_user_without_discord_makes_the_name_ambiguous(panel):  # noqa: F811
    discord_users.remember(42, 'Alice', 'abc123')
    var.user_db.touch('someone@example.com', 'someone@example.com')
    var.user_db.set_alias('someone@example.com', 'Alice')
    assert top_users(panel, ('Alice', 5)) == [('Alice', 5, None)]


def test_stats_merge_linked_names_into_one_avatar(panel):  # noqa: F811
    bind('mallory@example.com', '77')
    var.user_db.touch('mallory@example.com', 'mallory@example.com')
    discord_users.remember(77, 'bob', 'bobpic')
    assert top_users(panel, ('bob', 2), ('mallory', 3)) == [('mallory', 5, url_of(77, 'bobpic'))]


def test_stats_without_a_user_database(panel, monkeypatch):  # noqa: F811
    monkeypatch.setattr(var, 'user_db', None)
    assert top_users(panel, ('Alice', 5)) == [('Alice', 5, None)]


# ---- 存盘 --------------------------------------------------------------------------

@pytest.fixture
def saved(monkeypatch, tmp_path, library):
    settings = SettingsDatabase(str(tmp_path / 's.db'))
    DatabaseMigration(settings, MusicDatabase(str(tmp_path / 'm.db'))).migrate()
    monkeypatch.setattr(var, 'db', settings)
    monkeypatch.setattr(var, 'store', GuildStore(settings.db_path))
    monkeypatch.setattr(BasePlaylist, 'async_validate', lambda self: None)
    return settings


def test_account_survives_save_and_load(saved, library):
    playlist = BasePlaylist()
    list.extend(playlist, [CachedItemWrapper(library, library.get_item_by_id('a').id, 'url', Requester('Alice', 42)),
                           CachedItemWrapper(library, library.get_item_by_id('b').id, 'url', 'AutoPlay')])
    playlist.current_index = 0
    playlist.save()
    loaded = BasePlaylist()
    loaded.load()
    assert [(w.id, w.user, w.user_id) for w in loaded] == [('a', 'Alice', '42'), ('b', 'AutoPlay', None)]


def test_queue_saved_before_accounts_were_recorded(saved, library, tmp_path):
    """旧版本建的表没有 user_id 这一列:加列后照样读得出来,头像是空。"""
    conn = sqlite3.connect(saved.db_path)
    conn.execute('ALTER TABLE guild_queue DROP COLUMN user_id')
    conn.execute("INSERT INTO guild_queue (guild_id, position, item_id, user, grp) VALUES ('', 0, 'a', 'Alice', NULL)")
    conn.execute("INSERT INTO guild_queue_state (guild_id, current_index) VALUES ('', 0)")
    conn.commit()
    conn.close()
    for _ in range(2):  # 每次启动都会跑
        DatabaseMigration(saved, MusicDatabase(str(tmp_path / 'm.db'))).migrate()
    loaded = BasePlaylist()
    loaded.load()
    assert [(w.id, w.user, w.user_id) for w in loaded] == [('a', 'Alice', None)]
    assert web_users.requester_avatar(loaded[0].user) is None


def test_where_it_was_requested_survives_save_and_load(saved, library):
    """同一个人、同一首,一次在面板里点,一次用命令点:重启后各是各的;Autopilot 挑的不算面板点的。"""
    users = [Requester('Alice', 42, from_panel=True), Requester('Alice', 42), 'AutoPlay',
             Requester('Guest', from_panel=True)]
    playlist = BasePlaylist()
    list.extend(playlist, [CachedItemWrapper(library, library.get_item_by_id('a').id, 'url', u) for u in users])
    playlist.current_index = 0
    for _ in range(2):  # 读出来再存一次也不丢
        playlist.save()
        playlist = BasePlaylist()
        playlist.load()
    assert [(w.user, w.user_id, w.user.from_panel) for w in playlist] == \
        [('Alice', '42', True), ('Alice', '42', False), ('AutoPlay', None, False), ('Guest', None, True)]


def test_queue_saved_before_the_panel_mark_existed(saved, library, tmp_path):
    conn = sqlite3.connect(saved.db_path)
    conn.execute('ALTER TABLE guild_queue DROP COLUMN from_panel')
    conn.execute("INSERT INTO guild_queue (guild_id, position, item_id, user, user_id, grp) "
                 "VALUES ('', 0, 'a', 'Alice', '42', NULL)")
    conn.execute("INSERT INTO guild_queue_state (guild_id, current_index) VALUES ('', 0)")
    conn.commit()
    conn.close()
    for _ in range(2):  # 每次启动都会跑
        DatabaseMigration(saved, MusicDatabase(str(tmp_path / 'm.db'))).migrate()
    loaded = BasePlaylist()
    loaded.load()
    assert [(w.id, w.user_id, w.user.from_panel) for w in loaded] == [('a', '42', False)]


def test_requester_is_still_a_plain_string_for_json_and_sqlite():
    user = Requester('Alice', 42)
    assert json.dumps({'user': user}) == '{"user": "Alice"}'
    assert sqlite3.connect(':memory:').execute('SELECT ?', (user,)).fetchone() == ('Alice',)
    assert Requester('Guest').discord_id is None and Requester('x', 'discord:1').discord_id is None
