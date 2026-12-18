# coding=utf-8
"""/api/library/<id>/name (web_song_name.py): who may read and change a song's name, and what comes back."""
import configparser
import hashlib
import os
import sys
import tempfile
import types
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import test_web_api as wa  # noqa: E402
import variables as var  # noqa: E402
import web_context  # noqa: E402
import web_security  # noqa: E402
from bot import library_scope  # noqa: E402
from bot.store import GuildStore  # noqa: E402
from database import DatabaseMigration, MusicDatabase, SettingsDatabase  # noqa: E402
from media import song_name  # noqa: E402
from web_users import Identity  # noqa: E402

HERE, THERE = '111', '222'


def md5(text):
    return hashlib.md5(text.encode()).hexdigest()


MINE, THEIRS, QUEUED = md5('mine'), md5('theirs'), md5('queued')


class Session(wa.FakeBot):
    playlist = None

    def __init__(self, guild_id):
        super().__init__()
        self.guild_id = guild_id
        self.playlist = wa.FakePlaylist([])


class Hub:
    home_guild_id = HERE

    def __init__(self):
        self.sessions = {g: Session(g) for g in (HERE, THERE)}

    def session_for(self, guild_id, create=True):
        return self.sessions.get(str(guild_id))

    def guild_ids(self):
        return list(self.sessions)


