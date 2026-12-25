import contextlib
import os
import re
import sqlite3
import json
import time
import logging

log = logging.getLogger("bot")

#: 一天内进曲库的歌 bot 自动打上的标签(manage_special_tags)。能按它点歌,但不当成用户的标签给人看
RECENT_TAG = 'recent added'


def shown_tags(tags):
    return [tag for tag in tags if tag != RECENT_TAG]


class DatabaseError(Exception):
    pass


class Condition:
    def __init__(self):
        self.filler = []
        self._sql = ""
        self._limit = 0
        self._offset = 0
        self._order_by = ""
        self._desc = ""
        self.has_regex = False
        pass

    def sql(self, conn: sqlite3.Connection = None):
        sql = self._sql
        if not self._sql:
            sql = "1"
        if self._order_by:
            sql += f" ORDER BY {self._order_by}"
            if self._desc:
                sql += " DESC"
        if self._limit:
            sql += f" LIMIT {self._limit}"
        if self._offset:
            sql += f" OFFSET {self._offset}"
        if self.has_regex and conn:
            conn.create_function("REGEXP", 2, self._regexp)

        return sql

    @staticmethod
    def _regexp(expr, item):
        if not item:
            return False
        reg = re.compile(expr)
        return reg.search(item) is not None

    def or_equal(self, column, equals_to, case_sensitive=True):
        if not case_sensitive:
            column = f"LOWER({column})"
            equals_to = equals_to.lower()

        if self._sql:
            self._sql += f" OR {column}=?"
        else:
            self._sql += f"{column}=?"

        self.filler.append(equals_to)

        return self

    def and_equal(self, column, equals_to, case_sensitive=True):
        if not case_sensitive:
            column = f"LOWER({column})"
            equals_to = equals_to.lower()

        if self._sql:
            self._sql += f" AND {column}=?"
        else:
            self._sql += f"{column}=?"

        self.filler.append(equals_to)

        return self

    def or_like(self, column, equals_to, case_sensitive=True):
        if not case_sensitive:
            column = f"LOWER({column})"
            equals_to = equals_to.lower()

        if self._sql:
            self._sql += f" OR {column} LIKE ?"
        else:
            self._sql += f"{column} LIKE ?"

        self.filler.append(equals_to)

        return self

    def and_like(self, column, equals_to, case_sensitive=True):
        if not case_sensitive:
            column = f"LOWER({column})"
            equals_to = equals_to.lower()

        if self._sql:
            self._sql += f" AND {column} LIKE ?"
        else:
            self._sql += f"{column} LIKE ?"

        self.filler.append(equals_to)

        return self

    def and_regexp(self, column, regex):
        self.has_regex = True

        if self._sql:
            self._sql += f" AND {column} REGEXP ?"
        else:
            self._sql += f"{column} REGEXP ?"

        self.filler.append(regex)

        return self

    def or_regexp(self, column, regex):
        self.has_regex = True

        if self._sql:
            self._sql += f" OR {column} REGEXP ?"
        else:
            self._sql += f"{column} REGEXP ?"

        self.filler.append(regex)

        return self

    def or_sub_condition(self, sub_condition):
        if sub_condition.has_regex:
            self.has_regex = True

        self.filler.extend(sub_condition.filler)
        if self._sql:
            self._sql += f" OR ({sub_condition.sql(None)})"
        else:
            self._sql += f"({sub_condition.sql(None)})"

        return self

    def or_not_sub_condition(self, sub_condition):
        if sub_condition.has_regex:
            self.has_regex = True

        self.filler.extend(sub_condition.filler)
        if self._sql:
            self._sql += f" OR NOT ({sub_condition.sql(None)})"
        else:
            self._sql += f"NOT ({sub_condition.sql(None)})"

        return self

    def and_sub_condition(self, sub_condition):
        if sub_condition.has_regex:
            self.has_regex = True

        self.filler.extend(sub_condition.filler)
        if self._sql:
            self._sql += f" AND ({sub_condition.sql(None)})"
        else:
            self._sql += f"({sub_condition.sql(None)})"

        return self

    def and_not_sub_condition(self, sub_condition):
        if sub_condition.has_regex:
            self.has_regex = True

        self.filler.extend(sub_condition.filler)
        if self._sql:
            self._sql += f" AND NOT({sub_condition.sql(None)})"
        else:
            self._sql += f"NOT ({sub_condition.sql(None)})"

        return self

    def and_from_guild(self, guild_id):
        """只要这个服务器加过的条目(music_origin 表)。前面的条件整体加括号,里面的 OR 不会把它带偏。"""
        clause = "id IN (SELECT item_id FROM music_origin WHERE guild_id=?)"
        self._sql = f"({self._sql}) AND {clause}" if self._sql else clause
        self.filler.append(str(guild_id))
        return self

    def _and(self, clause, *filler):
        self._sql = f"({self._sql}) AND {clause}" if self._sql else clause
        self.filler.extend(filler)
        return self

    def and_artist(self, key, guild_id=None):
        """只要这位歌手的歌(key 是他任意一种写法的 key)。guild_id:按这个服务器改过的歌手算(server_artists)。"""
        return self._and(f"id IN (SELECT a.item_id FROM {SERVER_ARTISTS} a LEFT JOIN artist_alias g ON g.key = a.key "
                         "WHERE COALESCE(g.grp, a.key) = "
                         "COALESCE((SELECT grp FROM artist_alias WHERE key = ?), ?))",
                         *server_artists(guild_id), str(key), str(key))

    def and_no_artist(self, guild_id=None):
        """只要没有歌手的(未分类)。"""
        return self._and(f"id NOT IN (SELECT item_id FROM {SERVER_ARTISTS})", *server_artists(guild_id))

    def and_keyword(self, keyword, artist_key='', guild_id=None):
        """歌名里有 keyword,或者歌手名(任意一种写法)里有,或者这个服务器给它改的名字里有。"""
        from media import user_text
        fixed = (_guild_key(guild_id), f"%{user_text.key(keyword)}%")
        if not artist_key:
            return self._and(f"(LOWER(keywords) LIKE ? OR {FIXED_NAME_MATCH})", f"%{keyword.lower()}%", *fixed)
        return self._and(f"(LOWER(keywords) LIKE ? OR {FIXED_NAME_MATCH} OR id IN ("
                         f"SELECT a.item_id FROM {SERVER_ARTISTS} a LEFT JOIN artist_alias g ON g.key = a.key "
                         "WHERE a.key LIKE ? OR g.grp IN (SELECT grp FROM artist_alias WHERE key LIKE ?)))",
                         f"%{keyword.lower()}%", *fixed, *server_artists(guild_id),
                         f"%{artist_key}%", f"%{artist_key}%")

    def limit(self, limit):
        self._limit = limit

        return self

    def offset(self, offset):
        self._offset = offset

        return self

    def order_by(self, order_by, desc=False):
        self._order_by = order_by
        self._desc = desc

        return self

    def and_not_merged(self, guild_id):
        """去掉在这个服务器被认成同一首、并进了别的歌的视频(media/same_song.py)。"""
        return self._and("id NOT IN (SELECT item_id FROM music_same WHERE guild_id=? AND state='merged')",
                         str(guild_id or ''))


