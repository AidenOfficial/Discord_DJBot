# coding=utf-8
"""给人看的文字里不放 emoji:每个平台画得都不一样。要表情就用颜文字,例如 (˘ω˘)。"""
import ast
import json
import os
import re

import pytest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

#: 默认画成彩色图的字符,加上能被 U+FE0F 变成彩色图的常见符号。
#: ♪ ♡ ☆ ★ ● ▽ → ω 这些只有文字样子,颜文字和进度条要用,不在里面
EMOJI = re.compile(
    '[\U0001F000-\U0001FAFF️⃣'
    '‼⁉↔-↙↩↪⌚⌛⌨⏏⏩-⏳⏸-⏺Ⓜ'
    '▪▫▶◀◻-◾☀-☄☎☑☔☕☘☝☠☢☣'
    '☦☪☮☯☸-☺♀♂♈-♓♟♠♣♥♦♨♻'
    '♾♿⚒-⚗⚙⚛⚜⚠⚡⚧⚪⚫⚰⚱⚽⚾⛄'
    '⛅⛈⛎⛏⛑⛓⛔⛩⛪⛰-⛵⛷-⛺⛽✂✅'
    '✈-✍✏✒✔✖✝✡✨✳✴❄❇❌❎❓-❕'
    '❗❣❤➕-➗➡➰➿⤴⤵⬅-⬇⬛⬜⭐⭕'
    '〰〽㊗㊙]')

LANGS = ('zh_CN', 'en_US', 'ja_JP')
FILES = [f'lang/{name}.json' for name in LANGS] + [f'webui/src/i18n/{name}.ts' for name in ('zh-CN', 'en', 'ja')] + \
        ['commands/slash.py']


def emoji_lines(text):
    return [f'{n}: {line.strip()}' for n, line in enumerate(text.splitlines(), 1) if EMOJI.search(line)]


@pytest.mark.parametrize('path', FILES)
def test_no_emoji_in_texts(path):
    with open(os.path.join(ROOT, path), encoding='utf-8') as f:
        text = f.read()
    if path.endswith('.json'):  # \uXXXX 转义的也要看见
        text = json.dumps(json.loads(text), ensure_ascii=False, indent=1)
    found = emoji_lines(text)
    assert not found, (f'{path} 里有 emoji,每个平台画得都不一样。换成颜文字,例如 (˘ω˘) (°▽°) (TωT),或者直接删掉:\n'
                       + '\n'.join(found))


def test_the_check_knows_emoji_from_kaomoji():
    for bad in ('🎵', '🔴', '⏸', '▶', '❤️', '✨', '☺', '1️⃣', '♥'):
        assert emoji_lines(bad), bad
    for good in ('(˘ω˘)zzz', '(°▽°)', '(TωT)', '(´·ω·`)', '(^o^)/', '(¬ω¬)', '(=ω=)', '♪ ♡ ☆ ★ ● → — …'):
        assert not emoji_lines(good), good


def test_languages_have_the_same_texts():
    """少一条,那种语言的人就会看到英文。"""
    packs = {}
    for name in LANGS:
        with open(os.path.join(ROOT, 'lang', f'{name}.json'), encoding='utf-8') as f:
            packs[name] = json.load(f)
    for section in ('cli', 'web'):
        for name in LANGS:
            assert list(packs[name][section]) == list(packs['en_US'][section]), f'lang/{name}.json [{section}]'


def source_files():
    """bot 自己的 Python 文件(不含测试),相对仓库根目录。"""
    for folder in ('.', 'bot', 'commands', 'media'):
        for name in sorted(os.listdir(os.path.join(ROOT, folder))):
            if name.endswith('.py'):
                yield name if folder == '.' else f'{folder}/{name}'


def parse(path):
    with open(os.path.join(ROOT, path), encoding='utf-8') as f:
        return ast.parse(f.read(), path)


def literal_keys(node):
    """tr() 的第一个参数可能是哪些键;运行时才拼出来的不算。"""
    if isinstance(node, ast.IfExp):
        return literal_keys(node.body) + literal_keys(node.orelse)
    return [node.value] if isinstance(node, ast.Constant) and isinstance(node.value, str) else []


def test_no_emoji_in_the_code():
    """直接写在代码里的符号也算,例如语音频道状态里的 ⏸。面板按钮的图标除外:那是 Discord 自己画的,处处一样。"""
    found = []
    for path in source_files():
        tree = parse(path)
        skip = {id(n.value) for n in ast.walk(tree) if isinstance(n, ast.Expr)}  # 文档字符串
        for node in tree.body:
            if isinstance(node, ast.Assign) and getattr(node.targets[0], 'id', None) == 'PANEL_BUTTONS':
                skip |= {id(n) for n in ast.walk(node)}
        found += [f'{path}:{n.lineno}: {n.value.strip()}' for n in ast.walk(tree)
                  if isinstance(n, ast.Constant) and isinstance(n.value, str) and id(n) not in skip
                  and EMOJI.search(n.value)]
    assert not found, '代码里有每个平台画得都不一样的符号,换成文字或颜文字:\n' + '\n'.join(found)


