# coding=utf-8
"""曲库按歌手分类:标题规则、各层的先后、同一位歌手的归并、AI、后台任务、迁移。"""
import json
import os
import sqlite3
import sys
import tempfile
import types
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import test_web_library as wl  # noqa: E402
import variables as var  # noqa: E402
from database import Condition, DatabaseMigration, MusicDatabase, SettingsDatabase  # noqa: E402
from media import artist_ai, artist_rules as rules, artists, artwork  # noqa: E402
import media.url  # noqa: E402,F401  注册 url 类型


def names(known=(), exists=(), missing=(), same=(), labels=()):
    """known:曲库里已有的歌手;exists / missing:MusicBrainz 上有 / 没有;same:同一位歌手的几种写法;labels:厂牌。"""
    found = {rules.artist_key(n): True for n in exists}
    found.update({rules.artist_key(n): False for n in missing})
    groups, written = {}, {}
    for spellings in list(same) + [(n,) for n in known]:
        main = rules.artist_key(spellings[0])
        for n in spellings:
            groups.setdefault(rules.artist_key(n), main)
        written.setdefault(main, []).extend(spellings)
    return rules.Names(found, [rules.artist_key(n) for n in known], groups, written,
                       {rules.artist_key(n) for n in labels})


def row(title, artist='', track='', uploader='', ai=None, item_type='url', item_id='x'):
    return {'id': item_id, 'type': item_type, 'title': title, 'artist': artist, 'track': track,
            'uploader': uploader, 'ai': ai}


class KeyTest(unittest.TestCase):
    def test_spellings_of_one_name(self):
        for a, b in (('周杰倫', '周杰伦'), ('The Weeknd', 'weeknd'), ('Beyoncé', 'BEYONCE'), ('AC/DC', 'ac dc'),
                     ('Ｐｅｒｆｕｍｅ', 'Perfume'), ('Ne-Yo', 'NeYo')):
            self.assertEqual(rules.artist_key(a), rules.artist_key(b), (a, b))

    def test_different_names(self):
        for a, b in (('Jay Chou', 'Jay'), ('ガ', 'カ'), ('Therapy?', 'Rapy')):
            self.assertNotEqual(rules.artist_key(a), rules.artist_key(b), (a, b))

    def test_placeholders_are_not_artists(self):
        for name in ('用户6397869166', 'Various Artists', '群星', '', '   ', '123', '!!'):
            self.assertFalse(rules.valid_name(name), name)


class SplitTest(unittest.TestCase):
    def split(self, text, **known):
        return rules.split_joint(text, names(**known))

    def test_several_artists(self):
        self.assertEqual(['Naughty Boy', 'Sam Smith'],
                         self.split('Naughty Boy & Sam Smith', missing=['Naughty Boy & Sam Smith']))
        self.assertEqual(['許嵩', '何曼婷'], self.split('許嵩, 何曼婷'))
        self.assertEqual(['蔣雪兒', '七叔'], self.split('蔣雪兒&七叔'))

    def test_one_name_with_a_joiner(self):
        self.assertEqual(['Earth, Wind & Fire'], self.split('Earth, Wind & Fire', exists=['Earth, Wind & Fire']))
        self.assertEqual(['Tyler, The Creator'], self.split('Tyler, The Creator'))
        self.assertEqual(['Grover Washington, Jr.'], self.split('Grover Washington, Jr.'))
        self.assertEqual(['Kirk Franklin & The Family'], self.split('Kirk Franklin & The Family'))
        for name in ('GD&TOP', 'AC/DC', 'K/DA', 'YOUNG AND BROKE'):
            self.assertEqual([name], self.split(name))

    def test_known_artist_with_a_backing_band(self):
        self.assertEqual(['伍佰', 'China Blue'],
                         self.split('伍佰 & China Blue', known=['伍佰'], exists=['伍佰 & China Blue']))

    def test_labels_only_count_when_alone(self):
        self.assertEqual(['DJ OKAWARI'], rules.unique(['Monster Siren Records', 'DJ OKAWARI'], names()))
        self.assertEqual(['Monster Siren Records'], rules.unique(['Monster Siren Records'], names()))
        # 查出来确实是厂牌的,单独出现也不算
        self.assertEqual([], rules.unique(['Big Label'], names(labels=['Big Label'])))


