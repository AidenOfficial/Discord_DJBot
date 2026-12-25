# coding=utf-8
"""认识的 Discord 账号:点歌人带着账号 id,头像在显示时按 id 找。bot 和 Web 两边都用。

没开 members intent,没法随时问 Discord"这个 id 现在什么头像",所以见到一次记一次:
发命令、在语音频道里、用 Discord 登录网页、打开 Activity(remember)。存在 UserDatabase 的
discord_user 表里,重启后还在;内存里留一份,状态轮询时不查库。
"""

import logging
import threading
import time

import variables as var

log = logging.getLogger("bot")

CDN_BASE = 'https://cdn.discordapp.com'
# 资料没变时,最后见到的时间最多这么久写一次库
TOUCH_EVERY = 24 * 3600

# 不是某个人的名字:没登录的访客、自动播放、没有名字时的代称
NOBODY = {'Guest', 'AutoPlay', 'Discord'}


class Requester(str):
    """点歌人的名字,带着他的 Discord 账号 id(不知道是谁就是 None),和这次是不是在面板里点的
    (from_panel:Activity、网页、Windows 小程序;这样点的歌不在频道里发文字,见 bot.notices.tell_channel)。

    它们跟着名字走:命令、导入线程、收藏、曲库……所有只传 user 的地方不用改就不会丢。
    和普通字符串一样比较、存库、转 JSON。"""

    def __new__(cls, name, discord_id=None, from_panel=False):
        self = super().__new__(cls, name or '')
        self.discord_id = _clean_id(discord_id)
        self.from_panel = bool(from_panel)
        return self


def _clean_id(user_id):
    user_id = str(user_id or '')
    return user_id if user_id.isdigit() else None


def avatar_url(user):
    """user:{'id', 'avatar'(hash,没设头像是空)}。没设头像的给 Discord 的默认头像。"""
    if not user or not user.get('id'):
        return None
    if user.get('avatar'):
        return f"{CDN_BASE}/avatars/{user['id']}/{user['avatar']}.png?size=128"
    try:
        index = (int(user['id']) >> 22) % 6
    except (TypeError, ValueError):
        index = 0
    return f"{CDN_BASE}/embed/avatars/{index}.png"


class _Known:
    """一个库里的全部账号。"""

    def __init__(self, db):
        self.db = db
        self.avatars = {}    # id -> 头像 hash('' = 没设头像)
        self.seen_at = {}    # id -> 库里记着的最后见到的时间
        self.names = set()   # (id, 用过的显示名)
        self.gateway = {}    # id -> 上次从 discord.py 的缓存里看到的头像
        for row in db.discord_users():
            self.avatars[row['user_id']] = row['avatar']
            self.seen_at[row['user_id']] = row['seen_at']
        self.names.update(db.discord_user_names())


_lock = threading.Lock()         # 护着 _known,只做内存操作(第一次读表除外)
_write_lock = threading.Lock()   # 一次只记一个人,内存和库的先后一致;读头像的不用等写库
_known = None


def _loaded(db):
    """调用方持有 _lock。"""
    global _known
    if _known is None or _known.db is not db:
        _known = _Known(db)
    return _known


def remember(user_id, name, avatar, from_gateway=False):
    """见到了这个账号。avatar 是头像 hash,'' = 没设头像,None = 这次不知道。

    from_gateway:资料来自 discord.py 的缓存(斜杠命令、语音状态)。人一直在语音里时它不更新,
    换了头像还是旧的,所以只有和上次从那里看到的不一样才算新消息,不能盖掉刚登录拿到的。"""
    db, user_id = var.user_db, _clean_id(user_id)
    if db is None or user_id is None or avatar is None:
        return
    try:
        with _write_lock:
            now = time.time()
            with _lock:
                known = _loaded(db)
                current = known.avatars.get(user_id)
                if from_gateway:
                    stale = known.gateway.get(user_id) == avatar
                    known.gateway[user_id] = avatar
                    if stale and current is not None:
                        avatar = current
                if current == avatar and (not name or (user_id, name) in known.names) \
                        and now - known.seen_at[user_id] < TOUCH_EVERY:
                    return
            db.save_discord_user(user_id, name, avatar, now)
            with _lock:
                known.avatars[user_id] = avatar
                known.seen_at[user_id] = now
                if name:
                    known.names.add((user_id, str(name)))
    except Exception:
        log.debug("discord: could not remember user %s", user_id, exc_info=True)


def remember_voice(users):
    """语音频道里的人(GuildLink 的 User 快照)。"""
    for user in users:
        remember(user.user_id, user.name, user.avatar, from_gateway=True)


def avatar_of(user_id, seen=None):
    """这个账号现在的头像地址;不认识 → None。seen:调用方手上看到的头像 hash,还没记下来时用它。"""
    user_id = _clean_id(user_id)
    if user_id is None:
        return None
    avatar = None
    if var.user_db is not None:
        try:
            with _lock:
                avatar = _loaded(var.user_db).avatars.get(user_id)
        except Exception:
            log.debug("discord: could not load the known users", exc_info=True)
    if avatar is None:
        avatar = seen
    return None if avatar is None else avatar_url({'id': user_id, 'avatar': avatar})
