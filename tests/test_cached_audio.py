# coding=utf-8
"""曲库清空了、音频还在缓存里:再点的时候要把歌名时长读回来存好,不重新下载。"""
import hashlib
import os
import sqlite3
import sys
import types
import unittest
from unittest import mock

import yt_dlp

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import tests.test_cache_store as cs  # noqa: E402
import constants  # noqa: E402
import variables as var  # noqa: E402
import web_users  # noqa: E402
from bot.discord_users import Requester  # noqa: E402
from bot.store import GuildStore  # noqa: E402
from media import artists, artwork  # noqa: E402
from media.cache import MusicCache, get_cached_wrapper_by_id, get_cached_wrapper_from_scrap  # noqa: E402
from media.item import ValidationFailedError, validating_for  # noqa: E402
from media.playlist import BasePlaylist, get_playlist  # noqa: E402

ALICE, BOB = Requester('Alice', 42), Requester('Bob', 77)
URL = 'https://www.youtube.com/watch?v=song0000001'


def id_of(url):
    return hashlib.md5(url.encode()).hexdigest()


class FakeSite:
    """代替 yt-dlp 读信息;下载一律算错。"""

    def __init__(self):
        self.infos, self.reads, self.error = {}, [], None
        self.cookiejar = []

    def __call__(self, *_args, **_kwargs):
        return self

    def __enter__(self):
        return self

    def __exit__(self, *_exc):
        return False

    def extract_info(self, url, download=True):
        if download:
            raise AssertionError('the audio is cached, do not download it')
        self.reads.append(url)
        if self.error or url not in self.infos:
            raise yt_dlp.utils.DownloadError(self.error or 'Video unavailable')
        return dict(self.infos[url])

    def process_ie_result(self, *_args, **_kwargs):
        raise AssertionError('the audio is cached, do not download it')


class Base(cs.Base):
    def setUp(self):
        saved = {n: getattr(var, n, None) for n in ('store', 'hub', 'user_db')}
        self.addCleanup(lambda: [setattr(var, n, v) for n, v in saved.items()])
        super().setUp()
        self.addCleanup(cs.Base.tearDown, self)
        var.config.read_dict({'bot': {'download_attempts': '1', 'max_track_duration': '10'},
                              'youtube_dl': {'cookie_file': '', 'user_agent': ''}})
        var.store, var.hub = GuildStore(var.db.db_path), None
        var.user_db = web_users.UserDatabase(os.path.join(self.root.name, 'people.db'))
        self.site, self.file_seconds = FakeSite(), 201.5
        for patcher in (mock.patch('yt_dlp.YoutubeDL', self.site),
                        mock.patch('util.get_media_duration', lambda _path: self.file_seconds),
                        mock.patch.object(artwork, 'ensure'),
                        mock.patch.object(BasePlaylist, 'async_validate')):  # 自己调 _validate_pending()
            patcher.start()
            self.addCleanup(patcher.stop)
        constants.load_lang('en_US')
        self.restart()

    def tearDown(self):
        pass  # 换成 addCleanup:要在各个 patch 之后才还原

    def restart(self, mode='repeat'):
        var.cache = MusicCache(var.music_db)
        self.queue = get_playlist(mode)
        self.told = []
        self.queue.session = types.SimpleNamespace(guild_id='g1', store=var.store, send_channel_msg=self.told.append)
        var.playlist = self.queue

    def on_site(self, url=URL, title='Real Title', duration=200, **info):
        self.site.infos[url] = dict({'title': title, 'duration': duration, 'uploader': 'Some Channel'}, **info)

    def cached_file(self, url=URL, suffix=''):
        path = os.path.join(var.tmp_folder, id_of(url) + suffix)
        with open(path, 'wb') as f:
            f.write(b'audio')
        return path

    def ask(self, user=ALICE, url=URL):
        return get_cached_wrapper_from_scrap(type='url', url=url, user=user)

    def check(self, *wrappers):
        """加进队列、校验;返回还在队列里的。"""
        self.queue.extend(wrappers)
        self.queue._validate_pending()
        return list(self.queue)

    @staticmethod
    def saved(url=URL):
        return var.music_db.query_music_by_id(id_of(url))

    @staticmethod
    def first(url=URL):
        found = var.music_db.first_requesters([id_of(url)], 'g1').get(id_of(url))
        return found and found[:2]

    def assertSaved(self, url=URL, title='Real Title', duration=200, user=('Alice', '42')):
        saved = self.saved(url)
        self.assertIsNotNone(saved)
        self.assertEqual((title, title, duration, 'yes'),
                         (saved['title'], saved['keywords'], saved['duration'], saved['ready']))
        self.assertEqual(user, self.first(url))


