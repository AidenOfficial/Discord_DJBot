# coding=utf-8
"""media/user_text.py: the cleaning every typed song name goes through."""
import os
import sys
import unicodedata
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from media import user_text  # noqa: E402
from media.user_text import Invalid, clean  # noqa: E402


class CleanTest(unittest.TestCase):
    def refused(self, value, field='title'):
        with self.assertRaises(Invalid) as caught:
            clean(value, field)
        self.assertEqual(field, caught.exception.field)
        return caught.exception.reason

    def test_markup_is_stored_as_typed(self):
        # escaping is the sinks' job; the stored name is what the person typed
        self.assertEqual('<script>alert(1)</script>', clean('<script>alert(1)</script>', 'title'))
        self.assertEqual('</b><a href="https://evil.example">x</a>',
                         clean('</b><a href="https://evil.example">x</a>', 'title'))
        self.assertEqual("Robert'); DROP TABLE music;--", clean("Robert'); DROP TABLE music;--", 'title'))

    def test_mentions_are_stored_as_typed(self):
        self.assertEqual('@everyone', clean('@everyone', 'artist'))
        self.assertEqual('<@123>', clean('<@123>', 'artist'))

    def test_too_long_is_refused_not_cut(self):
        self.assertEqual('too_long', self.refused('a' * 10_000))
        self.assertEqual('too_long', self.refused('a' * 121))
        self.assertEqual('a' * 120, clean('a' * 120, 'title'))
        self.assertEqual('too_long', self.refused('b' * 61, 'artist'))
        self.assertEqual('b' * 60, clean('b' * 60, 'artist'))

    def test_artist_limit_is_the_artist_shelf_limit(self):
        # a longer typed artist would be accepted and then silently left off the artist shelf
        from media import artist_rules
        self.assertEqual(artist_rules.MAX_NAME_CHARS, user_text.LIMITS['artist'])

    def test_length_counts_code_points_after_cleaning(self):
        self.assertEqual('周' * 120, clean('周' * 120, 'title'))
        # trailing spaces and invisible characters do not count
        self.assertEqual('a' * 120, clean('  ' + 'a' * 120 + '\N{ZERO WIDTH SPACE}' * 50 + '  ', 'title'))

    def test_whitespace_becomes_one_space(self):
        self.assertEqual('a b c d e f', clean('a\nb\r\nc\td e f', 'title'))
        self.assertEqual('a b', clean('a \n\n\t  b', 'title'))
        self.assertEqual('a b', clean('a\N{IDEOGRAPHIC SPACE}b', 'title'))
        self.assertEqual('a b', clean('a\N{NO-BREAK SPACE}b', 'title'))

    def test_invisible_and_control_characters_are_dropped(self):
        self.assertEqual('ab', clean('a\x00b', 'title'))
        self.assertEqual('ab', clean('a\x1bb', 'title'))
        self.assertEqual('ab', clean('a\N{RIGHT-TO-LEFT OVERRIDE}b', 'title'))
        self.assertEqual('ab', clean('a\U0000200b\U0000200c\U0000200d\U00002060\U0000feffb', 'title'))
        self.assertEqual('ab', clean('a\U0000e000b', 'title'))       # private use
        self.assertEqual('ab', clean('a\U000e0001b', 'title'))   # tag character (Cf)
        self.assertEqual('a b', clean('a \N{ZERO WIDTH SPACE} b', 'title'))

    def test_unassigned_code_points_are_dropped(self):
        unassigned = next(chr(c) for c in range(0x0378, 0x10000) if unicodedata.category(chr(c)) == 'Cn')
        self.assertEqual('ab', clean('a' + unassigned + 'b', 'title'))

    def test_lone_surrogates_are_dropped(self):
        # json.loads('"\\ud800"') gives a str with a lone surrogate
        self.assertEqual('ab', clean('a\ud800b', 'title'))
        self.assertEqual('ab', clean('a\udfffb', 'title'))

    def test_zalgo_keeps_two_marks(self):
        # NFC sorts marks by combining class first: the three class-1 overlays lead
        zalgo = 'x' + '\U00000336\U00000337\U00000338\U00000300\U00000301\U00000302' * 20 + 'q' + '\U00000316' * 30
        self.assertEqual('x\U00000336\U00000337q\U00000316\U00000316', clean(zalgo, 'title'))

    def test_normal_accents_survive(self):
        self.assertEqual('Beyoncé', clean('Beyonce\N{COMBINING ACUTE ACCENT}', 'artist'))  # NFC composes it
        self.assertEqual('Ệ', clean('E\N{COMBINING DOT BELOW}\N{COMBINING CIRCUMFLEX ACCENT}', 'artist'))
        self.assertEqual('Ngọc Hân', clean('Ngọc Hân', 'artist'))

    def test_cjk_kana_and_full_width_are_kept_as_typed(self):
        self.assertEqual('反方向的钟', clean('反方向的钟', 'title'))
        self.assertEqual('周杰倫', clean('周杰倫', 'artist'))
        self.assertEqual('ｶﾀｶﾅ', clean('ｶﾀｶﾅ', 'title'))          # half-width kana: not NFKC-folded
        full_width = 'ＡＢＣ\N{IDEOGRAPHIC SPACE}１２３'
        self.assertEqual('ＡＢＣ １２３', clean(full_width, 'title'))
        self.assertEqual('ひらがな・カタカナ', clean('ひらがな・カタカナ', 'title'))
        self.assertEqual('가사', clean('가사', 'title'))
        self.assertEqual('ガ', clean('ガ', 'title'))
        self.assertEqual('ガ', clean('ガ', 'title'))  # decomposed kana composes (NFC)

    def test_non_text_json_types_are_refused(self):
        for value in (123, 1.5, ['a'], {'a': 1}, None, True, False, b'abc'):
            with self.subTest(value=value):
                self.assertEqual('not_text', self.refused(value))
                self.assertEqual('not_text', self.refused(value, 'artist'))

    def test_empty_title_is_refused_empty_artist_is_fine(self):
        for value in ('', '   ', '\n\t', '\N{ZERO WIDTH SPACE}\N{RIGHT-TO-LEFT OVERRIDE}', '\x00'):
            with self.subTest(value=value):
                self.assertEqual('empty', self.refused(value))
                self.assertEqual('', clean(value, 'artist'))

    def test_key_folds_width_and_case(self):
        self.assertEqual(user_text.key('ＡＢＣ'), user_text.key('abc'))
        self.assertEqual(user_text.key('Straße'), user_text.key('STRASSE'))
        self.assertEqual('ｶ', clean('ｶ', 'title'))  # stored text keeps its width


if __name__ == '__main__':
    unittest.main()
