# coding=utf-8
"""The exact keys the web panel reads from the song name routes, a library row and a queue item.

webui/src/api.ts types (SongName, the POST result, LibraryItem, CurrentItem) list the same keys in a
comment that points here. A key added, renamed or dropped on either side has to change this test,
so the panel's types cannot drift from the payloads without somebody noticing."""
import os
import sys
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import test_dedupe_names as dn  # noqa: E402
import test_same_song as ts  # noqa: E402

G = ts.G

NAME = {'id', 'shown', 'raw_title', 'recognised', 'fix', 'same_as', 'merged', 'can_edit', 'limits'}
SHOWN = {'title', 'artist'}
RECOGNISED = {'title', 'artist', 'by', 'level'}
FIX = {'kind', 'title', 'artist', 'by', 'at'}
SAME_AS = {'id', 'name'}
MERGED = {'id', 'raw_title', 'since'}
LIMITS = {'title', 'artist'}
POSTED = {'name', 'status'}
LIBRARY_ROW = {'id', 'title', 'type', 'track', 'artist', 'duration', 'path', 'thumb', 'tags', 'requester',
               'requester_avatar', 'asked_at', 'merged'}
QUEUE_ITEM = {'id', 'uid', 'index', 'type', 'title', 'artist', 'url', 'duration', 'has_thumbnail', 'artwork', 'album',
              'track', 'requester', 'requester_avatar', 'autoplay', 'first_asked_at', 'same_as'}


class PayloadKeysTest(dn.HttpBase):
    def check_name(self, data):
        self.assertEqual(NAME, set(data))
        self.assertEqual(SHOWN, set(data['shown']))
        self.assertEqual(LIMITS, set(data['limits']))
        for entry in data['merged']:
            self.assertEqual(MERGED, set(entry))
        if data['recognised'] is not None:
            self.assertEqual(RECOGNISED, set(data['recognised']))
        if data['fix'] is not None:
            self.assertEqual(FIX, set(data['fix']))
        if data['same_as'] is not None:
            self.assertEqual(SAME_AS, set(data['same_as']))

    def test_every_key_of_every_shape(self):
        o, d = self.merged_kept()

        # GET: the original with a merged video, then the merged video itself
        original = self.name(o)
        self.check_name(original)
        self.assertIsNotNone(original['recognised'])
        self.assertEqual(1, len(original['merged']))
        duplicate = self.name(d)
        self.check_name(duplicate)
        self.assertIsNotNone(duplicate['same_as'])

        # POST: {name, status}; the name now carries a fix
        rv = self.client.post(f'/api/library/{o}/name', json={'action': 'manual', 'title': 'Song', 'artist': 'Me'})
        self.assertEqual(200, rv.status_code, rv.data)
        posted = rv.get_json()
        self.assertEqual(POSTED, set(posted))
        self.check_name(posted['name'])
        self.assertIsNotNone(posted['name']['fix'])

        # a library row
        self.assertEqual(LIBRARY_ROW, set(self.library()[o]))

        # a queue item (here: the merged video waiting in G's queue)
        session = self.queue(G, [d], current=-1)
        with mock.patch('web_context.session', return_value=session):
            [item] = ts.PlayingTest.web_queue(session)
        self.assertEqual(QUEUE_ITEM, set(item))
        self.assertEqual(SAME_AS, set(item['same_as']))

    def test_error_bodies(self):
        o, _ = self.merged_kept()
        bad = self.client.post(f'/api/library/{o}/name', json={'action': 'manual', 'title': 'x' * 121})
        self.assertEqual((400, {'error', 'field', 'reason'}), (bad.status_code, set(bad.get_json())))
        split = self.client.post(f'/api/library/{o}/name', json={'action': 'split', 'other': 'nope'})
        self.assertEqual((400, {'error': 'bad_request'}), (split.status_code, split.get_json()))
        missing = self.client.get(f'/api/library/{"0" * 32}/name')
        self.assertEqual((404, {'error': 'not_found'}), (missing.status_code, missing.get_json()))


if __name__ == '__main__':
    unittest.main()
