"""曲库范围:每个服务器自己选看整个曲库,还是只看本服务器加过的。

  all    整个曲库(默认,和以前一样):所有服务器加过的、本地音乐文件夹里的都在
  guild  只有本服务器加过的:在这里进过队列、放过、从这里的缓存存进曲库的

设置存在服务器设置 library.scope。条目和服务器的关系记在 music 库的 music_origin 表
(database.MusicDatabase.add_origin);第一次启动时按播放记录补上以前各服务器放过的。

只管"浏览 / 搜曲库"(Web 曲库页、/search、按标签加、文件命令、自动补全、autoplay 随机挑歌),
个人歌单和已经在队列里的歌不受影响。
"""

import logging

import variables as var
from bot.discord_users import NOBODY, Requester
from util import for_log

log = logging.getLogger("bot")

SCOPE_KEY = 'library.scope'
SCOPES = ('all', 'guild')
DEFAULT_SCOPE = 'all'


def _store(store=None):
    return store if store is not None else getattr(var, 'store', None)


def scope_of(guild_id, store=None):
    store = _store(store)
    if not guild_id or store is None:
        return DEFAULT_SCOPE
    try:
        value = store.get(str(guild_id), SCOPE_KEY, DEFAULT_SCOPE)
    except Exception:
        log.debug("library: could not read the scope of %s", for_log(guild_id), exc_info=True)
        return DEFAULT_SCOPE
    return value if value in SCOPES else DEFAULT_SCOPE


def set_scope(guild_id, scope, store=None):
    if scope not in SCOPES:
        raise ValueError(scope)
    store = _store(store)
    if store is not None and guild_id:
        store.set(str(guild_id), SCOPE_KEY, scope)


def scoped_guild(guild_id, store=None):
    """查曲库时要限定的服务器:只看本服务器的话返回 guild_id,否则 None(不限定)。"""
    return str(guild_id) if guild_id and scope_of(guild_id, store) == 'guild' else None


def restrict(condition, guild_id, store=None):
    """按这个服务器的曲库范围收窄查询条件(原地修改并返回)。
    在这里并进了别的歌的视频(media/same_song.py)不管哪种范围都不列。"""
    gid = scoped_guild(guild_id, store)
    if gid:
        condition.and_from_guild(gid)
    hide_merged(condition, guild_id)
    return condition


def hide_merged(condition, guild_id):
    """去掉在这个服务器并进了别的歌的视频(没有的话不加条件)。"""
    from media import same_song
    if guild_id and same_song.has_merged(guild_id):
        condition.and_not_merged(guild_id)
    return condition


def in_scope(item_id, guild_id, store=None):
    """这首在不在这个服务器能看到的曲库里。"""
    from media import same_song
    if guild_id and same_song.merged_into(guild_id, item_id):
        return False
    gid = scoped_guild(guild_id, store)
    if not gid:
        return True
    db = getattr(var, 'music_db', None)
    return db is not None and db.has_origin(item_id, gid)


def is_autoplay(user):
    """自动播放(Autopilot)挑的,不是谁点的(也可能真有人叫这个名字,他带着账号 id)。"""
    return user == 'AutoPlay' and not getattr(user, 'discord_id', None)


def find_first_askers(wrappers, guild_id):
    """给自动播放挑的那几条写上 first_asked:这个服务器第一次是谁点的(只用来显示)。
    一批查一次库,在进队列时查好:状态接口每秒都有人问,不能到那时再查。
    返回有没有变。从不抛异常(校验线程、播放循环里调用)。"""
    db = getattr(var, 'music_db', None)
    picked = [w for w in wrappers if is_autoplay(getattr(w, 'user', None))]
    if db is None or not picked or not guild_id:
        return False
    try:
        firsts = db.first_requesters({w.id for w in picked}, guild_id)
    except Exception:
        log.debug("library: could not read who asked first in %s", for_log(guild_id), exc_info=True)
        return False
    changed = False
    for wrapper in picked:
        name, discord_id, asked_at = firsts.get(wrapper.id) or (None, None, None)
        first = (Requester(name, discord_id), asked_at) if name else None
        changed = changed or first != wrapper.first_asked
        wrapper.first_asked = first
    return changed


def note(item_id, guild_id, requester=None, asked_at=None):
    """记下这首是这个服务器加的、谁在什么时候点的(曲库里显示最早的那一位)。
    从不抛异常(校验线程、播放循环里调用)。"""
    db = getattr(var, 'music_db', None)
    if db is None or not item_id or not guild_id:
        return
    from media import same_song
    if same_song.merged_into(guild_id, item_id):
        return  # 在这里算作另一首歌了:播完 / 再校验时别又把它加回这里的曲库
    discord_id = getattr(requester, 'discord_id', None)
    if requester in NOBODY and not discord_id:
        requester = None  # 认不出是谁:空着,不然以后点它的人永远记不上
    try:
        db.add_origin(item_id, guild_id, asked_at, requester, discord_id)
    except Exception:
        log.debug("library: could not note %s for %s", for_log(item_id), for_log(guild_id), exc_info=True)