class TitleTest(unittest.TestCase):
    def read(self, title, uploader='', **known):
        reading = rules.read_title(title, names(**known), uploader=uploader)
        return reading.names if reading else []

    def test_artist_dash_track(self):
        for title, expected in (
                ('Dua Lipa - Dance The Night (From Barbie The Album) [Official Lyric Video]', ['Dua Lipa']),
                ('金海心 - 陽光下的星星『能否再一見鍾情』【動態歌詞Lyrics】', ['金海心']),
                ('【高音質】陳綺貞-After 17', ['陳綺貞']),
                ('張雨生 Tom Chang - 大海 The Sea 官方修復版 4K MV', ['張雨生']),
                ('許嵩/何曼婷 - 素顏『如果再看你一眼』【動態歌詞MV】', ['許嵩', '何曼婷']),
                ('NIGHTCORE - huken x murkish - WASTED [Bass Boosted]', ['huken', 'murkish'])):
            self.assertEqual(expected, self.read(title), title)

    def test_track_dash_artist(self):
        self.assertEqual(['龚格儿'], self.read('穿越火线主题曲 - 龚格儿', exists=['龚格儿']))
        self.assertEqual(['3rd Coast'], self.read('My Jealousy - 3rd Coast', exists=['3rd Coast'],
                                                  missing=['My Jealousy']))
        # 单个英文单词几乎都能撞上某个歌手
        self.assertEqual(['marlboro.'], self.read('marlboro. - monday | LOFI - HIPHOP BEATS', exists=['monday'],
                                                  missing=['marlboro.']))
        self.assertEqual(['ISOxo'], self.read('【MV】inhuman / 非人类 - ISOxo | CS2 Music Kit', uploader='ISOxo',
                                              exists=['inhuman']))

    def test_track_in_two_languages(self):
        title = '【MV】Sunrise / 日出时分 - NovaKid | Game Music Kit'
        self.assertEqual(['NovaKid'], self.read(title, exists=['Sunrise', 'NovaKid'], missing=['日出时分']))
        # 歌手的中英文名也这样写
        self.assertEqual(['Leehom Wang'], self.read('Leehom Wang / 王力宏 - Sunrise (Official Video)',
                                                    exists=['Leehom Wang', '王力宏', 'Sunrise'],
                                                    same=[('王力宏', 'Leehom Wang')]))

    def test_both_sides_could_be_an_artist(self):
        reading = rules.read_title('Harbor - Lantern (Official Audio)', names(exists=['Harbor', 'Lantern']))
        self.assertEqual((['Harbor'], False), (reading.names, reading.sure))
        reading = rules.read_title('Harbor - Lantern (Official Audio)', names(exists=['Harbor'], missing=['Lantern']))
        self.assertTrue(reading.sure)

    def test_festival_set_of_two_artists(self):
        self.assertEqual(['Alpha', 'Bravo'], self.read('Alpha x Bravo WE2 | Some Festival 2024', known=['Bravo'],
                                                       exists=['Alpha'], missing=['Bravo WE2', 'Some Festival 2024',
                                                                                  'Alpha x Bravo WE2']))

    def test_track_and_artist_side_by_side(self):
        for title in ('晚風依舊(國語)林小雨-HQ', '林小雨   晚風依舊 無損音樂FLAC 歌詞LYRICS 純享', '晚風依舊 林小雨'):
            self.assertEqual(['林小雨'], self.read(title, exists=['林小雨'], missing=['晚風依舊']), title)
            self.assertEqual([], self.read(title, missing=['林小雨', '晚風依舊']), title)
            self.assertEqual([], self.read(title, exists=['林小雨', '晚風依舊']), title)
        self.assertEqual([], self.read('Quiet Evening Remix (双语字幕)', exists=['Quiet'], missing=['Evening']))

    def test_other_spellings_and_tracks_next_to_the_name(self):
        self.assertEqual(['李玖哲'], self.read('李玖哲+不只是場夢（抖音熱播）+『如果紅玫瑰再也不開』【動態歌詞】'))
        self.assertEqual(['龚格儿'], self.read('穿越火线主题曲 - 龚格儿'))
        self.assertEqual(['中森明菜'], self.read('【Stage Mix】 中森明菜(나카모리 아키나) - OH NO, OH YES! 【1986】 MV'))

    def test_artist_before_quoted_track(self):
        for title, expected in (('伍佰《突然的自我》MV', ['伍佰']),
                                ('[Official Music Video] Perfume「ナチュラルに恋して」', ['Perfume']),
                                ('经典：《米奇妙妙屋》片尾曲较完整版本的主题曲', [])):
            self.assertEqual(expected, self.read(title), title)

    def test_the_performer_of_a_cover_counts(self):
        self.assertEqual(['祖祖'], self.read('祖祖-老大 (DJ版)，♪ 翻唱歌曲（原唱：李曉杰）♪', known=['李晓杰']))
        self.assertEqual(['小明'], self.read('晴天（原唱：周杰伦）翻唱 by 小明', known=['周杰伦']))
        self.assertEqual(['Boyce Avenue'], self.read('Fix You (cover by Boyce Avenue)'))

    def test_known_artist_anywhere_in_the_title(self):
        self.assertEqual(['迪克牛仔'], self.read('时隔7年！迪克牛仔老爹再次合唱《有多少爱可以重来》', known=['迪克牛仔']))
        self.assertEqual(['李克勤'], self.read('終於等到李克勤這首歌', known=['李克勤']))
        # 两个字的名字夹在别的字中间不算
        self.assertEqual([], self.read('落花情深深几许', known=['花情']))
        self.assertEqual([], self.read('Silver Bells', known=['Bells']))
        # 整个标题和歌手同名:是歌名
        self.assertEqual([], self.read('The Weekend (Official Audio)', same=[('The Weeknd', 'The Weekend')],
                                       known=['The Weeknd']))

    def test_guest_in_the_library_does_not_replace_the_main_artist(self):
        n = names(known=['Selena Gomez'])
        decision = rules.decide(row('Zedd - I Want You To Know ft. Selena Gomez (Official Audio)'), n)
        self.assertEqual(['Zedd', 'Selena Gomez'], decision.names)

    def test_no_artist(self):
        for title in ('沉浸式体验晚自习玩手机', '咏春', 'bliss', 'Make Progressive House Great Again!',
                      'Perseverance turns to Helicopter Ingenuity after its first night on Mars',
                      'CS玩家的专属圣诞曲', '火力少年王 - 青春之火', 'Diet Mountain Dew', '濤聲依舊(國語)-HQ'):
            self.assertEqual([], self.read(title), title)


