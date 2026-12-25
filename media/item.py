import contextlib
import contextvars
import logging

from bot.discord_format import chat_text
from bot.library_scope import is_autoplay
from constants import tr_cli as tr

item_builders = {}
item_loaders = {}
item_id_generators = {}


def example_builder(**kwargs):
    return BaseItem()


def example_loader(_dict):
    return BaseItem(from_dict=_dict)


def example_id_generator(**kwargs):
    return ""


item_builders['base'] = example_builder
item_loaders['base'] = example_loader
item_id_generators['base'] = example_id_generator


def dicts_to_items(music_dicts):
    items = []
    for music_dict in music_dicts:
        type = music_dict['type']
        items.append(item_loaders[type](music_dict))
    return items


def dict_to_item(music_dict):
    type = music_dict['type']
    return item_loaders[type](music_dict)


def asked_by(user, autoplay=False):
    """聊天里歌名后面"谁点的"那几个字(已转义)。autoplay:这首是自动播放自己挑的,
    user 是第一次点它的人,没有记录就还是 'AutoPlay'(CachedItemWrapper.shown_user)。"""
    if not autoplay:
        return tr('by_user', user=chat_text(user))
    if is_autoplay(user):
        return tr('by_autopilot')
    return tr('by_autopilot_first', user=chat_text(user))


class SongError(Exception):
    """这首歌放不了。reason 是 media.failure.REASONS 里的代码(params 填进那句话里),
    由 bot.notices 告诉点歌的人;给了 msg 就在 Discord 频道原样用 msg。"""
    keep_files = False  # 只移出队列,不删音频和曲库记录(media.cache.discard_everywhere)

    def __init__(self, msg=None, reason='error', **params):
        super().__init__(msg or reason)
        self.msg = msg
        self.reason = reason
        self.params = params


class ValidationFailedError(SongError):
    pass


class BlockedHereError(ValidationFailedError):
    """只在当前这个服务器不能放(本服务器封禁了这个链接):只从这个服务器的队列拿掉,
    不删缓存 / 文件 / 曲库记录,别的服务器照常。"""


#: 校验线程 / 下载线程正在为哪个服务器校验(guild id,'' = 不知道)。条目对象是各服务器共用的,
#: 本服务器的封禁和限额只能这样传进 validate()。
_validating_for = contextvars.ContextVar('validating_for', default='')


@contextlib.contextmanager
def validating_for(guild_id):
    token = _validating_for.set(str(guild_id or ''))
    try:
        yield
    finally:
        _validating_for.reset(token)


def validation_guild():
    return _validating_for.get()


class PreparationFailedError(SongError):
    pass


class DownloadStopped(Exception):
    """下载被叫停了,不是失败:这首在下载时被认成了曲库里另一个视频的同一首(media/same_song.py),
    队列里已经换成了那首。不告诉谁,不标 failed。"""


class BaseItem:
    def __init__(self, from_dict=None):
        self.log = logging.getLogger("bot")
        self.failure = None  # ready == 'failed' 时的 SongError:播放循环把它移出队列时说明原因
        self.type = "base"
        self.title = ""
        self.path = ""
        self.tags = []
        self.keywords = ""
        self.duration = 0
        self.version = 0  # if version increase, wrapper will re-save this item

        if from_dict is None:
            self.id = ""
            self.ready = "pending"  # pending - is_valid() -> validated - prepare() -> yes, failed
        else:
            self.id = from_dict['id']
            self.ready = from_dict['ready']
            self.tags = from_dict['tags']
            self.title = from_dict['title']
            self.path = from_dict['path']
            self.keywords = from_dict['keywords']
            self.duration = from_dict['duration']

    def is_ready(self):
        return True if self.ready == "yes" else False

    def is_failed(self):
        return True if self.ready == "failed" else False

    def validate(self):
        raise ValidationFailedError(None)

    def uri(self):
        raise

    def prepare(self):
        return True

    def add_tags(self, tags):
        for tag in tags:
            if tag and tag not in self.tags:
                self.tags.append(tag)
                self.version += 1

    def remove_tags(self, tags):
        for tag in tags:
            if tag in self.tags:
                self.tags.remove(tag)
                self.version += 1

    def clear_tags(self):
        if len(self.tags) > 0:
            self.tags = []
            self.version += 1

    def format_song_string(self, user, guild_id=None, autoplay=False):
        """One chat line about this song for server guild_id (its shown name, media/song_name.py).
        user and autoplay: who it came from, see asked_by()."""
        return self.id

    def format_current_playing(self, user, guild_id=None, autoplay=False):
        return self.id

    def format_title(self):
        return self.title

    def format_debug_string(self):
        return self.id

    def display_type(self):
        return ""

    def to_dict(self):
        return {"type": self.type,
                "id": self.id,
                "ready": self.ready,
                "title": self.title,
                "path": self.path,
                "tags": self.tags,
                "keywords": self.keywords,
                "duration": self.duration}
