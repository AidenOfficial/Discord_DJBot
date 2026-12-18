#!/usr/bin/env python3
# coding=utf-8
"""把人工(或别处的 Claude)读好的歌手写进曲库,等同于 media/artist_ai.py 问到的回答。

没有设 ANTHROPIC_API_KEY 时,用它补上规则认不出的那些。bot 开着时也能跑:

    docker exec discord-music venv/bin/python scripts/apply_artist_readings.py \
        --db <music.db 的路径> <文件> --dry-run

文件是 {条目 id: {"title": 标题, "artists": [名字, ...]}},[] 表示没有歌手。标题和曲库里的对不上就不用。
"""

import argparse
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from database import MusicDatabase  # noqa: E402
from media.artists import apply_readings  # noqa: E402


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('file')
    parser.add_argument('--db', required=True, help='music.db')
    parser.add_argument('--dry-run', action='store_true', help='只列出会改什么,不写')
    args = parser.parse_args()
    if not os.path.isfile(args.db):
        parser.error(f'{args.db}: no such database')
    with open(args.file, encoding='utf-8') as f:
        readings = json.load(f)

    changed, skipped = apply_readings(MusicDatabase(args.db), readings, args.dry_run)
    for item_id, title, before, after in changed:
        print(f"{item_id[:8]}  {', '.join(before) or '-'} -> {', '.join(after) or '-'}  |  {title[:80]}")
    for item_id, reason in sorted(skipped.items()):
        print(f"{item_id[:8]}  not used: {reason}")
    print(f"{len(readings)} readings, {len(changed)} items {'would change' if args.dry_run else 'changed'}, "
          f"{len(skipped)} not used")


if __name__ == '__main__':
    main()
