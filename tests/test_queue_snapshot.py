# coding=utf-8
"""状态里附带的队列:当前曲、指针、队列是同一时刻的;queue_tag 说的"没变"就是真的没变;
每一条的 uid 跟着它走。"""
import os
import sys
import threading
import types
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import variables as var  # noqa: E402
from bot.discord_users import Requester  # noqa: E402
from commands import playback  # noqa: E402
from media import playlist as mp  # noqa: E402
from media.cache import CachedItemWrapper, tag_group  # noqa: E402
from tests.test_previous import Library, PreviousBase  # noqa: E402
from tests.test_queue_integrity import FakeItem, Player, W, fill  # noqa: E402
from tests.test_switching import LiveBase, nap  # noqa: E402


class WebMixin:
    """真的队列和播放逻辑 + 真的接口。"""

    def open_web(self):
        from flask import Flask
        import web_api
        app = Flask(__name__)
        app.register_blueprint(web_api.create_blueprint(lambda f: f))
        self.app = app
        self.client = app.test_client()
        for patch in (mock.patch.object(FakeItem, 'display_type', lambda item: 'url', create=True),
                      mock.patch('web_api.artwork'), mock.patch('web_api.lyrics.ensure'),
                      mock.patch('web_api.lyrics.status', return_value='off'),
                      mock.patch.object(Player, 'volume_helper', types.SimpleNamespace(plain_volume_set=0.5),
                                        create=True),
                      mock.patch.object(mp.BasePlaylist, 'async_validate')):
            patch.start()
            self.addCleanup(patch.stop)
        sys.modules['web_api'].artwork.has_hd.return_value = False

    def get(self, path='/api/status', tag=None, **kw):
        headers = {} if tag is None else {'X-DJ-Queue': tag}
        rv = (kw.pop('client', None) or self.client).get(path, headers=headers)
        self.assertEqual(200, rv.status_code)
        return rv.get_json()

    def post(self, path, tag=None, **body):
        headers = {} if tag is None else {'X-DJ-Queue': tag}
        rv = self.client.post(path, json=body, headers=headers)
        self.assertEqual(200, rv.status_code)
        return rv.get_json()


def uids(entries):
    return [e['uid'] for e in entries]