SETTING_DB_VERSION = 3
MUSIC_DB_VERSION = 4


class SettingsDatabase:
    def __init__(self, db_path):
        self.db_path = db_path

    def get(self, section, option, **kwargs):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        result = cursor.execute("SELECT value FROM botamusique WHERE section=? AND option=?",
                                (section, option)).fetchall()
        conn.close()

        if len(result) > 0:
            return result[0][0]
        else:
            if 'fallback' in kwargs:
                return kwargs['fallback']
            else:
                raise DatabaseError("Item not found")

    def getboolean(self, section, option, **kwargs):
        return bool(int(self.get(section, option, **kwargs)))

    def getfloat(self, section, option, **kwargs):
        return float(self.get(section, option, **kwargs))

    def getint(self, section, option, **kwargs):
        return int(self.get(section, option, **kwargs))

    def set(self, section, option, value):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute("INSERT OR REPLACE INTO botamusique (section, option, value) "
                       "VALUES (?, ?, ?)", (section, option, value))
        conn.commit()
        conn.close()

    def has_option(self, section, option):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        result = cursor.execute("SELECT value FROM botamusique WHERE section=? AND option=?",
                                (section, option)).fetchall()
        conn.close()
        if len(result) > 0:
            return True
        else:
            return False

    def remove_option(self, section, option):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute("DELETE FROM botamusique WHERE section=? AND option=?", (section, option))
        conn.commit()
        conn.close()

    def remove_section(self, section):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute("DELETE FROM botamusique WHERE section=?", (section,))
        conn.commit()
        conn.close()

    def items(self, section):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        results = cursor.execute("SELECT option, value FROM botamusique WHERE section=?", (section,)).fetchall()
        conn.close()

        if len(results) > 0:
            return list(map(lambda v: (v[0], v[1]), results))
        else:
            return []

    def drop_table(self):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute("DROP TABLE botamusique")
        conn.close()


#: 不按任何服务器看时用的 guild 键:服务器 id 都是数字,撞不上
NO_GUILD = '*'

#: 一个服务器看到的"每首歌的歌手"(和 music_artist 一样的四列):这个服务器改过名的歌(music_fix 里有它,
#: 不管哪一种)用 music_fix_artist 里它自己的那几行(可能一行也没有),其余的用 music_artist。
#: 两个 ? 都是 guild 键。读"服务器 G 里一首歌的歌手"一律经过 server_artists(),不直接读 music_artist。
SERVER_ARTISTS = ("(SELECT item_id, position, key, name FROM music_fix_artist WHERE guild_id = ? "
                  "UNION ALL SELECT item_id, position, key, name FROM music_artist "
                  "WHERE item_id NOT IN (SELECT item_id FROM music_fix WHERE guild_id = ?))")


#: 曲库搜索:这个服务器手动改的名字里有没有这个词。参数:guild 键,LIKE 模式(user_text.key 之后)
FIXED_NAME_MATCH = ("id IN (SELECT item_id FROM music_fix WHERE guild_id = ? AND kind = 'manual' "
                    "AND search LIKE ?)")


def _guild_key(guild_id):
    return NO_GUILD if guild_id is None else str(guild_id)


def server_artists(guild_id):
    """SERVER_ARTISTS 的参数:服务器 guild_id 看到的歌手行(item_id, position, key, name)。
    guild_id 为 None = 不按服务器(谁的改名都不算),用于全局的统计。"""
    key = _guild_key(guild_id)
    return key, key


class SongFixTables:
    """各服务器自己改的歌名(media/song_name.py)。music 表是所有服务器共用的,改名只记在这里。

      music_fix         每个服务器每首歌一行:kind 'raw'(不是这首歌,显示视频原标题)或 'manual'(自己填的
                        track / artist);search 是 track + artist 的比较用 key(NFKC + casefold),曲库搜索用
      music_fix_log     只追加:每次改动之前、之后的状态(JSON),谁、什么时候
      music_fix_artist  改过名的歌在这个服务器的歌手(和 music_artist 一样的列)
    """

    @staticmethod
    def ensure(conn):
        conn.execute("CREATE TABLE IF NOT EXISTS music_fix ("
                     "guild_id TEXT NOT NULL, "
                     "item_id TEXT NOT NULL, "
                     "kind TEXT NOT NULL, "
                     "track TEXT NOT NULL DEFAULT '', "
                     "artist TEXT NOT NULL DEFAULT '', "
                     "search TEXT NOT NULL DEFAULT '', "
                     "set_by TEXT, "
                     "set_by_name TEXT, "
                     "set_at REAL NOT NULL, "
                     "PRIMARY KEY (guild_id, item_id))")
        conn.execute("CREATE TABLE IF NOT EXISTS music_fix_log ("
                     "id INTEGER PRIMARY KEY AUTOINCREMENT, "
                     "guild_id TEXT NOT NULL, "
                     "item_id TEXT NOT NULL, "
                     "action TEXT NOT NULL, "
                     "before TEXT, "
                     "after TEXT, "
                     "user_id TEXT, "
                     "user_name TEXT, "
                     "at REAL NOT NULL)")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_music_fix_log_item ON music_fix_log (guild_id, item_id, id)")
        conn.execute("CREATE TABLE IF NOT EXISTS music_fix_artist ("
                     "guild_id TEXT NOT NULL, "
                     "item_id TEXT NOT NULL, "
                     "position INTEGER NOT NULL, "
                     "key TEXT NOT NULL, "
                     "name TEXT NOT NULL, "
                     "PRIMARY KEY (guild_id, item_id, position))")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_music_fix_artist_key ON music_fix_artist (key)")