class LayerTest(unittest.TestCase):
    """来源的先后:标签 / 认出来的 → 标题 → AI → 没有。"""

    def decide(self, item, **known):
        decision = rules.decide(item, names(**known))
        return decision.source, decision.names

    def test_tag(self):
        self.assertEqual((rules.TAG, ['邓丽君']), self.decide(row('月亮代表我的心 - 某某', '邓丽君', item_type='file')))

    def test_recognised(self):
        self.assertEqual((rules.RECOGNITION, ['The Temptations']), self.decide(row('My Girl', 'The Temptations')))

    def test_topic_channel(self):
        self.assertEqual((rules.RECOGNITION, ['Laufey']), self.decide(row('Tummy', uploader='Laufey - Topic')))

    def test_other_channels_are_not_artists(self):
        self.assertEqual((rules.NONE, []), self.decide(row('love song', uploader='Sad Songs Daily')))
        self.assertEqual((rules.TITLE, ['Dua Lipa']),
                         self.decide(row('Levitating', uploader='Dua Lipa'), known=['Dua Lipa']))
        self.assertEqual((rules.TITLE, ['Dua Lipa']),
                         self.decide(row('Levitating', uploader='DuaLipaVEVO'), exists=['Dua Lipa']))

    def test_people_credited_next_to_the_recognised_artist(self):
        self.assertEqual((rules.RECOGNITION, ['ROSÉ', 'Bruno Mars']),
                         self.decide(row('ROSÉ & Bruno Mars - APT. (Official Music Video)', 'ROSÉ', 'APT.')))
        self.assertEqual((rules.RECOGNITION, ['王力宏']),
                         self.decide(row('王力宏 Leehom Wang / 我們的歌【歌詞】', '王力宏', '我們的歌')))

    def test_cover_matched_to_the_original(self):
        self.assertEqual((rules.TITLE, ['Michael Bolton']),
                         self.decide(row('Michael Bolton - When a Man Loves a Woman (Official Video)',
                                         'Percy Sledge', 'When a Man Loves a Woman')))
        self.assertEqual((rules.TITLE, ['甄妮']), self.decide(row('甄妮《我曾用心爱着你》|【動態歌詞】', '潘美辰',
                                                                '我曾用心爱着你')))

        # 只有客串的那位对得上
        self.assertEqual((rules.TITLE, ['이영지', '도경수']),
                         self.decide(row('이영지 - Small girl (feat. 도경수(D.O.)) [가사]', '李泳知, 도경수 (D.O.)', 'Small girl'),
                                     exists=['이영지']))

    def test_title_of_the_song_is_not_a_performer(self):
        self.assertEqual((rules.RECOGNITION, ['Zachz Winner']),
                         self.decide(row('doodle (slowed - Visualizer)', 'Zachz Winner', 'doodle'), exists=['doodle']))
        self.assertEqual((rules.RECOGNITION, ['NIKI']),
                         self.decide(row('“太好听了！！”《Every summertime》', 'NIKI', 'Every Summertime'),
                                     known=['Summer Time'], exists=['summertime']))

    def test_recognition_stands_when_the_title_is_unsure(self):
        # 标题没写是谁
        self.assertEqual((rules.RECOGNITION, ['King Gnu']), self.decide(row('白日 歌詞', 'King Gnu', '白日')))
        # 另一种文字:可能是同一个人,查过才算
        jay = row('周杰倫 - 晴天【歌詞】', 'Jay Chou', '晴天')
        self.assertEqual((rules.RECOGNITION, ['Jay Chou']), self.decide(jay))
        self.assertEqual(rules.RECOGNITION, self.decide(jay, exists=['周杰倫'], same=[('周杰倫', 'Jay Chou')])[0])

    def test_junk_recognition_is_ignored(self):
        self.assertEqual((rules.NONE, []), self.decide(row('「雨爱」听完感觉老通透了', '用户6397869166')))

    def test_a_label_is_not_an_artist(self):
        self.assertEqual((rules.NONE, []), self.decide(row('Weekend', 'Big Label', 'Weekend'), labels=['Big Label']))
        self.assertEqual((rules.AI, ['Someone']),
                         self.decide(row('Weekend', 'Big Label', 'Weekend', ai=['Someone']), labels=['Big Label']))

    def test_topic_channel_without_an_artist(self):
        for channel in ('Big Label - Topic', 'Various Artists - Topic'):
            with self.subTest(channel):
                item = row('Weekend', uploader=channel)
                self.assertEqual((rules.NONE, []), self.decide(item, labels=['Big Label']))
                self.assertEqual((rules.AI, ['Someone']), self.decide({**item, 'ai': ['Someone']}, labels=['Big Label']))
                item = row('Harbor - Lantern (Official Audio)', uploader=channel)
                self.assertEqual((rules.TITLE, ['Harbor']), self.decide(item, labels=['Big Label']))

    def test_recognised_as_something_named_like_the_track(self):
        item = row('Blue7 - 林小雨【Baby I love you】', 'Blue', 'Blue 7')
        known = {'known': ['林小雨', 'Blue'], 'missing': ['林小雨'], 'exists': ['Blue']}
        self.assertEqual((rules.TITLE, ['林小雨']), self.decide(item, **known))
        # 还没查完:可能是同一个人的另一种写法
        self.assertEqual((rules.RECOGNITION, ['Blue']), self.decide(item, known=['林小雨', 'Blue']))

    def test_ai_answer_replaces_the_guess_but_not_the_recognition(self):
        self.assertEqual((rules.AI, ['蕭煌奇']), self.decide(row('你是我的眼 蕭煌奇 好聽', ai=['蕭煌奇'])))
        self.assertEqual((rules.NONE, []), self.decide(row('CS玩家的专属圣诞曲', ai=[])))
        self.assertEqual((rules.AI, ['Lantern']), self.decide(row('Harbor - Lantern (Audio)', ai=['Lantern'])))
        self.assertEqual((rules.NONE, []), self.decide(row('Some Game - Official Trailer Music', ai=[])))
        self.assertEqual((rules.RECOGNITION, ['Harbor']),
                         self.decide(row('Harbor - Lantern (Audio)', 'Harbor', ai=['Lantern'])))
        # 认出来的是原唱,标题写着翻唱的人
        cover = row('Michael Bolton - When a Man Loves a Woman (Official Video)', 'Percy Sledge', 'When a Man Loves a Woman')
        self.assertEqual((rules.AI, ['Bolton']), self.decide({**cover, 'ai': ['Bolton']}))
        self.assertEqual((rules.TITLE, ['Michael Bolton']), self.decide({**cover, 'ai': []}))