class NameApiTest(unittest.TestCase):
    def setUp(self):
        from flask import Flask
        import constants
        import web_song_name
        constants.load_lang('en_US')
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        saved = {n: getattr(var, n, None) for n in ('db', 'music_db', 'cache', 'store', 'hub', 'bot', 'playlist',
                                                    'config', 'user_db')}
        self.addCleanup(lambda: [setattr(var, n, v) for n, v in saved.items()])
        var.config = configparser.ConfigParser(interpolation=None, allow_no_value=True)
        var.db = SettingsDatabase(os.path.join(self.tmp.name, 's.db'))
        var.music_db = MusicDatabase(os.path.join(self.tmp.name, 'm.db'))
        DatabaseMigration(var.db, var.music_db).migrate()
        var.store = GuildStore(var.db.db_path)
        var.cache = wa.FakeCache()
        var.user_db = mock.Mock(discord_id_for=mock.Mock(return_value=None))
        var.hub = Hub()
        var.bot = var.hub.sessions[HERE]
        for g in (HERE, THERE):
            library_scope.set_scope(g, 'guild')
        self.add(MINE, 'my video', HERE, track='Real Song', artist='Real Artist')
        self.add(THEIRS, 'their video', THERE)
        self.add(QUEUED, 'queued video', None)
        queued = types.SimpleNamespace(id=QUEUED, type='url', title='queued video', last_item=None)
        queued.item = lambda: queued
        var.hub.sessions[HERE].playlist = wa.FakePlaylist([queued])

        self.who = Identity(key='k1')
        self.who.alias = 'Ann'
        self.guilds = {HERE: False}
        patches = [mock.patch('web_users.current_identity', side_effect=lambda: self.who),
                   mock.patch('web_context.access', side_effect=lambda: web_context.Access(dict(self.guilds)))]
        for p in patches:
            p.start()
            self.addCleanup(p.stop)
        web_security.limiter.reset()
        self.addCleanup(web_security.limiter.reset)

        app = Flask(__name__)
        app.register_blueprint(web_song_name.create_blueprint(wa.no_auth))
        self.client = app.test_client()

    def add(self, item_id, title, guild, **fields):
        row = {'id': item_id, 'type': 'url', 'title': title, 'path': '', 'tags': [], 'keywords': title,
               'url': 'https://www.youtube.com/watch?v=x', 'duration': 10, 'ready': 'yes', 'thumbnail': None,
               'artwork': 'none'}
        row.update(fields)
        var.music_db.insert_music(row)
        if guild:
            var.music_db.add_origin(item_id, guild)

    def get(self, item_id, guild=HERE):
        return self.client.get(f'/api/library/{item_id}/name', headers={'X-DJ-Guild': guild})

    def post(self, item_id, body, guild=HERE, **headers):
        return self.client.post(f'/api/library/{item_id}/name', json=body,
                                headers={'X-DJ-Guild': guild, **headers})

    # ---- reading ----------------------------------------------------------------

    def test_get(self):
        rv = self.get(MINE)
        self.assertEqual(200, rv.status_code, rv.data)
        data = rv.get_json()
        self.assertEqual({'id', 'shown', 'raw_title', 'recognised', 'fix', 'same_as', 'merged', 'can_edit',
                          'limits'}, set(data))
        self.assertEqual({'title': 'Real Song', 'artist': 'Real Artist'}, data['shown'])
        self.assertEqual('my video', data['raw_title'])
        self.assertEqual({'title': 'Real Song', 'artist': 'Real Artist', 'by': None, 'level': 'likely'},
                         data['recognised'])
        self.assertIsNone(data['fix'])
        self.assertIsNone(data['same_as'])
        self.assertEqual([], data['merged'])
        self.assertTrue(data['can_edit'])
        self.assertEqual({'title': 120, 'artist': 60}, data['limits'])

    def test_guest_reads_but_cannot_edit(self):
        self.who = Identity()
        data = self.get(MINE).get_json()
        self.assertFalse(data['can_edit'])
        rv = self.post(MINE, {'action': 'raw'})
        self.assertEqual((403, {'error': 'login_required'}), (rv.status_code, rv.get_json()))
        self.assertFalse(song_name.has_fix(HERE, MINE))

    def test_queue_songs_are_visible(self):
        self.assertEqual(200, self.get(QUEUED).status_code)
        self.assertEqual(200, self.post(QUEUED, {'action': 'raw'}).status_code)

    def test_songs_this_server_cannot_see_are_404(self):
        for item_id in (THEIRS, md5('nothing')):
            with self.subTest(item_id=item_id):
                self.assertEqual((404, {'error': 'not_found'}), (self.get(item_id).status_code,
                                                                 self.get(item_id).get_json()))
                rv = self.post(item_id, {'action': 'raw'})
                self.assertEqual((404, {'error': 'not_found'}), (rv.status_code, rv.get_json()))
        self.assertFalse(song_name.has_fix(HERE, THEIRS))

    def test_ids_that_are_not_32_hex_are_404_before_anything_else(self):
        with mock.patch.object(var.music_db, 'query_music_by_id') as lookup:
            # a slash never reaches the view at all (no route matches); the rest do and stop at the regex
            self.assertEqual(404, self.get('..%2F..%2Fetc').status_code)
            for bad in ('A' * 32, 'a' * 31, 'a' * 33, '..' + 'a' * 30, 'zz' + 'a' * 30, 'a' * 31 + '\N{CYRILLIC SMALL LETTER A}'):
                with self.subTest(bad=bad):
                    rv = self.get(bad)
                    self.assertEqual(404, rv.status_code)
                    self.assertEqual({'error': 'not_found'}, rv.get_json())
                    self.assertEqual(404, self.post(bad, {'action': 'raw'}).status_code)
            lookup.assert_not_called()

    def test_non_member_is_403(self):
        self.guilds = {}
        for rv in (self.get(MINE), self.post(MINE, {'action': 'raw'})):
            self.assertEqual(403, rv.status_code)
            self.assertEqual('application/json', rv.mimetype)
        self.assertFalse(song_name.has_fix(HERE, MINE))

    def test_member_of_another_server_cannot_change_this_one(self):
        self.guilds = {THERE: False}
        rv = self.post(MINE, {'action': 'manual', 'title': 'pwned'}, guild=HERE)
        self.assertEqual((403, {'error': 'guild_forbidden'}), (rv.status_code, rv.get_json()))
        self.assertFalse(song_name.has_fix(HERE, MINE))

    # ---- changing ---------------------------------------------------------------

    def test_manual_raw_undo(self):
        rv = self.post(MINE, {'action': 'manual', 'title': '  Typed\nName ', 'artist': 'Me'},
                       **{'X-DJ-Queue': 'stale'})
        self.assertEqual(200, rv.status_code, rv.data)
        data = rv.get_json()
        self.assertEqual({'title': 'Typed Name', 'artist': 'Me'}, data['name']['shown'])
        self.assertEqual(('manual', 'Ann'), (data['name']['fix']['kind'], data['name']['fix']['by']))
        self.assertIn('queue', data['status'])  # honours X-DJ-Queue like the other status replies
        self.assertIn('queue_tag', data['status'])
        rv = self.post(MINE, {'action': 'raw'})
        self.assertEqual({'title': 'my video', 'artist': ''}, rv.get_json()['name']['shown'])
        rv = self.post(MINE, {'action': 'undo'})
        self.assertEqual({'title': 'Real Song', 'artist': 'Real Artist'}, rv.get_json()['name']['shown'])
        self.assertIsNone(rv.get_json()['name']['fix'])
        self.assertEqual(['manual', 'raw', 'undo'], [e['action'] for e in song_name.history(HERE, MINE)])
        self.assertEqual({'title': 'Real Song', 'artist': 'Real Artist'},
                         self.client.get(f'/api/library/{MINE}/name', headers={'X-DJ-Guild': HERE})
                         .get_json()['shown'])

    def test_a_fix_here_is_not_seen_there(self):
        self.add(MINE, 'my video', THERE, track='Real Song', artist='Real Artist')
        self.guilds = {HERE: False, THERE: False}
        self.post(MINE, {'action': 'manual', 'title': 'Here only'})
        self.assertEqual('Here only', self.get(MINE).get_json()['shown']['title'])
        self.assertEqual('Real Song', self.get(MINE, guild=THERE).get_json()['shown']['title'])

    def test_bad_text(self):
        cases = [({'action': 'manual', 'title': ''}, 'title', 'empty'),
                 ({'action': 'manual', 'title': '\N{ZERO WIDTH SPACE} \n'}, 'title', 'empty'),
                 ({'action': 'manual'}, 'title', 'not_text'),
                 ({'action': 'manual', 'title': ['x']}, 'title', 'not_text'),
                 ({'action': 'manual', 'title': 'x' * 121}, 'title', 'too_long'),
                 ({'action': 'manual', 'title': 'ok', 'artist': 'y' * 61}, 'artist', 'too_long'),
                 ({'action': 'manual', 'title': 'ok', 'artist': 5}, 'artist', 'not_text')]
        for body, field, reason in cases:
            with self.subTest(body=body):
                rv = self.post(MINE, body)
                self.assertEqual(400, rv.status_code)
                self.assertEqual({'error': 'name_invalid', 'field': field, 'reason': reason}, rv.get_json())
        self.assertFalse(song_name.has_fix(HERE, MINE))

    def test_bad_request(self):
        for body in ({'action': 'rename'}, {}, ['raw'], {'action': ['raw']}):
            with self.subTest(body=body):
                rv = self.post(MINE, body)
                self.assertEqual((400, {'error': 'bad_request'}), (rv.status_code, rv.get_json()))

    def test_rate_limited(self):
        for i in range(10):
            self.assertEqual(200, self.post(MINE, {'action': 'manual', 'title': f'n{i}'}).status_code)
        rv = self.post(MINE, {'action': 'undo'})
        self.assertEqual(429, rv.status_code)
        data = rv.get_json()
        self.assertEqual({'error', 'retry_after'}, set(data))
        self.assertEqual('rate_limited', data['error'])
        self.assertEqual(str(data['retry_after']), rv.headers['Retry-After'])
        self.assertEqual(200, self.get(MINE).status_code)  # reading is not a change

    def test_the_server_quota(self):
        with mock.patch.dict(web_security.RULES, {'song_name': (('client', 100, 600), ('guild', 3, 3600))}):
            for i in range(3):
                self.assertEqual(200, self.post(MINE, {'action': 'manual', 'title': f'n{i}'}).status_code)
            self.who = Identity(key='k2')
            self.assertEqual(429, self.post(MINE, {'action': 'raw'}).status_code)

    def test_guests_do_not_use_up_the_server_quota(self):
        self.who = Identity()
        for _ in range(80):
            self.assertEqual(403, self.post(MINE, {'action': 'raw'}).status_code)
        self.who = Identity(key='k1')
        self.assertEqual(200, self.post(MINE, {'action': 'raw'}).status_code)

    def test_version_bump_refreshes_queues(self):
        # the cached item is what queue rows read their version from (web_api._items_version)
        item = types.SimpleNamespace(id=QUEUED, version=0)
        var.cache[QUEUED] = item
        self.post(QUEUED, {'action': 'raw'})
        self.assertEqual(1, item.version)

    # ---- de-dupe ----------------------------------------------------------------

    def fake_same_song(self, merged=None):
        merged = merged or {}  # (guild, D) -> O
        module = types.ModuleType('media.same_song')
        module.merged_into = lambda g, i: merged.get((g, i))
        module.merged_list = lambda g, o: [{'id': d, 'raw_title': 'dup', 'since': 5, 'extra': 'x'}
                                           for (gg, d), oo in merged.items() if gg == g and oo == o]
        module.merged_count = lambda g, ids: {}
        module.split = mock.Mock(return_value=True)
        patcher = mock.patch.dict(sys.modules, {'media.same_song': module})
        patcher.start()
        self.addCleanup(patcher.stop)
        return module

    def test_merged_duplicate(self):
        dup = md5('dup')
        self.add(dup, 'dup video', None)  # merged: no origin here any more
        module = self.fake_same_song({(HERE, dup): MINE})
        data = self.get(dup).get_json()
        self.assertEqual({'id': MINE, 'name': 'Real Song'}, data['same_as'])
        self.assertEqual([{'id': dup, 'raw_title': 'dup', 'since': 5}], self.get(MINE).get_json()['merged'])
        self.assertEqual(200, self.post(dup, {'action': 'split'}).status_code)
        module.split.assert_called_once_with(HERE, dup, 'k1', 'Ann')
        self.assertEqual(['split'], [e['action'] for e in song_name.history(HERE, dup)])

    def test_split_from_the_original(self):
        dup = md5('dup')
        module = self.fake_same_song({(HERE, dup): MINE})
        self.assertEqual(200, self.post(MINE, {'action': 'split', 'other': dup}).status_code)
        module.split.assert_called_once_with(HERE, dup, 'k1', 'Ann')
        rv = self.post(MINE, {'action': 'split', 'other': md5('stranger')})
        self.assertEqual((409, {'error': 'not_merged'}), (rv.status_code, rv.get_json()))
        rv = self.post(MINE, {'action': 'split', 'other': '../x'})
        self.assertEqual((400, {'error': 'bad_request'}), (rv.status_code, rv.get_json()))

    def test_split_what_is_not_merged(self):
        self.fake_same_song()
        rv = self.post(MINE, {'action': 'split'})
        self.assertEqual((409, {'error': 'not_merged'}), (rv.status_code, rv.get_json()))

    def test_split_without_the_engine(self):
        with mock.patch.dict(sys.modules, {'media.same_song': None}):
            rv = self.post(MINE, {'action': 'split'})
        self.assertEqual((409, {'error': 'not_merged'}), (rv.status_code, rv.get_json()))

    def test_raw_on_a_merged_duplicate_splits_it(self):
        dup = md5('dup')
        self.add(dup, 'dup video', None)
        module = self.fake_same_song({(HERE, dup): MINE})
        self.assertEqual(200, self.post(dup, {'action': 'raw'}).status_code)
        module.split.assert_called_once_with(HERE, dup, 'k1', 'Ann')