class ArtistTables:
    """曲库按歌手分类用的表(和 music 表在同一个库)。怎么判断见 media/artists.py。

      music_artist   每首歌的歌手,position 0 是主要的那位
      artist_alias   同一位歌手的不同写法 → 同一组
      artist_state   每首歌由哪一层定的,以及问过的结果(频道名、AI),不重复问
      artist_lookup  查过的歌手名,同样不重复查

    前两张随时能从后两张和 music 表重新算出来。music 表里删掉的歌,这里的行留着不影响
    (查询都从 music 表出发),同一首再加回来时不用重新问。
    """

    def __init__(self, db_path):
        self.db_path = db_path

    @staticmethod
    def ensure(conn):
        conn.execute("CREATE TABLE IF NOT EXISTS music_artist ("
                     "item_id TEXT NOT NULL, "
                     "position INTEGER NOT NULL, "
                     "key TEXT NOT NULL, "
                     "name TEXT NOT NULL, "
                     "PRIMARY KEY (item_id, position))")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_music_artist_key ON music_artist (key)")
        conn.execute("CREATE TABLE IF NOT EXISTS artist_alias ("
                     "key TEXT PRIMARY KEY, "
                     "grp TEXT NOT NULL)")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_artist_alias_grp ON artist_alias (grp)")
        conn.execute("CREATE TABLE IF NOT EXISTS artist_state ("
                     "item_id TEXT PRIMARY KEY, "
                     "source TEXT NOT NULL DEFAULT '', "
                     "uploader TEXT, "                          # NULL = 还没问过
                     "ai_names TEXT, "                          # JSON 数组,NULL = 还没问过
                     "ai_title TEXT, "                          # 问的时候的标题,标题变了要重新问
                     "recognised INTEGER NOT NULL DEFAULT 0)")  # 补做过认歌了
        conn.execute("CREATE TABLE IF NOT EXISTS artist_lookup ("
                     "key TEXT PRIMARY KEY, "
                     "name TEXT NOT NULL, "
                     "found TEXT NOT NULL, "                    # JSON:[[写法, ...], ...],空 = 没有这个歌手
                     "label INTEGER NOT NULL DEFAULT 0, "       # 是厂牌,不是歌手
                     "checked_at REAL NOT NULL)")

    def _connect(self):
        return sqlite3.connect(self.db_path, timeout=30)

    def rows(self):
        """判断要用的字段,不带缩略图。"""
        conn = self._connect()
        try:
            found = conn.execute(
                "SELECT m.id, m.type, m.title, CAST(strftime('%s', m.create_at) AS INTEGER), "
                "json_extract(m.metadata, '$.artist'), json_extract(m.metadata, '$.track'), "
                "json_extract(m.metadata, '$.album'), json_extract(m.metadata, '$.uploader'), json_extract(m.metadata, '$.url'), "
                "json_extract(m.metadata, '$.duration'), s.source, s.uploader, s.ai_names, s.ai_title, "
                "COALESCE(s.recognised, 0) FROM music m LEFT JOIN artist_state s ON s.item_id = m.id "
                "WHERE m.id != 'info' ORDER BY m.create_at, m.id").fetchall()
        finally:
            conn.close()
        names = ('id', 'type', 'title', 'added_at', 'artist', 'track', 'album', 'uploader', 'url', 'duration',
                 'source', 'asked_uploader', 'ai', 'ai_title', 'recognised')
        out = []
        for values in found:
            row = dict(zip(names, values))
            row['title'] = row['title'] or ''
            row['uploader'] = row['uploader'] or row['asked_uploader'] or ''
            row['ai'] = json.loads(row['ai']) if row['ai'] is not None and row['ai_title'] == row['title'] else None
            out.append(row)
        return out

    def lookups(self):
        conn = self._connect()
        try:
            return {key: json.loads(found) for key, found in
                    conn.execute("SELECT key, found FROM artist_lookup").fetchall()}
        finally:
            conn.close()

    def labels(self):
        """查出来是厂牌的名字 {key}。"""
        conn = self._connect()
        try:
            return {key for key, in conn.execute("SELECT key FROM artist_lookup WHERE label")}
        finally:
            conn.close()

    def save_lookup(self, key, name, found, label=False):
        with self._write() as conn:
            conn.execute("INSERT OR REPLACE INTO artist_lookup (key, name, found, label, checked_at) "
                         "VALUES (?, ?, ?, ?, ?)",
                         (key, name, json.dumps(found, ensure_ascii=False), int(label), time.time()))

    def save_state(self, item_id, **fields):
        """只改给出的字段(uploader / ai_names / ai_title / recognised)。"""
        allowed = ('uploader', 'ai_names', 'ai_title', 'recognised')
        if any(name not in allowed for name in fields):
            raise ValueError(fields)
        with self._write() as conn:
            conn.execute("INSERT OR IGNORE INTO artist_state (item_id) VALUES (?)", (item_id,))
            conn.execute(f"UPDATE artist_state SET {', '.join(f'{n}=?' for n in fields)} WHERE item_id=?",
                         (*fields.values(), item_id))

    @contextlib.contextmanager
    def _write(self):
        conn = self._connect()
        try:
            with conn:
                yield conn
        finally:
            conn.close()

    def assignments(self):
        """{item_id: (来源, [(key, name), ...])},只含还在曲库里的歌。"""
        conn = self._connect()
        try:
            out = {item_id: (source, []) for item_id, source in conn.execute(
                "SELECT s.item_id, s.source FROM artist_state s JOIN music m ON m.id = s.item_id WHERE s.source != ''")}
            for item_id, key, name in conn.execute(
                    "SELECT item_id, key, name FROM music_artist ORDER BY item_id, position"):
                if item_id in out:
                    out[item_id][1].append((key, name))
        finally:
            conn.close()
        return out

    def save_assignments(self, changed, aliases):
        """changed:{item_id: (来源, [(key, name), ...])};aliases:{key: 组},整张换掉。"""
        with self._write() as conn:
            for item_id, (source, names) in changed.items():
                conn.execute("INSERT INTO artist_state (item_id, source) VALUES (?, ?) "
                             "ON CONFLICT (item_id) DO UPDATE SET source=excluded.source", (item_id, source))
                conn.execute("DELETE FROM music_artist WHERE item_id=?", (item_id,))
                conn.executemany("INSERT INTO music_artist (item_id, position, key, name) VALUES (?, ?, ?, ?)",
                                 [(item_id, i, key, name) for i, (key, name) in enumerate(names)])
            if dict(conn.execute("SELECT key, grp FROM artist_alias").fetchall()) != aliases:
                conn.execute("DELETE FROM artist_alias")
                conn.executemany("INSERT INTO artist_alias (key, grp) VALUES (?, ?)", aliases.items())

    def summary(self, visible, chosen=None, words=(), guild_id=None):
        """按歌手汇总 → ([{key, name, count, cover}], 未分类的数量)。

        visible:这个人看得到的歌;chosen:其中要数的(筛选之后的),不给就是全部。
        guild_id:歌手按这个服务器看到的算(server_artists)。
        words:只要名字(任意一种写法)里有这些字的歌手,artist_key 的形式。
        一位歌手在看得到的歌里至少当过一次主要歌手才单独成组,只客串过的不另开一组;成组之后,
        他参与的歌都算进去。key 和名字也只取自看得到的歌(最常用的写法),不露出别处有过什么。
        cover:要数的歌里最新一首有封面的 id,都没有封面是 None。"""
        conn = self._connect()
        try:
            rows = conn.execute(
                "SELECT m.id, a.position, a.key, a.name, COALESCE(g.grp, a.key), m.cover FROM "
                "(SELECT id, create_at, COALESCE(json_extract(metadata, '$.thumbnail'), '') != '' AS cover "
                f"FROM music WHERE id != 'info' AND {visible.sql(conn)}) m "
                f"LEFT JOIN {SERVER_ARTISTS} a ON a.item_id = m.id LEFT JOIN artist_alias g ON g.key = a.key "
                "ORDER BY m.create_at DESC, m.id, a.position",
                [*visible.filler, *server_artists(guild_id)]).fetchall()
            counted = None if chosen is None else {i for i, in conn.execute(
                f"SELECT id FROM music WHERE id != 'info' AND {chosen.sql(conn)}", chosen.filler)}
            spellings = {}
            if words:
                for key, group in conn.execute("SELECT key, grp FROM artist_alias"):
                    spellings.setdefault(group, []).append(key)
        finally:
            conn.close()
        groups, unclassified = {}, 0
        for item_id, position, key, name, group, has_cover in rows:
            wanted = counted is None or item_id in counted
            if group is None:
                unclassified += wanted
                continue
            entry = groups.setdefault(group, {'items': set(), 'names': {}, 'main': False, 'cover': None})
            if wanted:
                entry['items'].add(item_id)
                if has_cover and not entry['cover']:
                    entry['cover'] = item_id
            entry['names'][key, name] = entry['names'].get((key, name), 0) + 1
            entry['main'] = entry['main'] or position == 0
        artists = []
        for group, entry in groups.items():
            if entry['main'] and entry['items'] and all(
                    any(word in key for key in spellings.get(group, [group])) for word in words):
                key, name = min(entry['names'], key=lambda n: (-entry['names'][n], n[1].isascii(), n[1]))
                artists.append({'key': key, 'name': name, 'count': len(entry['items']), 'cover': entry['cover']})
        artists.sort(key=lambda a: (-a['count'], a['name'].lower()))
        return artists, unclassified

    def names_of(self, item_ids, guild_id=None):
        """{item_id: [歌手名, ...]},按服务器 guild_id 看到的(server_artists)。"""
        item_ids = list(item_ids)
        out = {}
        if item_ids:
            conn = self._connect()
            try:
                for item_id, name in conn.execute(
                        f"SELECT item_id, name FROM {SERVER_ARTISTS} a WHERE item_id IN "
                        f"({','.join('?' * len(item_ids))}) ORDER BY item_id, position",
                        [*server_artists(guild_id), *item_ids]):
                    out.setdefault(item_id, []).append(name)
            finally:
                conn.close()
        return out