class GroupTest(unittest.TestCase):
    """classify():同一位歌手归到一组。"""

    def classify(self, rows, lookups=None):
        rows = [{**r, 'id': str(i)} for i, r in enumerate(rows)]
        return artists.classify(rows, lookups or {})

    def group(self, groups, name):
        return groups.get(rules.artist_key(name), rules.artist_key(name))

    def test_aliases_from_musicbrainz(self):
        rows = [row('a', 'Jam Hsiao'), row('b', '蕭敬騰'), row('c', '萧敬腾'), row('d', 'Someone')]
        _, groups, _ = self.classify(rows, {'jamhsiao': [['蕭敬騰', 'Jam Hsiao']]})
        self.assertEqual(self.group(groups, 'Jam Hsiao'), self.group(groups, '蕭敬騰'))
        self.assertNotEqual(self.group(groups, 'Someone'), self.group(groups, '蕭敬騰'))

    def test_aliases_written_side_by_side_in_a_title(self):
        rows = [row('陳百強 Danny Chan - 偏偏喜歡你', '陳百強'), row('b', 'Danny Chan')]
        _, groups, _ = self.classify(rows)
        self.assertEqual(self.group(groups, '陳百強'), self.group(groups, 'Danny Chan'))

    def test_latin_name_glued_to_the_chinese_one(self):
        _, groups, _ = self.classify([row('a', '蒋雪儿Snow.J'), row('b', '蔣雪兒'), row('c', '沙一汀EL')])
        self.assertEqual(self.group(groups, '蒋雪儿Snow.J'), self.group(groups, '蔣雪兒'))
        self.assertEqual('沙一汀el', self.group(groups, '沙一汀EL'))

    def test_similar_names_stay_apart(self):
        _, groups, _ = self.classify([row('a', 'Sam Smith'), row('b', 'Sam Smyth'), row('c', 'Sam')])
        self.assertEqual(3, len({self.group(groups, n) for n in ('Sam Smith', 'Sam Smyth', 'Sam')}))

    def test_two_singers_written_side_by_side(self):
        duet, other = row('王力宏 Selina - 你是我心內的一首歌', '王力宏'), row('b', 'Selina')
        both = {'王力宏': [['王力宏', 'Leehom Wang']], 'selina': [['Selina', '任家萱']]}
        _, groups, _ = self.classify([duet, other], both)
        self.assertNotEqual(self.group(groups, '王力宏'), self.group(groups, 'Selina'))
        # 收录里缺这个别名,但好几首歌都这样写
        _, groups, _ = self.classify([duet, {**duet, 'title': '王力宏 Selina - 另一首歌'}, other], both)
        self.assertEqual(self.group(groups, '王力宏'), self.group(groups, 'Selina'))

    def test_an_alias_shared_by_two_artists_does_not_join_them(self):
        chou, park = ['周杰倫', 'Jay Chou', 'Jay'], ['박재범', 'Jay Park', 'Jay']
        rows = [row('a', '周杰倫'), row('b', 'Jay Park'), row('c', 'Jay'), row('d', 'Jay Chou')]
        lookups = {'周杰伦': [chou], 'jaychou': [chou], 'jaypark': [park], 'jay': [chou, park]}
        _, groups, _ = self.classify(rows, lookups)
        self.assertEqual(self.group(groups, '周杰倫'), self.group(groups, 'Jay Chou'))
        self.assertEqual(3, len({self.group(groups, n) for n in ('周杰倫', 'Jay Park', 'Jay')}))
        # 只有一位在曲库里时照样归过去
        _, groups, _ = self.classify(rows[:1] + rows[2:], lookups)
        self.assertEqual(self.group(groups, '周杰倫'), self.group(groups, 'Jay'))

    def test_second_pass_uses_names_found_in_the_first(self):
        rows = [row('陳綺貞 - 旅行的意義 (Official Video)'), row('夜裡聽到陳綺貞唱的這一首')]
        decisions, _, _ = self.classify(rows, {'陈绮贞': [['陳綺貞']]})
        self.assertEqual(['陳綺貞'], decisions['1'].names)

    def test_names_already_looked_up_are_not_wanted_again(self):
        rows = [row('a', 'Jam Hsiao'), row('b', 'Adele')]
        self.assertEqual({'jamhsiao', 'adele'}, set(self.classify(rows)[2]))
        self.assertEqual({'adele'}, set(self.classify(rows, {'jamhsiao': []})[2]))

    def test_musicbrainz_answer(self):
        data = {'artists': [{'name': 'Jay', 'aliases': []},
                            {'name': '周杰倫', 'aliases': [{'name': 'Jay Chou'}, {'name': '±i¾Ç¤Í'}]}]}
        self.assertEqual([['周杰倫', 'Jay Chou']], artists.matching_artists('Jay Chou', data))
        self.assertEqual([], artists.matching_artists('Nobody', data))

    def test_label_tag(self):
        tagged = {'name': 'Big Label', 'tags': [{'name': 'pop'}, {'name': 'label as artist'}]}
        self.assertTrue(artists.is_label('big label', {'artists': [{'name': 'Other'}, tagged]}))
        # 同名的歌手排在前面;只是别名对得上
        self.assertFalse(artists.is_label('Big Label', {'artists': [{'name': 'Big Label'}, tagged]}))
        self.assertFalse(artists.is_label('BL', {'artists': [{**tagged, 'aliases': [{'name': 'BL'}]}]}))