def test_suggestions_name_the_current_song():
    """队列建议里正在放的那首用文字标出来。"""
    import types

    import constants
    from commands import autocomplete

    class Queue(list):
        current_index = 1

    constants.load_lang('en_US')
    songs = Queue(types.SimpleNamespace(format_title=lambda t=t: t) for t in ('One', 'Two'))
    out = autocomplete._queue(types.SimpleNamespace(playlist=songs, guild_id='g1'), None, '')
    assert out == [('1. One', 1), ('2. Now playing · Two', 2)]


def test_every_text_used_in_the_code_exists():
    """少一条,用到它的命令会直接报错。"""
    with open(os.path.join(ROOT, 'lang', 'en_US.json'), encoding='utf-8') as f:
        pack = json.load(f)
    missing, seen = [], 0
    for path in source_files():
        tree = parse(path)
        sections = {'tr_cli': 'cli', 'tr_web': 'web'}
        for node in ast.walk(tree):
            if isinstance(node, ast.ImportFrom) and node.module == 'constants':
                sections.update({a.asname: sections[a.name] for a in node.names if a.asname and a.name in sections})
        for node in ast.walk(tree):
            if not isinstance(node, ast.Call) or not node.args:
                continue
            section = sections.get(getattr(node.func, 'id', None) or getattr(node.func, 'attr', None))
            for key in literal_keys(node.args[0]) if section else ():
                seen += 1
                if key not in pack[section]:
                    missing.append(f'{path}:{node.lineno}: {key}')
    assert seen > 100  # 一条都没扫到的话,上面的检查就是空的
    assert not missing, 'lang/*.json 里没有这些文字,三种语言都要加上:\n' + '\n'.join(missing)


#: 把文字交给 Discord 的调用
SENDS = {'send_msg', 'send_channel_msg', 'tell_channel', 'send_announcement', 'send_multi_lines', 'send_multi_lines_in_channel',
         'reply', 'send', 'send_message', 'edit_original_response', '_refuse',
         'Embed', 'set_author', 'set_footer', 'add_field', 'Button', 'TextInput', 'Modal'}
#: 不直接发、但返回值就是给人看的文字的函数
RETURNS = {'bot/core.py': {'_permission_refusal'}, 'bot/hub.py': {'_refusal', 'request_session'},
           'bot/discord_link.py': {'_need_session'}, 'util.py': {'upgrade_extractors'},
           'bot/now_playing.py': {'build_panel', 'build_ended', 'voice_status'},
           'commands/autocomplete.py': {'_queue', '_playlist', '_file', '_radio', '_tag'}}
NOT_TEXT = {'custom_id', 'url', 'style', 'emoji'}
TRANSLATES = {'tr', 'tr_cli', 'tr_web'}
PASSES_TEXT_ON = {'format', 'join', 'escape', 'html_to_markdown', 'split_message', '_clip', 'str', 'strip'}
MARKUP = re.compile(r'<[^<>]*>|&#?\w+;|\{[^{}]*\}')
#: 三个字母以上的词,或者中文日文;ID、URL 里的 {} 和标签不算
WORDS = re.compile('[A-Za-z]{3,}|[\u3040-\u30ff\u4e00-\u9fff]')


def called(node):
    return getattr(node.func, 'id', None) or getattr(node.func, 'attr', None)