def test_cross_site_post_is_rejected(monkeypatch):
    """The existing origin check covers this route too (interface._csrf_protect runs before every view)."""
    import constants
    import util
    cfg = configparser.ConfigParser(interpolation=None, allow_no_value=True)
    cfg.read(util.solve_filepath('configuration.default.ini'), encoding='utf-8')
    monkeypatch.setattr(var, 'config', cfg)
    monkeypatch.setattr(var, 'bot', None)
    import interface
    constants.load_lang('en_US')
    client = interface.web.test_client()
    path = f'/api/library/{MINE}/name'
    rv = client.post(path, json={'action': 'raw'}, headers={'Origin': 'https://evil.example'})
    assert (rv.status_code, rv.get_json()) == (403, {'error': 'csrf'})
    rv = client.post(path, json={'action': 'raw'}, headers={'Sec-Fetch-Site': 'cross-site'})
    assert (rv.status_code, rv.get_json()) == (403, {'error': 'csrf'})
    rv = client.post(path, data='action=raw', content_type='text/plain')
    assert (rv.status_code, rv.get_json()) == (403, {'error': 'csrf'})
    assert any(r.rule == '/api/library/<item_id>/name' for r in interface.web.url_map.iter_rules())


if __name__ == '__main__':
    unittest.main()