class LookupTest(unittest.TestCase):
    """向 MusicBrainz 查名字:成批问、它忙的时候重试、问不到不能当成"没有这个歌手"。"""

    def ask(self, names, *responses):
        self.queries = []
        answers = [types.SimpleNamespace(status_code=s, json=lambda d=d: d) for s, d in responses]

        def get(name, url, gap, params):
            self.queries.append(params['query'])
            return answers.pop(0)
        with mock.patch.object(artists, '_get', get), mock.patch.object(artists.time, 'sleep'):
            found, labels = artists.lookup_artists(names)
            self.assertEqual(set(), labels)
            return found

    def test_batch(self):
        found = {'artists': [{'name': 'Adele'}, {'name': 'Love Inc.'}], 'count': 3000}
        self.assertEqual({'Adele': [['Adele']]}, self.ask(['Adele', 'Love'], (200, found)))
        self.assertEqual({'Adele': [['Adele']], 'Love': []}, self.ask(['Adele', 'Love'], (200, {**found, 'count': 2})))
        self.assertEqual({'Love': []}, self.ask(['Love'], (200, found)))

    def test_quotes_in_a_name(self):
        self.ask(['"Weird Al" Yankovic'], (200, {'artists': [], 'count': 0}))
        self.assertIn(r'artist:"\"Weird Al\" Yankovic"', self.queries[0])

    def test_busy_server(self):
        self.assertEqual({'Adele': []}, self.ask(['Adele'], (503, {}), (503, {}), (200, {'artists': [], 'count': 0})))
        with self.assertRaises(artists.Unreachable):
            self.ask(['Adele'], *[(503, {})] * artists.LOOKUP_TRIES)
        with self.assertRaises(artists.Unreachable):
            self.ask(['Adele'], (500, {}))


class FakeBlock:
    type = 'text'

    def __init__(self, text):
        self.text = text


class FakeClient:
    def __init__(self, *answers):
        self.requests, self.answers = [], list(answers)
        self.messages = types.SimpleNamespace(create=self.create)

    def create(self, **kwargs):
        self.requests.append(kwargs)
        answer = self.answers.pop(0)
        if isinstance(answer, str):
            return types.SimpleNamespace(stop_reason=answer, content=[])
        text = json.dumps({'entries': [{'n': n, 'performers': p} for n, p in answer]})
        return types.SimpleNamespace(stop_reason='end_turn', content=[FakeBlock(text)])


class AITest(unittest.TestCase):
    def setUp(self):
        # 没装 SDK 也能测;真 SDK 的异常类型在 test_real_sdk_errors 里
        try:
            import anthropic  # noqa: F401
        except ImportError:
            fake = types.ModuleType('anthropic')
            for name in ('AuthenticationError', 'PermissionDeniedError', 'BadRequestError', 'NotFoundError'):
                setattr(fake, name, type(name, (Exception,), {'message': name}))
            fake.APIError = type('APIError', (Exception,), {})
            patcher = mock.patch.dict(sys.modules, anthropic=fake)
            patcher.start()
            self.addCleanup(patcher.stop)
        self.rows = [{'id': 'a', 'title': '你是我的眼 蕭煌奇', 'uploader': 'someone', 'duration': 250},
                     {'id': 'b', 'title': '搞笑视频', 'uploader': '', 'duration': None}]

    def test_off_without_a_key(self):
        with mock.patch.dict(os.environ, {'ANTHROPIC_API_KEY': ' '}):
            self.assertFalse(artist_ai.enabled())
        with mock.patch.dict(os.environ, {'ANTHROPIC_API_KEY': 'test'}):
            self.assertTrue(artist_ai.enabled())

    def test_sends_only_title_channel_and_length(self):
        client = FakeClient([(0, ['蕭煌奇']), (1, [])])
        rows = [{**r, 'user': 'U', 'guild': 'G', 'url': 'http://x'} for r in self.rows]
        self.assertEqual({'a': ['蕭煌奇'], 'b': []}, artist_ai.ask(rows, client))
        sent = client.requests[0]
        self.assertEqual('claude-sonnet-5-5', sent['model'])
        entries = json.loads(sent['messages'][0]['content'])
        self.assertEqual([{'n', 'title', 'channel', 'seconds'}] * 2, [set(e) for e in entries])

    def test_only_names_that_are_in_the_title_are_accepted(self):
        client = FakeClient([(0, ['周杰伦', '蕭煌奇', '']), (1, ['x' * 200]), (7, ['nobody']), (-1, ['nobody'])])
        self.assertEqual({'a': ['蕭煌奇'], 'b': []}, artist_ai.ask(self.rows, client))

    def test_a_refused_title_does_not_block_the_others(self):
        client = FakeClient('refusal', [(0, ['蕭煌奇'])], 'refusal')
        self.assertEqual({'a': ['蕭煌奇'], 'b': []}, artist_ai.ask(self.rows, client))

    def test_an_unusable_answer_is_not_asked_again_forever(self):
        # 每问一次都收费:拆开问到单条还不行就当没有
        client = FakeClient('max_tokens', [(0, ['蕭煌奇'])], 'max_tokens')
        self.assertEqual({'a': ['蕭煌奇'], 'b': []}, artist_ai.ask(self.rows, client))
        for text in ('not json', '[]', '{"entries": [1]}', '{"entries": null}', '{"entries": [{"n": 0}]}'):
            with self.subTest(text):
                client = FakeClient()
                client.messages.create = lambda **_: types.SimpleNamespace(stop_reason='end_turn',
                                                                           content=[FakeBlock(text)])
                self.assertEqual({'a': [], 'b': []}, artist_ai.ask(self.rows, client))

    def sdk(self, status, body):
        """真 SDK,网络那一层换成假的。"""
        try:
            import anthropic
            import httpx2 as httpx
        except ImportError:
            self.skipTest('anthropic is not installed')
        if not hasattr(anthropic, 'Anthropic'):
            self.skipTest('anthropic is not installed')
        self.sent = []

        def answer(request):
            self.sent.append(json.loads(request.content))
            return httpx.Response(status, json=body)
        return anthropic.Anthropic(api_key='test', max_retries=0,
                                   http_client=httpx.Client(transport=httpx.MockTransport(answer)))

    def test_real_sdk_errors(self):
        for status, permanent in ((401, True), (400, True), (429, False), (529, False)):
            client = self.sdk(status, {'type': 'error', 'error': {'type': 'x', 'message': 'no'}})
            with self.assertRaises(artist_ai.Unavailable) as caught:
                artist_ai.ask(self.rows, client)
            self.assertEqual(permanent, caught.exception.permanent, status)

    def test_real_sdk_request(self):
        client = self.sdk(200, {
            'id': 'msg_1', 'type': 'message', 'role': 'assistant', 'model': artist_ai.MODEL,
            'stop_reason': 'end_turn', 'stop_sequence': None, 'usage': {'input_tokens': 1, 'output_tokens': 1},
            'content': [{'type': 'thinking', 'thinking': '', 'signature': 'x'},
                        {'type': 'text', 'text': '{"entries": [{"n": 0, "performers": ["蕭煌奇"]}]}'}]})
        self.assertEqual({'a': ['蕭煌奇']}, artist_ai.ask(self.rows, client))
        self.assertEqual({'model', 'max_tokens', 'system', 'output_config', 'messages'}, set(self.sent[0]))
        self.assertEqual('json_schema', self.sent[0]['output_config']['format']['type'])


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self._saved = {n: getattr(var, n, None) for n in ('db', 'music_db', 'cache')}
        self.addCleanup(lambda: [setattr(var, n, v) for n, v in self._saved.items()])
        var.db = SettingsDatabase(os.path.join(self.tmp.name, 's.db'))
        var.music_db = MusicDatabase(os.path.join(self.tmp.name, 'm.db'))
        DatabaseMigration(var.db, var.music_db).migrate()
        var.cache = wl.FakeCache()
        self.env = mock.patch.dict(os.environ)
        self.env.start()
        self.addCleanup(self.env.stop)
        os.environ.pop('ANTHROPIC_API_KEY', None)

    def add(self, item_id, title, **fields):
        var.music_db.insert_music({'id': item_id, 'type': 'url', 'title': title, 'path': '', 'tags': [],
                                   'keywords': title, 'url': f'https://www.youtube.com/watch?v={item_id}',
                                   'duration': 200, 'ready': 'yes', 'thumbnail': None, 'track': '',
                                   'artwork': 'album', 'artwork_done': True, 'shazam': '', **fields})

    def age(self, seconds=3600):
        conn = sqlite3.connect(var.music_db.db_path)
        with conn:
            conn.execute(f"UPDATE music SET create_at = DATETIME('now', '-{seconds} seconds') WHERE id != 'info'")
        conn.close()