class MusicDatabase:
    def __init__(self, db_path):
        self.db_path = db_path
        self.artists = ArtistTables(db_path)
        self.on_change = None  # 有条目写进来时通知(media/artists.py 在后台分类)

    def insert_music(self, music_dict, _conn=None):
        conn = sqlite3.connect(self.db_path) if _conn is None else _conn
        cursor = conn.cursor()

        id = music_dict['id']
        title = music_dict['title']
        type = music_dict['type']
        path = music_dict['path'] if 'path' in music_dict else ''
        keywords = music_dict['keywords']

        tags_list = list(dict.fromkeys(music_dict['tags']))
        tags = ''
        if tags_list:
            tags = ",".join(tags_list) + ","

        del music_dict['id']
        del music_dict['title']
        del music_dict['type']
        del music_dict['tags']
        if 'path' in music_dict:
            del music_dict['path']
        del music_dict['keywords']

        existed = cursor.execute("SELECT 1 FROM music WHERE id=?", (id,)).fetchall()
        if len(existed) == 0:
            cursor.execute(
                "INSERT INTO music (id, type, title, metadata, tags, path, keywords) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (id,
                 type,
                 title,
                 json.dumps(music_dict),
                 tags,
                 path,
                 keywords))
        else:
            cursor.execute("UPDATE music SET type=:type, title=:title, metadata=:metadata, tags=:tags, "
                           "path=:path, keywords=:keywords WHERE id=:id",
                           {'id': id,
                            'type': type,
                            'title': title,
                            'metadata': json.dumps(music_dict),
                            'tags': tags,
                            'path': path,
                            'keywords': keywords})

        if not _conn:
            conn.commit()
            conn.close()
            if self.on_change is not None:
                self.on_change()

    def query_music_ids(self, condition: Condition):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        results = cursor.execute("SELECT id FROM music WHERE id != 'info' AND %s" %
                                 condition.sql(conn), condition.filler).fetchall()
        conn.close()
        return list(map(lambda i: i[0], results))

    def query_all_paths(self, guild_id=None):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        condition = Condition().and_equal('type', 'file')
        if guild_id:
            condition.and_from_guild(guild_id)
        results = cursor.execute("SELECT path FROM music WHERE id != 'info' AND %s" % condition.sql(),
                                 condition.filler).fetchall()
        conn.close()
        paths = []
        for result in results:
            if result and result[0]:
                paths.append(result[0])

        return paths

    def query_all_tags(self, guild_id=None):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        condition = Condition()
        if guild_id:
            condition.and_from_guild(guild_id)
        results = cursor.execute("SELECT tags FROM music WHERE id != 'info' AND %s" % condition.sql(),
                                 condition.filler).fetchall()
        tags = []
        for result in results:
            for tag in result[0].strip(",").split(","):
                if tag and tag not in tags:
                    tags.append(tag)
        conn.close()
        return tags

    def query_music_count(self, condition: Condition):
        filler = condition.filler

        conn = sqlite3.connect(self.db_path)
        condition_str = condition.sql(conn)
        cursor = conn.cursor()
        results = cursor.execute("SELECT COUNT(*) FROM music "
                                 "WHERE id != 'info' AND %s" % condition_str, filler).fetchall()
        conn.close()

        return results[0][0]

    def query_music(self, condition: Condition, _conn=None):
        filler = condition.filler

        conn = sqlite3.connect(self.db_path) if _conn is None else _conn
        condition_str = condition.sql(conn)
        cursor = conn.cursor()
        results = cursor.execute("SELECT id, type, title, metadata, tags, path, keywords FROM music "
                                 "WHERE id != 'info' AND %s" % condition_str, filler).fetchall()
        if not _conn:
            conn.close()

        return self._result_to_dict(results)

    def _query_music_by_plain_sql_cond(self, sql_cond, _conn=None):
        conn = sqlite3.connect(self.db_path) if _conn is None else _conn
        cursor = conn.cursor()
        results = cursor.execute("SELECT id, type, title, metadata, tags, path, keywords FROM music "
                                 "WHERE id != 'info' AND %s" % sql_cond).fetchall()
        if not _conn:
            conn.close()

        return self._result_to_dict(results)

    def query_music_by_id(self, _id, _conn=None):
        results = self.query_music(Condition().and_equal("id", _id), _conn)
        if results:
            return results[0]
        else:
            return None

    def query_music_by_keywords(self, keywords, _conn=None, guild_id=None, hide_merged_in=None):
        """hide_merged_in:在这个服务器并进了别的歌的视频不列(看整个曲库时 guild_id 是 None,也要藏)。"""
        condition = Condition()

        for keyword in keywords:
            condition.and_like("title", f"%{keyword}%", case_sensitive=False)
        if guild_id:
            condition.and_from_guild(guild_id)

        return self.query_music(self._hide_merged(condition, hide_merged_in), _conn)

    def query_music_by_tags(self, tags, _conn=None, guild_id=None, hide_merged_in=None):
        condition = Condition()

        for tag in tags:
            condition.and_like("tags", f"%{tag},%", case_sensitive=False)
        if guild_id:
            condition.and_from_guild(guild_id)

        return self.query_music(self._hide_merged(condition, hide_merged_in), _conn)

    @staticmethod
    def _hide_merged(condition, guild_id):
        if not guild_id:
            return condition
        from bot import library_scope
        return library_scope.hide_merged(condition, guild_id)

    # ---- 条目来自哪个服务器(曲库按服务器分开时用) --------------------------------

    @staticmethod
    def ensure_origin_table(conn):
        """music_origin:(item_id, guild_id) 表示这首在这个服务器加过(进过队列、放过、存进曲库)。
        requester / requester_id / asked_at:这里第一个点它的人、他的 Discord 账号 id(可能不知道)、
        什么时候点的;三个都空 = 还没有人点过,或者是以前加的。
        返回是不是这次才建的。"""
        existed = MusicDatabase._has_origin_table(conn)
        conn.execute("CREATE TABLE IF NOT EXISTS music_origin ("
                     "item_id TEXT NOT NULL, "
                     "guild_id TEXT NOT NULL, "
                     "added_at REAL, "
                     "requester TEXT, "
                     "requester_id TEXT, "
                     "asked_at REAL, "
                     "PRIMARY KEY (item_id, guild_id))")
        # 只加列,不升库版本:旧镜像按列名写这张表,换回去照样能用
        columns = {row[1] for row in conn.execute("PRAGMA table_info(music_origin)")}
        for name, kind in (('requester', 'TEXT'), ('requester_id', 'TEXT'), ('asked_at', 'REAL')):
            if name not in columns:
                conn.execute(f"ALTER TABLE music_origin ADD COLUMN {name} {kind}")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_music_origin_guild ON music_origin (guild_id)")
        return not existed

    @staticmethod
    def _has_origin_table(conn):
        return conn.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='music_origin'"
                            ).fetchone() is not None

    def add_origin(self, item_id, guild_id, added_at=None, requester=None, requester_id=None):
        """added_at:什么时候加 / 点的,不给就是现在。点的人只留最早的那一位,不管谁先写进来。"""
        if not item_id or not guild_id:
            return
        at = added_at if added_at is not None else time.time()
        who = (str(requester), requester_id, at) if requester else (None, None, None)
        conn = sqlite3.connect(self.db_path, timeout=10)
        try:
            with conn:
                self.ensure_origin_table(conn)
                conn.execute("INSERT INTO music_origin (item_id, guild_id, added_at, requester, requester_id, asked_at) "
                             "VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (item_id, guild_id) DO UPDATE SET "
                             "requester=excluded.requester, requester_id=excluded.requester_id, "
                             "asked_at=excluded.asked_at WHERE excluded.requester IS NOT NULL "
                             "AND (music_origin.requester IS NULL OR excluded.asked_at < music_origin.asked_at)",
                             (str(item_id), str(guild_id), at, *who))
        finally:
            conn.close()

    def first_requesters(self, item_ids, guild_id):
        """{item_id: (名字, Discord 账号 id 或 None, 什么时候点的)}:这些歌在这个服务器第一次是谁点的。"""
        item_ids = list(item_ids)
        if not item_ids or not guild_id:
            return {}
        conn = sqlite3.connect(self.db_path, timeout=10)
        try:
            self.ensure_origin_table(conn)
            rows = conn.execute("SELECT item_id, requester, requester_id, asked_at FROM music_origin "
                                "WHERE guild_id=? AND requester IS NOT NULL AND item_id IN "
                                f"({','.join('?' * len(item_ids))})", (str(guild_id), *item_ids)).fetchall()
        finally:
            conn.close()
        return {row[0]: row[1:] for row in rows}

    def top_artists(self, guild_id, limit, visible):
        """这个服务器放得最多的歌手名(只数主要歌手,同一位的不同写法算一个,取最常用的写法)。
        visible:这个服务器看得到的曲库(library_scope.restrict 过的条件);看不到的歌不算。
        歌手按这个服务器改过的算(server_artists);并进别的歌的视频,播放记录的 item_id 已经是原来那首。
        play_history 和歌手表都在这个库里;还没建出来就是 []。"""
        if not guild_id or limit <= 0:
            return []
        conn = sqlite3.connect(self.db_path, timeout=10)
        try:
            rows = conn.execute(
                "SELECT COALESCE(g.grp, a.key), a.name, COUNT(*) FROM play_history h "
                f"JOIN {SERVER_ARTISTS} a ON a.item_id = h.item_id AND a.position = 0 "
                "LEFT JOIN artist_alias g ON g.key = a.key "
                f"WHERE h.guild_id = ? AND h.item_id IN (SELECT id FROM music WHERE id != 'info' AND {visible.sql(conn)}) "
                "GROUP BY 1, 2", [*server_artists(guild_id), str(guild_id)] + visible.filler).fetchall()
        except sqlite3.OperationalError:
            return []
        finally:
            conn.close()
        groups = {}
        for group, name, count in rows:
            entry = groups.setdefault(group, {'count': 0, 'names': {}})
            entry['count'] += count
            entry['names'][name] = entry['names'].get(name, 0) + count
        ranked = sorted(groups.values(), key=lambda e: -e['count'])[:limit]
        return [max(e['names'], key=lambda n: (e['names'][n], n)) for e in ranked]

    def has_origin(self, item_id, guild_id):
        conn = sqlite3.connect(self.db_path, timeout=10)
        try:
            self.ensure_origin_table(conn)
            row = conn.execute("SELECT 1 FROM music_origin WHERE item_id=? AND guild_id=?",
                               (str(item_id), str(guild_id))).fetchone()
        finally:
            conn.close()
        return row is not None

    def manage_special_tags(self):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        tag, like = RECENT_TAG + ',', f'%{RECENT_TAG},%'
        cursor.execute("UPDATE music SET tags=REPLACE(tags, ?, '') WHERE tags LIKE ? "
                       "AND create_at <= DATETIME('now', '-1 day') AND id != 'info'", (tag, like))
        cursor.execute("UPDATE music SET tags=tags||? WHERE tags NOT LIKE ? "
                       "AND create_at > DATETIME('now', '-1 day') AND id != 'info'", (tag, like))
        conn.commit()
        conn.close()

    def query_tags(self, condition: Condition):
        # TODO: Can we keep a index of tags?
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        results = cursor.execute("SELECT id, tags FROM music "
                                 "WHERE id != 'info' AND %s" % condition.sql(conn), condition.filler).fetchall()

        conn.close()

        lookup = {}
        if len(results) > 0:
            for result in results:
                id = result[0]
                tags = result[1].strip(",").split(",")
                lookup[id] = tags if tags[0] else []

        return lookup

    def query_random_music(self, count, condition: Condition = None):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        results = []

        if condition is None:
            condition = Condition().and_not_sub_condition(Condition().and_equal('id', 'info'))

        results = cursor.execute("SELECT id, type, title, metadata, tags, path, keywords FROM music "
                                 "WHERE id IN (SELECT id FROM music WHERE %s ORDER BY RANDOM() LIMIT ?) "
                                 "ORDER BY RANDOM()"
                                 % condition.sql(conn), condition.filler + [count]).fetchall()
        conn.close()

        return self._result_to_dict(results)

    def _result_to_dict(self, results):
        if len(results) > 0:
            music_dicts = []
            for result in results:
                music_dict = json.loads(result[3])
                music_dict['type'] = result[1]
                music_dict['title'] = result[2]
                music_dict['id'] = result[0]
                music_dict['tags'] = result[4].strip(",").split(",") if result[4] else []
                music_dict['path'] = result[5]
                music_dict['keywords'] = result[6]

                music_dicts.append(music_dict)

            return music_dicts
        else:
            return []

    def delete_music(self, condition: Condition):
        """删掉条目,连同它在各服务器的来历(谁第一次点的):以后再加进来算新的一首。"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        where = condition.sql(conn)
        if self._has_origin_table(conn):
            cursor.execute("DELETE FROM music_origin WHERE item_id IN (SELECT id FROM music WHERE %s)" % where,
                           condition.filler)
        cursor.execute("DELETE FROM music WHERE %s" % where, condition.filler)
        conn.commit()
        conn.close()

    def drop_table(self):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute("DROP TABLE music")
        # 只清空,不删表:表没了,重建时会按播放记录再补一遍
        if self._has_origin_table(conn):
            cursor.execute("DELETE FROM music_origin")
        conn.commit()
        conn.close()

    def update_metadata(self, item_id, values, skip=None):
        """只改已有这一行 metadata 里的这几个字段;行已经删了就不写(不会把删掉的记录写回来)。
        skip(metadata) 为真时不改。返回写了没有。"""
        conn = sqlite3.connect(self.db_path, timeout=10)
        try:
            with conn:
                # 读和写在同一个写事务里:别的线程整行存库不会夹在中间、再被这里读到的旧内容盖掉
                conn.execute("BEGIN IMMEDIATE")
                row = conn.execute("SELECT metadata FROM music WHERE id=?", (item_id,)).fetchone()
                if row is None:
                    return False
                try:
                    meta = json.loads(row[0] or '{}')
                except ValueError:
                    return False
                if skip is not None and skip(meta):
                    return False
                meta.update(values)
                conn.execute("UPDATE music SET metadata=? WHERE id=?", (json.dumps(meta), item_id))
        finally:
            conn.close()
        if self.on_change is not None:
            self.on_change()
        return True


class DatabaseMigration:
    def __init__(self, settings_db: SettingsDatabase, music_db: MusicDatabase):
        self.settings_db = settings_db
        self.music_db = music_db
        self.settings_table_migrate_func = {0: self.settings_table_migrate_from_0_to_1,
                                            1: self.settings_table_migrate_from_1_to_2,
                                            2: self.settings_table_migrate_from_2_to_3}
        self.music_table_migrate_func = {0: self.music_table_migrate_from_0_to_1,
                                         1: self.music_table_migrate_from_1_to_2,
                                         2: self.music_table_migrate_from_2_to_4,
                                         3: self.music_table_migrate_from_2_to_4
                                         }


    def migrate(self):
        self.settings_database_migrate()
        self.queue_requester_migrate()
        self.music_database_migrate()

    def queue_requester_migrate(self):
        """存的队列里加上点歌人的 Discord 账号 id(以前存的是 NULL)和是不是在面板里点的(以前存的算不是)。
        只加列、不升库版本:旧镜像照样能读写这张表,换回去再换回来也不用重新迁移。"""
        conn = sqlite3.connect(self.settings_db.db_path)
        columns = {row[1] for row in conn.execute("PRAGMA table_info(guild_queue)")}
        if columns and 'user_id' not in columns:
            conn.execute("ALTER TABLE guild_queue ADD COLUMN user_id TEXT")
        if columns and 'from_panel' not in columns:
            conn.execute("ALTER TABLE guild_queue ADD COLUMN from_panel INTEGER NOT NULL DEFAULT 0")
        conn.commit()
        conn.close()

    def settings_database_migrate(self):
        conn = sqlite3.connect(self.settings_db.db_path)
        cursor = conn.cursor()
        fresh = not self.has_table('botamusique', conn)
        if fresh:
            log.info(f"database: no settings table found. Creating settings table version {SETTING_DB_VERSION}.")
            self.create_settings_table_version_2(conn)
            current_version = 2
        else:
            current_version = 0
            ver = cursor.execute("SELECT value FROM botamusique WHERE section='bot' "
                                 "AND option='db_version'").fetchone()
            if ver:
                current_version = int(ver[0])

        if current_version == SETTING_DB_VERSION:
            conn.close()
            return

        if not fresh:
            log.info(f"database: migrating from settings table version {current_version} to {SETTING_DB_VERSION}...")
        while current_version < SETTING_DB_VERSION:
            log.debug(f"database: migrate step {current_version}/{SETTING_DB_VERSION - 1}")
            if current_version == 2 and not fresh:
                self.backup_settings(conn, '.bak-v2')
            current_version = self.settings_table_migrate_func[current_version](conn)
        if not fresh:
            log.info("database: migration done.")

        cursor.execute("UPDATE botamusique SET value=? "
                       "WHERE section='bot' AND option='db_version'", (SETTING_DB_VERSION,))
        conn.commit()
        conn.close()

    def backup_settings(self, conn, suffix):
        """结构变动前整库备份一份(<path><suffix>),出问题能换回旧镜像 + 旧库。内存库跳过。"""
        path = self.settings_db.db_path
        if not path or path == ':memory:' or path.startswith('file:'):
            return
        conn.commit()
        target = sqlite3.connect(path + suffix)
        try:
            conn.backup(target)
        finally:
            target.close()
        log.info(f"database: settings backed up to {path + suffix}")

    def music_database_migrate(self):
        conn = sqlite3.connect(self.music_db.db_path)
        cursor = conn.cursor()
        if self.has_table('music', conn):
            current_version = 0
            ver = cursor.execute("SELECT title FROM music WHERE id='info'").fetchone()
            if ver:
                current_version = int(ver[0])

            if current_version != MUSIC_DB_VERSION:
                log.info(f"database: migrating from music table version {current_version} to {MUSIC_DB_VERSION}...")
                while current_version < MUSIC_DB_VERSION:
                    log.debug(f"database: migrate step {current_version}/{MUSIC_DB_VERSION - 1}")
                    current_version = self.music_table_migrate_func[current_version](conn)
                log.info("database: migration done.")

                cursor.execute("UPDATE music SET title=? "
                               "WHERE id='info'", (MUSIC_DB_VERSION,))

        else:
            log.info(f"database: no music table found. Creating music table version {MUSIC_DB_VERSION}.")
            self.create_music_table_version_4(conn)

        self.origin_table_migrate(conn)
        # 只加表,不动 music 表:换回旧镜像照样能用
        ArtistTables.ensure(conn)
        SameSongTables.ensure(conn)
        SongFixTables.ensure(conn)
        conn.commit()
        from media import song_name
        song_name.load(self.music_db.db_path, conn)
        conn.close()

    def origin_table_migrate(self, conn):
        """建 music_origin;第一次建时按播放记录补上以前各服务器放过的歌(没记服务器的旧记录不算)。"""
        if not MusicDatabase.ensure_origin_table(conn) or not self.has_table('play_history', conn):
            return
        columns = {row[1] for row in conn.execute("PRAGMA table_info(play_history)")}
        if 'guild_id' not in columns:
            return
        conn.execute("INSERT OR IGNORE INTO music_origin (item_id, guild_id, added_at) "
                     "SELECT item_id, guild_id, MIN(played_at) FROM play_history "
                     "WHERE guild_id IS NOT NULL AND guild_id != '' GROUP BY item_id, guild_id")
        log.info("database: library origins filled in from the play history.")

    def has_table(self, table, conn):
        cursor = conn.cursor()
        tables = cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name=?;", (table,)).fetchall()
        if len(tables) == 0:
            return False
        return True

    def create_settings_table_version_2(self, conn):
        cursor = conn.cursor()
        cursor.execute("CREATE TABLE IF NOT EXISTS botamusique ("
                       "section TEXT, "
                       "option TEXT, "
                       "value TEXT, "
                       "UNIQUE(section, option))")
        cursor.execute("INSERT INTO botamusique (section, option, value) "
                       "VALUES (?, ?, ?)", ("bot", "db_version", 2))
        conn.commit()

        return 1

    def create_music_table_version_1(self, conn):
        cursor = conn.cursor()

        cursor.execute("CREATE TABLE music ("
                       "id TEXT PRIMARY KEY, "
                       "type TEXT, "
                       "title TEXT, "
                       "keywords TEXT, "
                       "metadata TEXT, "
                       "tags TEXT, "
                       "path TEXT, "
                       "create_at DATETIME DEFAULT CURRENT_TIMESTAMP"
                       ")")
        cursor.execute("INSERT INTO music (id, title) "
                       "VALUES ('info', ?)", (MUSIC_DB_VERSION,))

        conn.commit()

    def create_music_table_version_4(self, conn):
        self.create_music_table_version_1(conn)

    def settings_table_migrate_from_0_to_1(self, conn):
        cursor = conn.cursor()
        cursor.execute("DROP TABLE botamusique")
        conn.commit()
        self.create_settings_table_version_2(conn)
        return 2  # return new version number

    def settings_table_migrate_from_1_to_2(self, conn):
        cursor = conn.cursor()
        # move music database into a separated file
        if self.has_table('music', conn) and not os.path.exists(self.music_db.db_path):
            log.info("database: move music db into separated file.")
            cursor.execute(f"ATTACH DATABASE '{self.music_db.db_path}' AS music_db")
            cursor.execute("SELECT sql FROM sqlite_master "
                           "WHERE type='table' AND name='music'")
            sql_create_table = cursor.fetchone()[0]
            sql_create_table = sql_create_table.replace("music", "music_db.music")
            cursor.execute(sql_create_table)
            cursor.execute("INSERT INTO music_db.music SELECT * FROM music")
            conn.commit()
            cursor.execute("DETACH DATABASE music_db")

            cursor.execute("DROP TABLE music")

        cursor.execute("UPDATE botamusique SET value=2 "
                       "WHERE section='bot' AND option='db_version'")
        return 2  # return new version number

    def settings_table_migrate_from_2_to_3(self, conn):
        # 按服务器分开的数据(多服务器)。只建表;旧的不分服务器的设置由 bot.store.GuildStore.adopt_legacy()
        # 在知道服务器 ID 之后(连上 Discord)复制过去,旧行保留,换回旧镜像照样能用。
        cursor = conn.cursor()
        cursor.execute("CREATE TABLE IF NOT EXISTS guild_settings ("
                       "guild_id TEXT NOT NULL, "
                       "key TEXT NOT NULL, "
                       "value TEXT, "
                       "PRIMARY KEY (guild_id, key))")
        cursor.execute("CREATE TABLE IF NOT EXISTS guild_queue ("
                       "guild_id TEXT NOT NULL, "
                       "position INTEGER NOT NULL, "
                       "item_id TEXT NOT NULL, "
                       "user TEXT NOT NULL DEFAULT '', "
                       "grp TEXT, "
                       "PRIMARY KEY (guild_id, position))")
        cursor.execute("CREATE TABLE IF NOT EXISTS guild_queue_state ("
                       "guild_id TEXT PRIMARY KEY, "
                       "current_index INTEGER NOT NULL DEFAULT -1)")
        # scope '' = 全局,否则是服务器 ID;kind: user_ban / url_ban / url_whitelist
        cursor.execute("CREATE TABLE IF NOT EXISTS access_rule ("
                       "scope TEXT NOT NULL, "
                       "kind TEXT NOT NULL, "
                       "value TEXT NOT NULL, "
                       "note TEXT NOT NULL DEFAULT '', "
                       "created_by TEXT NOT NULL DEFAULT '', "
                       "created_at REAL NOT NULL DEFAULT 0, "
                       "PRIMARY KEY (scope, kind, value))")
        conn.commit()
        return 3  # return new version number

    def music_table_migrate_from_0_to_1(self, conn):
        cursor = conn.cursor()
        cursor.execute("ALTER TABLE music RENAME TO music_old")
        conn.commit()

        self.create_music_table_version_1(conn)

        cursor.execute("INSERT INTO music (id, type, title, metadata, tags)"
                       "SELECT id, type, title, metadata, tags FROM music_old")
        cursor.execute("DROP TABLE music_old")
        conn.commit()

        return 1  # return new version number

    def music_table_migrate_from_1_to_2(self, conn):
        items_to_update = self.music_db.query_music(Condition(), conn)
        for item in items_to_update:
            item['keywords'] = item['title']
            if 'artist' in item:
                item['keywords'] += ' ' + item['artist']

            tags = []
            for tag in item['tags']:
                if tag:
                    tags.append(tag)
            item['tags'] = tags

            self.music_db.insert_music(item)
        conn.commit()

        return 2  # return new version number

    def music_table_migrate_from_2_to_4(self, conn):
        items_to_update = self.music_db.query_music(Condition(), conn)
        for item in items_to_update:
            if 'duration' not in item:
                item['duration'] = 0
            if item['type'] == 'url' or item['type'] == "url_from_playlist":
                item['duration'] = item['duration'] * 60

            self.music_db.insert_music(item)
        conn.commit()

        return 4  # return new version number


class PlayHistoryDatabase:
    """Lightweight play log used by the web interface's statistics page.

    Separate from the music table: one row per playback start, appended by
    the player. The table is created on first use (no migration machinery
    needed - it never changes existing tables).
    """

    def __init__(self, db_path):
        self.db_path = db_path
        conn = sqlite3.connect(self.db_path)
        conn.execute(
            "CREATE TABLE IF NOT EXISTS play_history ("
            "id INTEGER PRIMARY KEY AUTOINCREMENT,"
            "item_id TEXT NOT NULL,"
            "title TEXT NOT NULL DEFAULT '',"
            "type TEXT NOT NULL DEFAULT '',"
            "user TEXT NOT NULL DEFAULT '',"
            "duration REAL NOT NULL DEFAULT 0,"
            "played_at REAL NOT NULL,"
            "skipped INTEGER NOT NULL DEFAULT 0)")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_play_history_played_at "
                     "ON play_history (played_at)")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_play_history_item "
                     "ON play_history (item_id)")
        # 在哪个服务器播的(多服务器)。之前的记录是 NULL
        columns = {r[1] for r in conn.execute("PRAGMA table_info(play_history)")}
        if 'guild_id' not in columns:
            conn.execute("ALTER TABLE play_history ADD COLUMN guild_id TEXT")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_play_history_guild "
                     "ON play_history (guild_id, played_at)")
        SameSongTables.ensure(conn)  # via_id:迁移时这张表可能还没建
        conn.commit()
        conn.close()

    def record(self, item_id, title, type, user, duration=0, played_at=None, guild_id=None):
        if played_at is None:
            played_at = time.time()
        conn = sqlite3.connect(self.db_path)
        conn.execute(
            "INSERT INTO play_history (item_id, title, type, user, duration, played_at, guild_id) "
            "VALUES (?, ?, ?, ?, ?, ?, ?)",
            (item_id, title or '', type or '', user or '', duration or 0, played_at, guild_id or None))
        conn.commit()
        conn.close()

    def mark_skipped(self, item_id, guild_id=None):
        """Flag the most recent play of item_id (in that guild, when given) as skipped.
        A play already counted on the original song (via_id, media/same_song.py) is found too."""
        guild_sql, params = ("AND guild_id = ? ", (item_id, item_id, guild_id)) if guild_id \
            else ("", (item_id, item_id))
        conn = sqlite3.connect(self.db_path)
        conn.execute(
            "UPDATE play_history SET skipped = 1 WHERE id = ("
            "SELECT id FROM play_history WHERE (item_id = ? OR via_id = ?) " + guild_sql +
            "ORDER BY played_at DESC LIMIT 1)", params)
        conn.commit()
        conn.close()

    def usage(self):
        """{item_id: (播放次数, 最后播放时间)},缓存管理用来判断冷热。"""
        conn = sqlite3.connect(self.db_path)
        rows = conn.execute("SELECT item_id, COUNT(*), MAX(played_at) FROM play_history "
                            "GROUP BY item_id").fetchall()
        conn.close()
        return {item_id: (count, last) for item_id, count, last in rows}

    def stats(self, top_n=10, guild_id=None, include_unscoped=False):
        """All aggregations for the stats page in one call.

        guild_id 只统计这个服务器;include_unscoped 把加 guild_id 列之前的旧记录(NULL)也算进来,
        只该给原来那个(单服务器时代的)服务器用。不给 guild_id 就是全部。
        """
        if guild_id:
            scope = "guild_id = ? OR guild_id IS NULL" if include_unscoped else "guild_id = ?"
            scope_params = (str(guild_id),)
        else:
            scope, scope_params = "1", ()
        conn = sqlite3.connect(self.db_path)
        cur = conn.cursor()

        def rows(sql, *params):
            # 下面的查询都从 h(按服务器筛过的 play_history)取
            return cur.execute(f"WITH h AS (SELECT * FROM play_history WHERE {scope}) " + sql,
                               scope_params + params).fetchall()

        total_plays, total_seconds, unique_tracks = rows(
            "SELECT COUNT(*), COALESCE(SUM(duration), 0), COUNT(DISTINCT item_id) "
            "FROM h")[0]

        by_type = [{'type': t, 'count': c} for t, c in rows(
            "SELECT type, COUNT(*) FROM h GROUP BY type "
            "ORDER BY COUNT(*) DESC")]

        top_tracks = [{'item_id': i, 'title': t, 'count': c} for i, t, c in rows(
            "SELECT item_id, MAX(title), COUNT(*) AS c FROM h "
            "GROUP BY item_id ORDER BY c DESC, MAX(played_at) DESC LIMIT ?", top_n)]

        top_users = [{'user': u, 'count': c} for u, c in rows(
            "SELECT user, COUNT(*) AS c FROM h WHERE user != '' "
            "GROUP BY user ORDER BY c DESC LIMIT ?", top_n)]

        # local-time hour-of-day histogram (0..23)
        hour_rows = dict(rows(
            "SELECT CAST(strftime('%H', played_at, 'unixepoch', 'localtime') AS INTEGER), "
            "COUNT(*) FROM h GROUP BY 1"))
        hours = [hour_rows.get(h, 0) for h in range(24)]

        weekday_rows = dict(rows(
            "SELECT CAST(strftime('%w', played_at, 'unixepoch', 'localtime') AS INTEGER), "
            "COUNT(*) FROM h GROUP BY 1"))
        weekdays = [weekday_rows.get(d, 0) for d in range(7)]  # 0 = Sunday

        most_skipped = [{'item_id': i, 'title': t, 'count': c} for i, t, c in rows(
            "SELECT item_id, MAX(title), COUNT(*) AS c FROM h "
            "WHERE skipped = 1 GROUP BY item_id ORDER BY c DESC LIMIT 5")]

        busiest = rows(
            "SELECT date(played_at, 'unixepoch', 'localtime') AS d, COUNT(*) AS c "
            "FROM h GROUP BY d ORDER BY c DESC LIMIT 1")
        busiest_day = ({'date': busiest[0][0], 'count': busiest[0][1]}
                       if busiest else None)

        last_30d = [{'date': d, 'count': c} for d, c in rows(
            "SELECT date(played_at, 'unixepoch', 'localtime') AS d, COUNT(*) "
            "FROM h "
            "WHERE played_at >= strftime('%s', 'now', '-30 days') "
            "GROUP BY d ORDER BY d")]

        conn.close()
        return {
            'total_plays': total_plays,
            'total_seconds': int(total_seconds),
            'unique_tracks': unique_tracks,
            'by_type': by_type,
            'top_tracks': top_tracks,
            'top_users': top_users,
            'hours': hours,
            'weekdays': weekdays,
            'most_skipped': most_skipped,
            'busiest_day': busiest_day,
            'last_30d': last_30d,
        }


class SameSongTables:
    """同一首歌去重(media/same_song.py)用的表,和 music 表在同一个库。

      music_same   这个服务器里,哪个视频(item_id)被认成了哪首已有的歌(same_as)。
                   state:merged = 并过去了;split = 有人说不是同一首,这里再也不并。
                   snapshot:拆回来时要用的东西(当时的 music 行、本服务器的来历)。
      play_history.via_id  这次播放其实放的是哪个视频(并过去的那首);平时是 NULL。
    """

    @staticmethod
    def ensure(conn):
        conn.execute("CREATE TABLE IF NOT EXISTS music_same ("
                     "guild_id TEXT NOT NULL, "
                     "item_id TEXT NOT NULL, "
                     "same_as TEXT NOT NULL, "
                     "state TEXT NOT NULL, "
                     "basis TEXT NOT NULL DEFAULT '', "
                     "url TEXT NOT NULL DEFAULT '', "
                     "snapshot TEXT, "
                     "requester TEXT, "
                     "requester_id TEXT, "
                     "asked_at REAL, "
                     "decided_at REAL NOT NULL, "
                     "decided_by TEXT NOT NULL DEFAULT '', "
                     "PRIMARY KEY (guild_id, item_id))")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_music_same_original ON music_same (guild_id, same_as)")
        # vid:并掉的是哪个视频(不管链接怎么写),再点它的别的写法时不用联网就能认出来。
        # 20e38e5 建的表没有这一列:补上,再按存着的链接 / 当时的 music 行算出来;'' = 算不出来
        if 'vid' not in {row[1] for row in conn.execute("PRAGMA table_info(music_same)")}:
            conn.execute("ALTER TABLE music_same ADD COLUMN vid TEXT")
        missing = conn.execute("SELECT guild_id, item_id, url, snapshot FROM music_same WHERE vid IS NULL").fetchall()
        if missing:
            from media import same_song
            conn.executemany("UPDATE music_same SET vid=? WHERE guild_id=? AND item_id=?",
                             [(same_song.stored_vid(url, snapshot) or '', guild_id, item_id)
                              for guild_id, item_id, url, snapshot in missing])
        conn.execute("CREATE INDEX IF NOT EXISTS idx_music_same_vid ON music_same (guild_id, vid)")
        has_history = conn.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='play_history'"
                                   ).fetchone() is not None
        if has_history:
            # 只加列,不升库版本:旧镜像按列名写这张表,换回去照样能用
            columns = {row[1] for row in conn.execute("PRAGMA table_info(play_history)")}
            if 'via_id' not in columns:
                conn.execute("ALTER TABLE play_history ADD COLUMN via_id TEXT")