class SnapshotTest(WebMixin, PreviousBase):
    def setUp(self):
        super().setUp()
        self.open_web()

    def use(self, playlist, songs='ABCD', index=0):
        var.bot = self.player(playlist, songs, index)
        return var.bot

    def test_queue_comes_along_only_when_the_tag_differs(self):
        self.use(mp.OneshotPlaylist())
        status = self.get()
        self.assertNotIn('queue', status)                       # 没带头:别的用户照旧
        tag = status['queue_tag']
        self.assertNotIn('queue', self.get(tag=tag))
        status = self.get(tag='something old')
        self.assertEqual(tag, status['queue_tag'])
        listing = self.get('/api/queue')
        self.assertEqual(tag, listing['queue_tag'])
        self.assertEqual({'items': listing['items'], 'history': listing['history']}, status['queue'])
        self.assertIn('queue', self.get(tag=''))

    def test_every_action_answers_with_the_queue(self):
        self.use(mp.OneshotPlaylist())
        tag = self.get()['queue_tag']
        status = self.post('/api/controls', tag, action='skip')
        self.assertEqual(['B', 'C', 'D'], [i['id'] for i in status['queue']['items']])
        self.assertEqual(['A'], [i['id'] for i in status['queue']['history']])
        self.assertEqual(status['current']['uid'], status['queue']['items'][0]['uid'])
        status = self.post('/api/queue', status['queue_tag'], action='previous')
        self.assertEqual(['A', 'B', 'C', 'D'], [i['id'] for i in status['queue']['items']])
        self.assertEqual([], status['queue']['history'])
        self.assertNotIn('queue', self.post('/api/controls', status['queue_tag'], action='pause'))

    def test_tag_changes_with_everything_that_changes_the_queue(self):
        p = self.use(mp.RepeatPlaylist())
        seen = [self.get()['queue_tag']]

        def changed(what):
            tag = self.get()['queue_tag']
            self.assertNotIn(tag, seen, what)
            seen.append(tag)

        p.skip()
        changed('next song in repeat')
        self.post('/api/queue', action='move', index=0, to=2)
        changed('move')
        p.remove_from_queue(0)
        changed('remove')
        p.playlist.append(W('E'))
        changed('append')
        p.playlist.touch()
        changed('a song finished downloading')
        for mode in ('random', 'one-shot', 'repeat', 'one-shot'):
            p.switch_mode(mode)
            changed(mode)
        p.skip()
        changed('skip')
        p.playlist.remove_by_id(p.playlist.history()[0].id)
        changed('history')
        p.clear()
        changed('clear')
        p._guild_id = '2'
        changed('guild')
        p.set_playlist(mp.OneshotPlaylist())
        changed('a new queue after a restart')

    def test_rows_follow_covers_and_artists_found_later(self):
        # 封面、歌手是后台查到的:只加条目的版本号,队列本身不变,行也要跟着换
        p = self.use(mp.OneshotPlaylist())
        items = {w.id: w.item() for w in p.playlist}
        p.skip()
        status = self.get(tag='old')
        for item_id in ('B', 'C', 'A'):                         # 正在放的、排着的、放过的
            with self.subTest(item=item_id):
                item = items[item_id]
                item.artist, item.thumbnail = 'Found Artist', 'eHg='
                item.version += 1
                status = self.get(tag=status['queue_tag'])
                rows = status['queue']['items'] + status['queue']['history']
                row = next(r for r in rows if r['id'] == item_id)
                self.assertEqual(('Found Artist', True), (row['artist'], row['has_thumbnail']))
        self.assertNotIn('queue', self.get(tag=status['queue_tag']))

    def test_switching_the_mode_keeps_the_song_and_the_queue(self):
        p = self.use(mp.RepeatPlaylist(), index=2)
        thread, before = p.thread, self.get(tag='old')
        seen = [before['queue_tag']]
        for mode in ('random', 'random', 'autoplay', 'single', 'one-shot', 'random', 'repeat'):
            with self.subTest(mode=mode):
                status = self.post('/api/controls', seen[-1], action='mode', mode=mode)
                self.assertEqual((mode, before['current']['uid'], before['playhead'], before['play']),
                                 (status['mode'], status['current']['uid'], status['playhead'], status['play']))
                self.assertEqual(sorted(uids(before['queue']['items'])), sorted(uids(status['queue']['items'])))
                self.assertNotIn(status['queue_tag'], seen)
                seen.append(status['queue_tag'])
                self.assertIs(thread, p.thread)
                self.assertFalse(p.on_interrupting)
        self.assertEqual(400, self.client.post('/api/controls', json={'action': 'mode', 'mode': 'x'}).status_code)

    def test_reading_does_not_change_the_tag(self):
        self.use(mp.OneshotPlaylist(), index=-1)                # 还没开始:第一次读会把指针落到 0
        tag = self.get()['queue_tag']
        self.get('/api/queue')
        self.assertEqual(tag, self.get()['queue_tag'])

    def test_uid_follows_the_entry(self):
        self.use(mp.OneshotPlaylist())
        a, b, c, d = uids(self.get('/api/queue')['items'])
        self.assertEqual(4, len({a, b, c, d}))
        self.post('/api/queue', action='move', index=3, to=1)
        self.assertEqual([a, d, b, c], uids(self.get('/api/queue')['items']))
        self.post('/api/controls', action='skip')
        listing = self.get('/api/queue')
        self.assertEqual(([d, b, c], [a]), (uids(listing['items']), uids(listing['history'])))
        self.assertEqual(a, self.post('/api/queue', action='previous')['current']['uid'])
        self.post('/api/controls', action='mode', mode='repeat')
        self.assertEqual([a, d, b, c], uids(self.get('/api/queue')['items']))

    def test_the_same_song_twice_is_two_entries(self):
        p = self.use(mp.RepeatPlaylist(), 'A')
        tag_group(p.playlist, 'Night')
        p.playlist[0].user = Requester('Alice', 42)
        p.send_msg = mock.Mock()
        playback.cmd_repeat(p, 'u', 'txt', 'repeat', '2')       # /repeat 排的也是新的两条
        items = self.get('/api/queue')['items']
        self.assertEqual(['A'] * 3, [i['id'] for i in items])
        self.assertEqual(3, len(set(uids(items))))
        self.assertEqual(['42'] * 3, [w.user_id for w in p.playlist])
        self.assertEqual(1, len({i['group']['key'] for i in items}))

    def test_history_is_shown_newest_last_and_capped(self):
        p = self.use(mp.OneshotPlaylist(), ['s%d' % i for i in range(20)])
        p.playlist[14].user = 'Bob'
        for _ in range(15):
            p.skip()
        history = self.get('/api/queue')['history']
        self.assertEqual(['s%d' % i for i in range(5, 15)], [h['id'] for h in history])
        self.assertEqual(list(range(-10, 0)), [h['index'] for h in history])
        self.assertEqual(('Bob', False, None), (history[-1]['requester'], history[-1]['is_current'],
                                                history[-1]['group']))
        item = self.get('/api/queue')['items'][0]
        self.assertEqual(set(item), set(history[-1]))           # 和队列里的一样的字段
        self.assertEqual('s14', self.post('/api/queue', action='previous')['current']['id'])

    def test_modes_without_history_show_none(self):
        for playlist in (mp.RepeatPlaylist(), mp.SingleLoopPlaylist(), mp.RandomPlaylist()):
            with self.subTest(mode=playlist.mode):
                p = self.use(playlist)
                p.skip()
                self.assertEqual([], self.get('/api/queue')['history'])

    def test_entry_already_out_of_the_cache_keeps_its_row(self):
        p = self.use(mp.RepeatPlaylist(), index=1)
        del var.cache['A']                                      # 少一行的话 current_index 就对错了
        status = self.get(tag='old')
        self.assertEqual(['A', 'B', 'C', 'D'], [i['id'] for i in status['queue']['items']])
        self.assertEqual(status['current']['uid'], status['queue']['items'][1]['uid'])
        self.assertEqual(p.playlist[1].uid, status['current']['uid'])

    def test_current_song_leaving_the_cache_while_its_progress_is_read(self):
        p = self.use(mp.OneshotPlaylist())
        p.wait_for_ready = True
        gone = property(lambda item: var.cache.pop(item.id, None) and None)     # 正读到一半被切走
        with mock.patch.object(FakeItem, 'stage', gone, create=True):
            status = self.get()
        self.assertNotIn('A', var.cache)
        self.assertEqual(('A', 'launching'), (status['current']['id'], status['prep']['stage']))

    def test_uid_does_not_repeat_after_a_restart(self):
        self.assertNotEqual(W('A').uid, CachedItemWrapper(var.cache, 'A', 'url', 'u').uid)