class MigrationTest(Base):
    def test_existing_library_gets_the_tables(self):
        self.add('a', 'Dua Lipa - Levitating (Official Video)')
        conn = sqlite3.connect(var.music_db.db_path)
        with conn:
            for table in ('music_artist', 'artist_alias', 'artist_state', 'artist_lookup'):
                conn.execute(f'DROP TABLE {table}')
        version = conn.execute("SELECT * FROM music WHERE id='info'").fetchall()
        DatabaseMigration(var.db, var.music_db).migrate()
        DatabaseMigration(var.db, var.music_db).migrate()
        self.assertEqual(version, conn.execute("SELECT * FROM music WHERE id='info'").fetchall())
        conn.close()
        artists.Classifier(var.music_db).rebuild()
        self.assertEqual({'a': ['Dua Lipa']}, var.music_db.artists.names_of(['a']))


class ClassifierTest(Base):
    def setUp(self):
        super().setUp()
        self.asked = []
        for name, answer in (('youtube_channel', lambda url: self.asked.append(url) or ''),
                             ('lookup_artists',
                              lambda names: (self.asked.extend(names) or {n: [] for n in names}, set()))):
            patcher = mock.patch.object(artists, name, answer)
            patcher.start()
            self.addCleanup(patcher.stop)
        patcher = mock.patch.object(artwork, '_throttle', lambda *a: None)
        patcher.start()
        self.addCleanup(patcher.stop)

    def drain(self, classifier=None, steps=200):
        classifier = classifier or artists.Classifier(var.music_db)
        for _ in range(steps):
            if not classifier.step():
                return classifier
        self.fail('never finished')

    def source(self, item_id):
        return var.music_db.artists.assignments()[item_id][0]

    def test_a_better_source_replaces_a_weaker_one(self):
        self.add('a', 'Doja Cat - Streets (Audio)')
        self.drain()
        self.assertEqual(rules.TITLE, self.source('a'))
        self.add('a', 'Doja Cat - Streets (Audio)', artist='Doja Cat', track='Streets')
        self.drain()
        self.assertEqual(rules.RECOGNITION, self.source('a'))

    def test_nothing_is_asked_twice(self):
        self.add('a', 'bliss')
        self.add('b', 'Adele - Hello (Official Video)', artist='Adele')
        self.drain()
        self.assertEqual(['https://www.youtube.com/watch?v=a', 'Adele'], self.asked)
        self.drain()  # 重启
        self.assertEqual(2, len(self.asked))

    def test_stopping_halfway_continues_where_it_was(self):
        for i in range(5):
            self.add(f'i{i}', 'bliss')
        classifier = artists.Classifier(var.music_db)
        classifier.step()
        classifier.step()
        self.drain()
        self.assertEqual(5, len(self.asked))
        self.assertEqual(5, len(set(self.asked)))

    def test_a_source_that_is_down_is_tried_later_and_not_recorded(self):
        self.add('a', 'bliss')
        with mock.patch.object(artists, 'youtube_channel', side_effect=artists.Unreachable('down')) as asked, \
                self.assertLogs('bot', 'WARNING'):
            self.drain()
            self.assertEqual(1, asked.call_count)
        self.assertIsNone(var.music_db.artists.rows()[0]['asked_uploader'])
        self.drain()
        self.assertEqual(1, len(self.asked))

    def test_without_a_key_items_wait_and_are_picked_up_later(self):
        self.add('a', '你是我的眼 蕭煌奇 好聽')
        self.age()
        self.drain()
        self.assertEqual(rules.NONE, self.source('a'))
        os.environ['ANTHROPIC_API_KEY'] = 'test'
        with mock.patch.object(artist_ai, 'ask', return_value={'a': ['蕭煌奇']}) as ask:
            self.drain()
            self.assertEqual((rules.AI, [('萧煌奇', '蕭煌奇')]), var.music_db.artists.assignments()['a'])
            self.drain()
            self.assertEqual(1, ask.call_count)
            # 标题改了才重新问
            self.add('a', '另一个标题')
            self.drain()
            self.assertEqual(2, ask.call_count)

    def test_ai_is_asked_in_batches_and_not_about_new_items(self):
        os.environ['ANTHROPIC_API_KEY'] = 'test'
        for i in range(25):
            self.add(f'i{i}', f'搞笑视频{i}')
        self.age()
        self.add('new', '刚加的视频')
        with mock.patch.object(artist_ai, 'ask', return_value={}) as ask:
            self.drain()
        self.assertEqual([20, 5], [len(c.args[0]) for c in ask.call_args_list])
        self.assertNotIn('new', [r['id'] for c in ask.call_args_list for r in c.args[0]])

    def test_a_rejected_key_turns_ai_off_until_restart(self):
        os.environ['ANTHROPIC_API_KEY'] = 'test'
        self.add('a', '搞笑视频')
        self.age()
        with mock.patch.object(artist_ai, 'ask', side_effect=artist_ai.Unavailable('401', permanent=True)) as ask, \
                self.assertLogs('bot', 'WARNING'):
            classifier = self.drain()
            classifier._resting = {k: v for k, v in classifier._resting.items() if v == float('inf')}
            self.drain(classifier)
        self.assertEqual(1, ask.call_count)

    def test_ai_is_asked_about_guesses_too(self):
        os.environ['ANTHROPIC_API_KEY'] = 'test'
        self.add('a', 'Harbor - Lantern (Official Audio)')  # 两边都查无此人:按常规写法猜的
        self.add('b', 'Adele - Hello (Official Audio)', artist='Adele')
        self.age()
        with mock.patch.object(artist_ai, 'ask', return_value={'a': ['Lantern']}) as ask:
            self.drain()
        self.assertEqual(['a'], [r['id'] for c in ask.call_args_list for r in c.args[0]])
        self.assertEqual((rules.AI, [('lantern', 'Lantern')]), var.music_db.artists.assignments()['a'])

    def test_an_unexpected_error_rests_that_source_only(self):
        self.add('a', 'bliss')
        self.add('b', 'Adele - Hello (Official Audio)', artist='Adele')
        classifier = artists.Classifier(var.music_db)
        with mock.patch.object(artists, 'youtube_channel', side_effect=KeyError('x')) as channel:
            with self.assertRaises(KeyError):  # run() 记日志后接着来
                classifier.step()
            self.drain(classifier)
            self.assertEqual(1, channel.call_count)
        self.assertEqual(['Adele'], self.asked)

    def test_a_label_found_online_stops_being_an_artist(self):
        self.add('a', 'Weekend', artist='Big Label', track='Weekend')
        classifier = artists.Classifier(var.music_db)
        classifier.rebuild()
        self.assertEqual(rules.RECOGNITION, self.source('a'))
        with mock.patch.object(artists, 'lookup_artists',
                               lambda names: ({n: [[n]] for n in names}, {'Big Label'} & set(names))):
            self.drain(classifier)
        self.assertEqual(rules.NONE, self.source('a'))

    def test_saving_an_item_wakes_the_worker(self):
        classifier = self.drain()
        var.music_db.on_change = classifier.changed
        self.add('a', 'Doja Cat - Streets (Audio)')
        self.assertTrue(classifier._wake.is_set())
        classifier._rebuilt_at = None
        self.drain(classifier)
        self.assertEqual(rules.TITLE, self.source('a'))

    def test_recognition_is_made_up_for_items_that_missed_it(self):
        self.add('a', 'bliss', artwork='video', artwork_done=False)
        self.age()

        def resolve(item, info):
            item.artist, item.track, item.artwork_done = 'Mariah Carey', 'Bliss', True

        thread = artwork.threading.Thread(target=artwork._run, daemon=True)
        with mock.patch.object(artwork, 'resolve', resolve), mock.patch.object(artwork, 'lookup_enabled', lambda: True):
            thread.start()
            self.drain()
        self.assertEqual((rules.RECOGNITION, [('mariahcarey', 'Mariah Carey')]),
                         var.music_db.artists.assignments()['a'])
        self.assertNotIn('a', var.cache)

    def test_another_version_is_recognised_again_once(self):
        self.add('a', '《那一年我們一起聽的陶喆》天天', artist='陶喆', track='天天 (Live)', shazam='done')
        self.add('b', '陶喆 - 找自己 (Live)', artist='陶喆', track='找自己 (Live)', shazam='done')
        self.age()
        seen = []

        def resolve(item, info):
            seen.append((item.id, item.artist, item.track, item.artwork))
            item.track, item.artwork_done = '', True

        thread = artwork.threading.Thread(target=artwork._run, daemon=True)
        with mock.patch.object(artwork, 'resolve', resolve), mock.patch.object(artwork, 'lookup_enabled', lambda: True):
            thread.start()
            self.drain()
            self.drain(artists.Classifier(var.music_db))
        self.assertEqual([('a', '陶喆', None, '')], seen)
        self.assertEqual(('', '陶喆'), tuple(var.music_db.query_music_by_id('a')[k] for k in ('track', 'artist')))

    def test_an_unreadable_item_does_not_stop_the_rest(self):
        self.add('a', 'bliss', artwork='video', artwork_done=False)
        self.add('b', 'Adele - Hello (Official Video)')
        self.age()
        classifier = artists.Classifier(var.music_db)
        failures = 0
        with mock.patch.object(artwork, 'recognise_stored', side_effect=KeyError('url')):
            for _ in range(50):
                try:
                    if not classifier.step():
                        break
                except KeyError:  # run() 记日志后接着来
                    failures += 1
        self.assertEqual(2, failures)
        self.assertIn('Adele', self.asked)