class CachedWithoutRowTest(Base):
    def test_link(self):
        self.on_site()
        path = self.cached_file()
        [w] = self.check(self.ask())
        self.assertSaved()
        self.assertEqual('Some Channel', self.saved()['uploader'])
        self.assertTrue(w.is_ready())
        self.assertTrue(w.prepare())  # 下载的话 FakeSite 会报错
        with open(path, 'rb') as f:
            self.assertEqual(b'audio', f.read())
        # 封面和歌手要用这次读到的信息;音频已经有了,最后再叫一次好接着听歌识曲
        calls = artwork.ensure.call_args_list
        self.assertEqual('Some Channel', calls[0].args[1]['uploader'])
        self.assertEqual((w.item(),), calls[-1].args)

    def test_prepare_without_a_check_before(self):
        self.on_site()
        self.cached_file()
        w = self.ask()
        self.assertTrue(w.prepare())
        self.assertEqual('Real Title', self.saved()['title'])

    def test_song_in_the_library_is_not_read_again(self):
        self.on_site()
        self.cached_file()
        self.check(self.ask())
        self.restart()
        self.check(self.ask(BOB))
        self.assertEqual([URL], self.site.reads)
        self.assertSaved()

    def test_playlist_import(self):
        self.on_site()
        self.cached_file()
        w = get_cached_wrapper_from_scrap(type='url_from_playlist', url=URL, title='Listed', user=ALICE,
                                          playlist_url='https://www.youtube.com/playlist?list=1', playlist_title='L')
        self.check(w)
        self.assertSaved()
        self.assertTrue(w.prepare())

    def test_personal_playlist(self):
        self.on_site()
        self.cached_file()
        w = web_users.wrapper_from_entry(web_users.entry_from_url(URL, 'Stored', 190), ALICE)
        self.assertEqual('Stored', w.format_title())
        self.check(w)
        self.assertSaved()

    def test_played_before_it_was_checked_then_put_back(self):
        self.on_site()
        self.cached_file()
        w = self.ask()
        var.cache.free(w.id)
        self.assertTrue(w.revive())
        self.check(w)
        self.assertSaved()

    def test_leftover_of_a_broken_download(self):
        self.on_site()
        path = self.cached_file()
        self.cached_file(suffix='.incomplete')
        [w] = self.check(self.ask())
        self.assertFalse(os.path.exists(path))
        self.assertFalse(w.is_ready())  # 半截的不能当成下好了
        self.assertEqual(('Real Title', 'validated'), (self.saved()['title'], self.saved()['ready']))
        self.assertEqual(('Alice', '42'), self.first())

    def test_partial_file_is_not_the_song(self):
        self.on_site()
        self.cached_file(suffix='.part')
        [w] = self.check(self.ask())
        self.assertFalse(w.is_ready())
        self.assertEqual(('Real Title', 'validated'), (self.saved()['title'], self.saved()['ready']))

    def test_no_length_is_not_an_endless_question(self):
        self.on_site(duration=None)
        self.cached_file()
        self.check(self.ask())
        self.assertSaved(duration=0)
        self.restart()
        self.check(self.ask())
        self.assertEqual([URL], self.site.reads)

    def test_the_site_has_no_title(self):
        self.on_site(title=' ')
        self.cached_file()
        self.check(self.ask())
        self.assertSaved(title=URL)

    def test_rules_apply_as_for_any_new_song(self):
        for name, setup, reason in (
                ('too long', lambda: self.on_site(duration=3600), 'too_long'),
                ('a collection', lambda: self.on_site(_type='playlist'), 'collection'),
                ('banned', lambda: var.store.add_rule('', 'url_ban', URL), 'banned')):
            with self.subTest(name):
                self.restart()
                self.on_site()
                self.cached_file()
                setup()
                with self.assertRaises(ValidationFailedError) as cm, validating_for('g1'):
                    self.ask().validate()
                self.assertEqual(reason, cm.exception.reason)
                self.restart()
                self.assertEqual([], self.check(self.ask()))
                self.assertIsNone(self.saved())
                self.assertIsNone(self.first())


