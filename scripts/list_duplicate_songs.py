#!/usr/bin/env python3
# coding=utf-8
"""列出曲库里已经存在的重复:按 media/same_song.py 的规则是同一首歌的两个视频。只读,什么都不改。

bot 开着时也能跑(数据库按只读方式打开):

    docker exec discord-music venv/bin/python scripts/list_duplicate_songs.py --db <music.db 的路径>

每一对先列先进曲库的那首;"own in" 是把它当自己曲库的服务器(music_origin)。
要不要并、并哪边,由人决定:新点的歌才会自动并,已有的不会。
"""

import argparse
import json
import os
import sqlite3
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from media import same_song  # noqa: E402


def read_rows(conn):
    rows = []
    for item_id, item_type, title, metadata, created in conn.execute(
            "SELECT id, type, title, metadata, create_at FROM music WHERE id != 'info' ORDER BY create_at, id"):
        try:
            meta = json.loads(metadata or '{}')
        except ValueError:
            continue
        meta.update(id=item_id, type=item_type, title=title or '', created=created)
        rows.append(meta)
    return rows


def owners(conn):
    found = {}
    has_origin = conn.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='music_origin'").fetchone()
    if has_origin:
        for item_id, guild_id in conn.execute("SELECT item_id, guild_id FROM music_origin"):
            found.setdefault(item_id, []).append(guild_id)
    return found


def describe(row, owned):
    return (f"  {row['id'][:8]}  {int(row.get('duration') or 0):>4}s  {row['title'][:80]}\n"
            f"            recognised: {row.get('track') or '-'} / {row.get('artist') or '-'}"
            f"  |  {row.get('url') or ''}  |  own in: {', '.join(owned.get(row['id'], [])) or '-'}")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--db', required=True, help='music.db')
    args = parser.parse_args()
    if not os.path.isfile(args.db):
        parser.error(f'{args.db}: no such database')
    conn = sqlite3.connect('file:' + os.path.abspath(args.db) + '?mode=ro', uri=True)
    try:
        rows, owned, names = read_rows(conn), owners(conn), same_song.Aliases.read(conn)
    finally:
        conn.close()
    pairs = same_song.duplicates(rows, names)
    for first, second, basis in pairs:
        print(f"same song ({basis}):")
        print(describe(first, owned))
        print(describe(second, owned))
    print(f"{len(rows)} songs, {len(pairs)} pairs of the same song")


if __name__ == '__main__':
    main()