class ReadingsTest(Base):
    """scripts/apply_artist_readings.py 用的 apply_readings()。"""

    def setUp(self):
        super().setUp()
        self.add('a', 'Harbor - Lantern (Official Audio)')
        self.add('b', '搞笑视频')
        self.add('c', 'Adele - Hello', artist='Adele')
        self.add('d', '改过的标题')
        artists.Classifier(var.music_db).rebuild()
        self.readings = {'a': {'title': 'Harbor - Lantern (Official Audio)', 'artists': ['Lantern', 'Guest']},
                         'b': {'title': '搞笑视频', 'artists': []},
                         'c': {'title': 'Adele - Hello', 'artists': ['Hello']},
                         'd': {'title': '原来的标题', 'artists': ['Someone']},
                         'gone': {'title': 'x', 'artists': []}}

    def state(self):
        conn = sqlite3.connect(var.music_db.db_path)
        try:
            return [conn.execute(f'SELECT * FROM {t} ORDER BY 1, 2').fetchall()
                    for t in ('music', 'music_artist', 'artist_alias', 'artist_state')]
        finally:
            conn.close()

    def test_dry_run_changes_nothing(self):
        before = self.state()
        changed, skipped = artists.apply_readings(var.music_db, self.readings, dry_run=True)
        self.assertEqual([('a', 'Harbor - Lantern (Official Audio)', ['Harbor'], ['Lantern', 'Guest'])], changed)
        self.assertEqual({'c', 'd', 'gone'}, set(skipped))
        self.assertEqual(before, self.state())

    def test_applied_as_the_ai_layer(self):
        changed, _ = artists.apply_readings(var.music_db, self.readings)
        self.assertEqual(1, len(changed))
        found = var.music_db.artists.assignments()
        self.assertEqual((rules.AI, [('lantern', 'Lantern'), ('guest', 'Guest')]), found['a'])
        self.assertEqual((rules.NONE, []), found['b'])
        self.assertEqual(rules.RECOGNITION, found['c'][0])
        once = self.state()
        self.assertEqual([], artists.apply_readings(var.music_db, self.readings)[0])
        self.assertEqual(once, self.state())
        # 以后认出来了照样换掉
        self.add('a', 'Harbor - Lantern (Official Audio)', artist='Harbor')
        artists.Classifier(var.music_db).rebuild()
        self.assertEqual((rules.RECOGNITION, [('harbor', 'Harbor')]), var.music_db.artists.assignments()['a'])


