# coding=utf-8
"""歌放不了时告诉点歌的人:留一条给网页和 Activity(/api/status 的 notices,前端弹提示);用斜杠命令点的
还发到这个服务器的频道,那个人看不到面板。bot 只有这一种文字会发到频道里。
每个会话(服务器)各记各的,互相看不到。

会话不需要准备任何东西,能 send_channel_msg 就行;记录挂在会话对象的 _notices 上。"""

import itertools
import logging
import threading
import time
from collections import deque

import util
from bot.discord_format import chat_text
from bot.library_scope import is_autoplay
from constants import tr_cli as tr
from media import song_name

log = logging.getLogger("bot")

# 网页 3 秒轮询一次;留长一点,切到别的标签页、刚从 Discord 打开 Activity 的人也能看到
KEEP_SECONDS = 120
KEEP_COUNT = 10

# 从当前时间起编号:bot 重启后也不会和网页已经看过的编号重复
_ids = itertools.count(int(time.time() * 1000))
_lock = threading.Lock()


def _same_song(session, wrapper):
    """这一条和队列里同一首的其他几条。"""
    others = [w for w in list(getattr(session, 'playlist', None) or ())
              if w is not wrapper and getattr(w, 'id', None) == getattr(wrapper, 'id', '')]
    return [wrapper] + others


def _slash_requester(entries):
    """用斜杠命令点了这首的人;都是在面板里点的、Autopilot 挑的就是 None。"""
    for entry in entries:
        user = getattr(entry, 'user', None)
        if user and not is_autoplay(user) and not getattr(user, 'from_panel', False):
            return user
    return None


def report(session, wrapper, error):
    """wrapper 这次点歌放不了了。校验线程、下载线程和播放循环可能先后发现同一件事,只说一次;
    放不了的歌会把同一首的每一条都移出队列,所以也替那几条一起说了。"""
    with _lock:
        if session is None or wrapper.__dict__.get('_failure_told'):
            return
        entries = _same_song(session, wrapper)
        for entry in entries:
            entry._failure_told = True
    title = _title(wrapper, getattr(session, 'guild_id', None))
    log.warning("bot: cannot play %s: %s %s", util.for_log(title), error.reason, util.for_log(error.msg or ''))
    notice = {'id': next(_ids), 'title': title, 'reason': error.reason, 'params': error.params}
    board = session.__dict__.setdefault('_notices', deque(maxlen=KEEP_COUNT))
    board.append((time.time(), notice))
    user = _slash_requester(entries)
    if user:
        session.send_channel_msg(error.msg or _message(title, user, error))


def recent(session):
    """这个会话最近的提示,旧的在前。"""
    since = time.time() - KEEP_SECONDS
    return [notice for at, notice in list(getattr(session, '_notices', ())) if at >= since]


def _message(title, user, error):
    reason = tr('fail_' + error.reason, **error.params)
    return tr('cannot_play_requested', item=chat_text(title), user=chat_text(user), reason=reason)


def _title(wrapper, guild_id=None):
    """这个服务器显示的歌名(原文,网页自己转义);条目已经不在缓存里了就用最后见到的那个。"""
    try:
        return song_name.shown(wrapper, guild_id).label or wrapper.format_title()
    except Exception:
        return wrapper.id
