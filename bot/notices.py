# coding=utf-8
"""跟某一首歌有关的话要不要发到 Discord 频道(tell_channel),和歌放不了时告诉点歌的人(report):
发到这个服务器的频道,同时留一条给网页和 Activity(/api/status 的 notices,前端弹提示)。
在面板里点的歌只留提示,不发频道。每个会话(服务器)各记各的,互相看不到。

会话不需要准备任何东西,能 send_channel_msg 就行;记录挂在会话对象的 _notices 上。"""

import itertools
import logging
import threading
import time
from collections import deque

import util
from bot.discord_format import chat_text
from bot.discord_users import Requester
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


def _from_panel(wrapper):
    user = getattr(wrapper, 'user', None)
    return isinstance(user, Requester) and user.from_panel


def tell_channel(session, wrapper, msg):
    """关于队列里这一条的话,发到频道。在面板里点的不发:点的人在面板上看得到,频道里会刷屏。"""
    if not _from_panel(wrapper):
        session.send_channel_msg(msg)


def _asked_in_chat(session, wrapper):
    """放不了的歌会把同一首的每一条都移出队列:面板点的这条后面要是还有人用命令点过,得告诉那个人。"""
    if _from_panel(wrapper):
        for other in list(getattr(session, 'playlist', None) or ()):
            if other.id == wrapper.id and not _from_panel(other) and not is_autoplay(other.user):
                return other
    return wrapper


def report(session, wrapper, error):
    """wrapper 这次点歌放不了了。校验线程、下载线程和播放循环可能先后发现同一件事,只说一次。"""
    with _lock:
        if session is None or wrapper.__dict__.get('_failure_told'):
            return
        wrapper._failure_told = True
    title = _title(wrapper, getattr(session, 'guild_id', None))
    log.warning("bot: cannot play %s: %s %s", util.for_log(title), error.reason, util.for_log(error.msg or ''))
    notice = {'id': next(_ids), 'title': title, 'reason': error.reason, 'params': error.params}
    board = session.__dict__.setdefault('_notices', deque(maxlen=KEEP_COUNT))
    board.append((time.time(), notice))
    asked = _asked_in_chat(session, wrapper)
    tell_channel(session, asked, error.msg or _message(title, getattr(asked, 'user', ''), error))


def recent(session):
    """这个会话最近的提示,旧的在前。"""
    since = time.time() - KEEP_SECONDS
    return [notice for at, notice in list(getattr(session, '_notices', ())) if at >= since]


def _message(title, user, error):
    reason = tr('fail_' + error.reason, **error.params)
    if user and not is_autoplay(user):
        return tr('cannot_play_requested', item=chat_text(title), user=chat_text(user), reason=reason)
    return tr('cannot_play', item=chat_text(title), reason=reason)


def _title(wrapper, guild_id=None):
    """这个服务器显示的歌名(原文,网页自己转义);条目已经不在缓存里了就用最后见到的那个。"""
    try:
        return song_name.shown(wrapper, guild_id).label or wrapper.format_title()
    except Exception:
        return wrapper.id