class RecogniseStoredTest(Base):
    def test_an_item_in_use_gets_the_result_too(self):
        self.add('a', 'bliss', artwork='video', artwork_done=False)
        item = var.cache.get_item_by_id('a')
        self.assertFalse(artwork.recognise_stored(var.music_db, 'a', 1))
        # 补认歌期间被点了:认出来的照样进库(以前被丢掉,之后同一首的别的视频就并不进来),
        # 正在用的那个对象也带上,它存库时不会盖回去;没走完的它再自己走一遍
        other = wl.FakeCache()
        with mock.patch.object(var, 'cache', other):
            copy = other.get_item_by_id('a')
        copy.artist = 'Found'
        with mock.patch.object(artwork, 'ensure') as ensure:
            artwork._save_stored(copy)
        ensure.assert_called_once_with(item)
        self.assertEqual(('Found', 'Found'), (var.music_db.query_music_by_id('a').get('artist'), item.artist))

    def test_another_version_in_use_goes_through_the_normal_flow(self):
        self.add('a', '天天', artist='陶喆', track='天天 (Live)', album='Soul Power', shazam='done')
        item = var.cache.get_item_by_id('a')
        with mock.patch.object(artwork, 'ensure') as ensure:
            self.assertFalse(artwork.recognise_stored(var.music_db, 'a', 1))
        ensure.assert_called_once_with(item)
        self.assertEqual(('陶喆', None, '', False), (item.artist, item.track, item.album, artwork._done(item)))

    def test_a_deleted_item_is_not_brought_back(self):
        self.add('a', 'bliss')
        item = var.cache.get_item_by_id('a')
        var.cache.clear()
        var.music_db.delete_music(Condition().and_equal('id', 'a'))
        artwork._save_stored(item)
        self.assertIsNone(var.music_db.query_music_by_id('a'))


if __name__ == '__main__':
    unittest.main()