class UnreadableTest(Base):
    """音频在,信息读不到。"""

    def test_known_title_still_plays(self):
        path = self.cached_file()
        w = web_users.wrapper_from_entry(web_users.entry_from_url(URL, 'Stored', 190), ALICE)
        self.assertEqual([w], self.check(w))
        self.assertTrue(w.is_ready())
        self.assertSaved(title='Stored', duration=201)  # 时长按文件量
        self.assertTrue(os.path.exists(path))

    def test_known_title_never_looks_failed_meanwhile(self):
        self.cached_file()
        w = web_users.wrapper_from_entry(web_users.entry_from_url(URL, 'Stored', 190), ALICE)
        item, seen = w.item(), []

        def record(obj, name, value):
            seen.append((name, value))
            object.__setattr__(obj, name, value)

        # 播放循环看到 failed 就会把它移出队列
        with mock.patch.object(type(item), '__setattr__', record):
            self.check(w)
        self.assertIn(('ready', 'yes'), seen)
        self.assertNotIn(('ready', 'failed'), seen)

    def test_known_title_is_still_too_long(self):
        self.cached_file()
        self.file_seconds = 3600
        self.assertEqual([], self.check(
            web_users.wrapper_from_entry(web_users.entry_from_url(URL, 'Stored', 190), ALICE)))
        self.assertIsNone(self.saved())

    def test_unknown_title_is_refused_but_the_audio_stays(self):
        path = self.cached_file()
        for error in ('Video unavailable', 'Unable to download: timed out'):
            self.site.error = error
            self.told.clear()
            self.assertEqual([], self.check(self.ask()))
            self.assertEqual(1, len(self.told))
            self.assertIsNone(self.saved())
            self.assertIsNone(self.first())
            self.assertTrue(os.path.exists(path))
            self.assertNotIn(id_of(URL), var.cache)
        self.site.error = None
        self.on_site()
        self.check(self.ask(BOB))  # 网络好了再点一次就行
        self.assertSaved(user=('Bob', '77'))

    def test_login_needed_is_refused(self):
        path = self.cached_file()
        self.site.error = 'Sign in to confirm your age'
        self.assertEqual([], self.check(
            web_users.wrapper_from_entry(web_users.entry_from_url(URL, 'Stored', 190), ALICE)))
        self.assertIsNone(self.saved())
        self.assertTrue(os.path.exists(path))

    def test_without_audio_it_fails_as_before(self):
        self.assertEqual([], self.check(
            web_users.wrapper_from_entry(web_users.entry_from_url(URL, 'Stored', 190), ALICE)))
        self.assertIsNone(self.saved())


class BlankRowTest(Base):
    def blank_row(self, **changes):
        item = self.ask().item()
        item.ready = 'yes'
        var.music_db.insert_music(dict(item.to_dict(), **changes))
        self.assertEqual('', self.saved()['title'])
        self.restart()

    def test_saved_without_a_title_is_healed(self):
        self.on_site()
        self.cached_file()
        self.blank_row(tags=['fav'])
        w = get_cached_wrapper_by_id(id_of(URL), BOB)
        self.assertFalse(w.is_ready())  # 校验完才放,不然一边放一边查
        self.check(w)
        self.assertSaved(user=('Bob', '77'))
        self.assertIn('fav', self.saved()['tags'])
        self.assertTrue(w.is_ready())

    def test_not_healed_this_time_keeps_the_row(self):
        self.cached_file()
        self.blank_row()
        self.assertEqual([], self.check(get_cached_wrapper_by_id(id_of(URL), BOB)))
        self.assertIsNotNone(self.saved())
        self.on_site()
        self.check(self.ask(BOB))
        self.assertSaved(user=('Bob', '77'))

    def test_the_cover_worker_does_not_save_it_early(self):
        item = self.ask().item()
        artwork._persist(item)  # 有人在看队列时封面会先到
        self.assertIsNone(self.saved())
        item.title = 'Real Title'
        artwork._persist(item)
        self.assertEqual('Real Title', self.saved()['title'])