class HardCoded:
    """从"发出去"的地方往回找:变量、拼接、辅助函数里有没有没经过 tr() 的句子。"""

    def __init__(self, trees):
        self.trees = trees
        self.sent = 0
        self.found = set()
        self.helpers = {}
        self.constants = {}
        for path, tree in trees.items():
            for node in ast.walk(tree):
                if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                    self.helpers.setdefault(node.name, []).append((path, node))
            for node in tree.body:
                if isinstance(node, ast.Assign):
                    for target in node.targets:
                        if isinstance(target, ast.Name):
                            self.constants.setdefault(target.id, []).append((path, node.value))

    def run(self):
        for path, tree in self.trees.items():
            functions = [n for n in tree.body if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))]
            functions += [n for c in tree.body if isinstance(c, ast.ClassDef) for n in c.body
                          if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))]
            for function in functions:
                if function.name in RETURNS.get(path, ()):
                    self.returns(path, function, set())
                for node in ast.walk(function):
                    if isinstance(node, ast.Call) and called(node) in SENDS:
                        self.sent += 1
                        for arg in node.args + [k.value for k in node.keywords if k.arg not in NOT_TEXT]:
                            self.look(arg, path, function, set())
        return sorted(self.found)

    def returns(self, path, function, seen):
        for node in ast.walk(function):
            if isinstance(node, ast.Return) and node.value is not None:
                self.look(node.value, path, function, seen)

    def check(self, text, node, path):
        if WORDS.search(MARKUP.sub(' ', text)):
            self.found.add(f'{path}:{node.lineno}: {text.strip()}')

    def look(self, node, path, scope, seen):
        if isinstance(node, ast.Constant):
            if isinstance(node.value, str):
                self.check(node.value, node, path)
        elif isinstance(node, ast.JoinedStr):
            self.check(''.join(v.value if isinstance(v, ast.Constant) else '{}' for v in node.values), node, path)
            for value in node.values:
                if isinstance(value, ast.FormattedValue):
                    self.look(value.value, path, scope, seen)
        elif isinstance(node, ast.Name):
            self.variable(node.id, path, scope, seen)
        elif isinstance(node, ast.Call):
            self.call(node, path, scope, seen)
        else:
            parts = {ast.BinOp: ('left', 'right'), ast.BoolOp: ('values',), ast.IfExp: ('body', 'orelse'),
                     ast.List: ('elts',), ast.Tuple: ('elts',), ast.Dict: ('values',), ast.ListComp: ('elt',),
                     ast.GeneratorExp: ('elt',), ast.Subscript: ('value',), ast.Starred: ('value',),
                     ast.Await: ('value',)}.get(type(node), ())
            for part in parts:
                value = getattr(node, part)
                for child in value if isinstance(value, list) else [value]:
                    self.look(child, path, scope, seen)

    def variable(self, name, path, scope, seen):
        if (path, scope.name, name) in seen:
            return
        seen.add((path, scope.name, name))
        local = False
        for node in ast.walk(scope):
            value = None
            if isinstance(node, ast.Assign) and any(isinstance(t, ast.Name) and t.id == name for t in node.targets):
                value = node.value
            elif isinstance(node, ast.AugAssign) and getattr(node.target, 'id', None) == name:
                value = node.value
            elif isinstance(node, ast.Call) and called(node) in ('append', 'extend') and node.args \
                    and getattr(getattr(node.func, 'value', None), 'id', None) == name:
                value = node.args[0]
            if value is not None:
                local = True
                self.look(value, path, scope, seen)
        if not local and name.isupper():
            for where, value in self.constants.get(name, ()):
                self.look(value, where, scope, seen)

    def call(self, node, path, scope, seen):
        name = called(node)
        if name in TRANSLATES:
            return
        if name in PASSES_TEXT_ON:
            if isinstance(node.func, ast.Attribute):
                self.look(node.func.value, path, scope, seen)
            for arg in node.args + [k.value for k in node.keywords]:
                self.look(arg, path, scope, seen)
            return
        helpers = self.helpers.get(name, ())
        if len(helpers) == 1 and (helpers[0][0], name) not in seen:
            seen.add((helpers[0][0], name))
            self.returns(*helpers[0], seen)


def test_discord_replies_are_translated():
    """发到 Discord 的句子都从 lang/*.json 来,不然选了中文、日文的 bot 会突然说英文。"""
    scan = HardCoded({path: parse(path) for path in source_files()})
    found = scan.run()
    assert scan.sent > 100  # 一处都没扫到的话,这个检查就是空的
    for path, names in RETURNS.items():
        assert names <= {n.name for n in ast.walk(scan.trees[path]) if hasattr(n, 'name')}, f'{path} 里的函数改名了'
    assert not found, '写死的句子,三种语言的 lang/*.json 各加一条,再用 tr() 取:\n' + '\n'.join(found)


def test_the_check_finds_hard_coded_replies():
    def found(body):
        return HardCoded({'x.py': ast.parse(body)}).run()

    for bad in ("def f(bot, t):\n bot.send_msg('Not here.', t)",
                "def f(bot, t):\n bot.send_msg(f'No {t} found', t)",
                "def f(bot, t):\n msg = tr('a')\n msg += 'Try again'\n bot.send_msg(msg, t)",
                "def f(bot, t):\n lines = []\n lines.append('<b>随便</b>')\n send_multi_lines(bot, lines, t)",
                "SORRY = 'Not now'\ndef f(bot, t):\n bot.send_msg(SORRY, t)",
                "def g():\n return 'All done'\ndef f(bot, t):\n bot.send_msg(g(), t)",
                "class C:\n async def f(self, i):\n  await i.response.send_message('Not now', ephemeral=True)"):
        assert found(bad), bad
    for good in ("def f(bot, t):\n bot.send_msg(tr('a', who=t.get('name', 'nobody')), t)",
                 "def f(bot, t):\n log.info('something happened')\n bot.send_msg(tr('a') + '<br />', t)",
                 "def f(bot, t, url):\n bot.send_msg(f\"<li><a href='{url}'>{t['title']}</a> (ID)</li>\", t)"):
        assert not found(good), good


@pytest.mark.parametrize('lang', LANGS)
def test_slash_descriptions_fit(lang):
    """Discord 的命令说明最多 100 个字符,超出的会被截掉。"""
    from commands import slash
    for spec in slash.specs():
        for desc in [spec.desc] + [o.desc for o in spec.options]:
            text = slash.text_for(desc, lang)
            assert len(text) <= 100, f'/{spec.name}: {text}'
