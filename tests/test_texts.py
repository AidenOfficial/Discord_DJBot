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


@pytest.mark.parametrize('lang', LANGS)
def test_slash_descriptions_fit(lang):
    """Discord 的命令说明最多 100 个字符,超出的会被截掉。"""
    from commands import slash
    for spec in slash.specs():
        for desc in [spec.desc] + [o.desc for o in spec.options]:
            text = slash.text_for(desc, lang)
            assert len(text) <= 100, f'/{spec.name}: {text}'