class EmptiedLibraryTest(Base):
    """照清空曲库的做法走一遍:三张表清空,其余的表、缓存的音频、个人歌单都留着。"""

    def rows(self, table):
        conn = sqlite3.connect(var.music_db.db_path)
        try:
            return conn.execute(f"SELECT * FROM {table}").fetchall()
        finally:
            conn.close()

    def empty(self):
        conn = sqlite3.connect(var.music_db.db_path)
        conn.execute("DELETE FROM music WHERE id != 'info'")
        conn.execute("DELETE FROM music_origin")
        conn.execute("DELETE FROM music_artist")
        conn.commit()
        conn.close()

    def test_everything_comes_back_without_downloading(self):
        urls = [f'https://www.youtube.com/watch?v=song000000{n}' for n in range(4)]
        for n, url in enumerate(urls):
            self.on_site(url, f'Song {n}', 100 + n, uploader='Some Band - Topic')
            self.cached_file(url)
        self.check(*(self.ask(BOB, url) for url in urls))
        artists.Classifier(var.music_db).rebuild()
        bands = {row[0]: row for row in self.rows('music_artist')}
        self.assertEqual(4, len(bands))
        var.music_db.artists.save_lookup('some', 'Some', [['Some']], False)
        self.queue.current_index = 2
        self.queue.save()
        pid = var.user_db.create_playlist('a@example.com', 'Mine')
        var.user_db.add_items('a@example.com', pid, [web_users.entry_from_item(w.item()) for w in self.queue][2:])
        kept = {t: self.rows(t) for t in ('artist_state', 'artist_alias', 'artist_lookup')}

        self.empty()
        self.restart()
        self.queue.load()
        self.assertEqual((0, -1), (len(self.queue), self.queue.current_index))
        self.assertEqual(0, sum(self.saved(url) is not None for url in urls))
        self.assertEqual(1, len(self.rows('music')))
        self.assertEqual(kept, {t: self.rows(t) for t in kept})

        self.site.reads.clear()
        link = self.ask(ALICE, urls[0])
        mine = [web_users.wrapper_from_entry(e, BOB)
                for e in var.user_db.get_playlist('a@example.com', pid)['items']]
        left = self.check(link, *mine)
        self.assertIs(link, self.queue.next())  # 从第一首开始
        self.assertEqual(['Song 0', 'Song 2', 'Song 3'], [w.format_title() for w in left])
        for w in left:
            self.assertTrue(w.prepare())
            self.assertTrue(w.is_ready())
        self.assertSaved(urls[0], 'Song 0', 100)
        self.assertSaved(urls[2], 'Song 2', 102, ('Bob', '77'))
        self.assertSaved(urls[3], 'Song 3', 103, ('Bob', '77'))
        self.assertIsNone(self.saved(urls[1]))  # 没人点的不会自己回来
        self.assertEqual(sorted([urls[0], urls[2], urls[3]]), sorted(self.site.reads))
        artists.Classifier(var.music_db).rebuild()  # artist_state 还留着,歌手照样要重新归好
        self.assertEqual({i: row for i, row in bands.items() if i != id_of(urls[1])},
                         {row[0]: row for row in self.rows('music_artist')})

    def test_spotify_files_name_themselves(self):
        path = os.path.join(self.root.name, 'Some Song.mp3')
        with open(path, 'wb') as f:
            f.write(b'audio')
        w = get_cached_wrapper_from_scrap(type='file', path=path, user=ALICE)
        self.check(w)
        artwork._persist(w.item())  # 这类条目由封面线程写进曲库
        saved = var.music_db.query_music_by_id(w.id)
        self.assertEqual(('Some Song', 201.5), (saved['title'], saved['duration']))
        self.assertEqual('Alice', var.music_db.first_requesters([w.id], 'g1')[w.id][0])

    def test_restored_queue_with_every_song_gone(self):
        self.on_site()
        for mode in ('one-shot', 'repeat', 'random', 'single', 'autoplay'):
            with self.subTest(mode):
                var.store.save_queue('g1', 3, [{'id': f'gone{n}', 'user': 'u'} for n in range(6)])
                self.restart(mode)
                self.queue.load()
                self.assertEqual((0, -1), (len(self.queue), self.queue.current_index))
                songs = [self.ask(ALICE, f'{URL}{n}') for n in range(3)]
                self.queue.extend(songs)
                self.assertIs(songs[0], self.queue.next())


if __name__ == '__main__':
    unittest.main()