class ConsistencyTest(WebMixin, LiveBase):
    def setUp(self):
        super().setUp()
        var.cache = Library()
        self.open_web()

    def test_status_queue_and_tag_agree_while_others_switch(self):
        for playlist in (mp.OneshotPlaylist(), mp.RepeatPlaylist()):
            with self.subTest(mode=playlist.mode):
                p = var.bot = self.live(fill(playlist, [W('s%d' % i) for i in range(80)], 0))
                done = threading.Event()

                def hammer():
                    for n in range(120):
                        (p.previous if n % 3 == 2 else p.skip)()
                        nap(0.003 * (n % 3))
                    done.set()

                thread = threading.Thread(target=hammer)
                thread.start()
                by_tag, reads = {}, 0
                client = self.app.test_client()
                while not done.is_set() or reads < 20:
                    status = self.get(tag='old', client=client)
                    reads += 1
                    items, history = status['queue']['items'], status['queue']['history']
                    self.assertEqual(status['queue_length'], len(items))
                    self.assertEqual(status['current']['uid'], items[status['current_index']]['uid'])
                    self.assertEqual([status['current_index']], [i['index'] for i in items if i['is_current']])
                    self.assertFalse(set(uids(items)) & set(uids(history)))
                    content = (uids(items), uids(history), status['current_index'])
                    self.assertEqual(content, by_tag.setdefault(status['queue_tag'], content))
                thread.join(30)
                self.assertGreater(len(by_tag), 10)             # 读的时候确实一直在变
                self.assertEqual([], p.errors)


if __name__ == '__main__':
    unittest.main()
