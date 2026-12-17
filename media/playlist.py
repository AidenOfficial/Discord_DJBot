import collections
import threading
import logging
import random
import time
import uuid

import variables as var
from media.cache import (CachedItemWrapper, ItemNotCachedError, discard_everywhere,
                         get_cached_wrapper_from_dict, get_cached_wrapper_by_id)
from database import Condition
from media.item import BlockedHereError, SongError, ValidationFailedError, validating_for
from bot import library_scope, notices
from bot.discord_users import Requester
from bot.limits import limits_for


#: 每个会话记多少首放过的歌
HISTORY_MAX = 50


class QueueFullError(Exception):
    """队列满了(限额见 bot.limits):命令分发处统一回复 queue_full。"""

    def __init__(self, limit):
        super().__init__(f"queue is full ({limit})")
        self.limit = limit


def get_playlist(mode, _list=None, _index=None):
    """按模式建队列对象。从旧队列 _list 换模式时,新对象接着属于旧队列的会话。"""
    left = set(getattr(_list, '_left_ids', ())) | {w.id for w in _list or ()}
    playlist = _new_playlist(mode, _list, _index)
    playlist.session = getattr(_list, 'session', None)
    playlist._left_ids |= left
    playlist._played.extend(getattr(_list, '_played', ()))
    # 版本号接着旧队列往上走:从头数的话会和旧队列的某个版本撞上,网页以为没变
    playlist.version += getattr(_list, 'version', 0)
    return playlist


def _new_playlist(mode, _list=None, _index=None):
    index = -1
    if _list and _index is None:
        index = _list.current_index

    if _list is None:
        if mode == "one-shot":
            return OneshotPlaylist()
        elif mode == "repeat":
            return RepeatPlaylist()
        elif mode == "single":
            return SingleLoopPlaylist()
        elif mode == "random":
            return RandomPlaylist()
        elif mode == "autoplay":
            return AutoPlaylist()
    else:
        if mode == "one-shot":
            return OneshotPlaylist().from_list(_list, index)
        elif mode == "repeat":
            return RepeatPlaylist().from_list(_list, index)
        elif mode == "single":
            return SingleLoopPlaylist().from_list(_list, index)
        elif mode == "random":
            return RandomPlaylist().from_list(_list, index)
        elif mode == "autoplay":
            return AutoPlaylist().from_list(_list, index)
    raise


class BasePlaylist(list):
    def __init__(self):
        super().__init__()
        self.current_index = -1
        self.version = 0  # increase by one after each change
        # 每个队列对象一个:重启、会话休眠后重建的队列版本号从头数,靠它和以前的分开
        self.uid = uuid.uuid4().hex[:8]
        self.mode = "base"  # "repeat", "random"
        self.pending_items = []
        self.log = logging.getLogger("bot")
        self.validating_thread_lock = threading.Lock()
        self.playlist_lock = threading.RLock()
        # 删掉当前曲后指针已经落在"原来的下一首"上,下一次 next() 不再前进
        self._stay_once = False
        # 这个队列属于哪个会话(DJBot);校验失败时通过它发消息、移出队列。没有就退回 var.bot
        self.session = None
        # 离开队列时没释放缓存的条目(换播放模式、自动播放换一批),clear() 时一起释放
        self._left_ids = set()
        # 放完就离开队列的模式:放过(或跳过)的歌,最近的在最后,"上一首"从这里取。只在内存里
        self._played = collections.deque(maxlen=HISTORY_MAX)

    def is_empty(self):
        return True if len(self) == 0 else False

    def from_list(self, _list, current_index):
        self.version += 1
        self._stay_once = False
        self._left_ids.update(w.id for w in self)
        super().clear()
        self._extend(_list)  # 换播放模式 / 读存的队列:原样搬过来,不受队列长度限额
        self.current_index = current_index

        return self

    def touch(self):
        """队列里某首的资料变了(校验、下载完成)。从别的线程来,要拿锁:和别的改动撞上会把版本号退回去。"""
        with self.playlist_lock:
            self.version += 1

    def check_room(self, adding):
        """加歌前看队列长度限额(bot.limits);放不下就抛 QueueFullError,一首都不加。"""
        limit = limits_for(getattr(self.session, 'guild_id', '')).max_queue
        if limit and len(self) + adding > limit:
            raise QueueFullError(limit)

    def append(self, item: CachedItemWrapper):
        with self.playlist_lock:
            self.check_room(1)
            self.version += 1
            super().append(item)
            self.pending_items.append(item)

        self.async_validate()

        return item

    def insert(self, index, item):
        with self.playlist_lock:
            self.check_room(1)
            self.version += 1
            if index == -1:
                index = self.current_index

            super().insert(index, item)

            if index <= self.current_index:
                self.current_index += 1

            self.pending_items.append(item)

        self.async_validate()

        return item

    def extend(self, items):
        items = list(items)
        with self.playlist_lock:
            self.check_room(len(items))
            return self._extend(items)

    def _extend(self, items):
        with self.playlist_lock:
            self.version += 1
            super().extend(items)
            self.pending_items.extend(items)

        self.async_validate()
        return items

    def next(self):
        with self.playlist_lock:
            if len(self) == 0:
                self._stay_once = False
                return False
            if self._take_stay():
                return self[self.current_index]

            if self.current_index < len(self) - 1:
                self.current_index += 1
                return self[self.current_index]
            else:
                return False

    def _take_stay(self):
        """消费 _stay_once:指针在队列范围内时这次 next() 原地不动。"""
        stay, self._stay_once = self._stay_once, False
        return stay and 0 <= self.current_index < len(self)

    def point_to(self, index):
        with self.playlist_lock:
            if -1 <= index < len(self):
                self._stay_once = False
                self.current_index = index

    def skip_current(self):
        # A user skip. Most modes don't care (next() already advances);
        # single-loop overrides this to break out of the loop for one step.
        with self.playlist_lock:
            # 刚删掉当前曲、还没来得及往下走:指针已经在下一首上,要跳过的就是它
            self._stay_once = False

    def step_back(self):
        """指针退回上一首。没有更早的就留在当前这首,由调用方从头放(PlayerMixin.previous)。"""
        with self.playlist_lock:
            if len(self) == 0:
                return
            self._stay_once = False
            self.version += 1
            self._step_back()

    def _step_back(self):
        self.current_index = max(self.current_index - 1, 0)

    def history(self):
        """step_back() 会从队列外面放回来的歌,最近的在最后。只有放完就离开队列的模式有。"""
        return []

    def find(self, id):
        with self.playlist_lock:
            for index, wrapper in enumerate(self):
                if wrapper.item.id == id:
                    return index
        return None

    def __delitem__(self, key):
        return self.remove(key)

    def remove(self, index):
        with self.playlist_lock:
            self.version += 1
            if index > len(self) - 1:
                return False

            removed = self[index]
            super().__delitem__(index)

            if self.current_index > index:
                self.current_index -= 1

        # reference counter
        counter = 0
        for wrapper in self:
            if wrapper.id == removed.id:
                counter += 1

        if counter == 0:
            var.cache.free(removed.id)
        return removed

    def remove_by_id(self, id, rewind=False):
        """删掉队列里所有 id 相同的条目。

        删到当前曲时指针会落在"原来的下一首"上。rewind=True 表示调用方随后会
        next()(主循环播放失败、正在播的歌被删),让那次 next() 原地不动,
        正好落到原来的下一首,而不是跳过它。"""
        with self.playlist_lock:
            # 走到这里的都是放不了的(失败、封禁、从曲库删掉):也不能再从"上一首"回来
            if any(wrapper.id == id for wrapper in self._played):
                kept = [wrapper for wrapper in self._played if wrapper.id != id]
                self._played.clear()
                self._played.extend(kept)
                self.version += 1

            to_be_removed = [index for index, wrapper in enumerate(self) if wrapper.id == id]
            if not to_be_removed:
                return
            self.version += 1
            removed_current = self.current_index in to_be_removed

            # 倒序删:先删后面的,前面的下标不会因此移位
            for index in reversed(to_be_removed):
                self.remove(index)

            if removed_current and rewind:
                self.rewind_after_removing_current()

    def remove_current(self, rewind):
        """删掉当前这一条(只删这一个位置,不管有没有重复)。rewind 含义同 remove_by_id。"""
        with self.playlist_lock:
            if not 0 <= self.current_index < len(self):
                return None
            removed = self.remove(self.current_index)
            if rewind:
                self.rewind_after_removing_current()
            return removed

    def rewind_after_removing_current(self):
        # 删掉当前曲后指针已经指向原来的下一首(或越过队尾),让接下来那次
        # next() 原地不动。不直接退指针:one-shot 下 -1 会被 current_item()
        # 改回 0,next() 随后就把原来的下一首删了。
        self._stay_once = True

    def current_item(self):
        with self.playlist_lock:
            # 指针为 -1(还没开始 / 刚打乱)或越过队尾(删掉了最后一首)时没有当前曲。
            # 以前会返回 self[-1](队尾那首)或抛 IndexError。
            if not 0 <= self.current_index < len(self):
                return False

            return self[self.current_index]

    def next_index(self):
        with self.playlist_lock:
            if self.current_index < len(self) - 1:
                return self.current_index + 1

        return False

    def next_item(self):
        with self.playlist_lock:
            if self.current_index < len(self) - 1:
                return self[self.current_index + 1]

        return False

    def upcoming_items(self, count):
        # Peek at up to `count` items that would play after the current one,
        # in play order, without changing any playlist state. Used by the
        # player's prefetcher.
        with self.playlist_lock:
            if count <= 0:
                return []
            start = max(self.current_index + 1, 0)
            return list(self[start:start + count])

    def randomize(self):
        with self.playlist_lock:
            # current_index will lose track after shuffling, thus we take current music out before shuffling
            # current = self.current_item()
            # del self[self.current_index]

            random.shuffle(self)

            # self.insert(0, current)
            self.current_index = -1
            self._stay_once = False
            self.version += 1

    def clear(self):
        with self.playlist_lock:
            self.version += 1
            self.current_index = -1
            self._stay_once = False
            ids = self._left_ids | {w.id for w in self}
            self._left_ids = set()
            self._played.clear()
            super().clear()

        # 只释放这个队列的条目,而且别的会话的队列还排着的不动(缓存是共用的)
        for id in ids:
            var.cache.free(id)

    def save(self):
        with self.playlist_lock:
            assert self.current_index is not None
            entries = []
            for music in self:
                record = {'id': music.id, 'user': music.user}
                if music.user_id:
                    record['user_id'] = music.user_id
                if getattr(music, 'group', None):
                    record['group'] = music.group
                entries.append(record)
            store, guild_id = self._store()
            store.save_queue(guild_id, self.current_index, entries)

    def load(self):
        store, guild_id = self._store()
        current_index, items = store.load_queue(guild_id)
        if current_index == -1:
            return

        if items:
            music_wrappers = []
            groups = {}  # 同一组的条目共用一个 dict,和入队时一样
            saved_index = current_index
            for position, item in enumerate(items):
                music_wrapper = get_cached_wrapper_by_id(item['id'], Requester(item['user'], item.get('user_id')))
                if not music_wrapper:
                    if position < saved_index:
                        current_index -= 1  # 前面有歌已经不在曲库里了:指针还要指着原来那首
                else:
                    group = item.get('group')
                    if isinstance(group, dict) and group.get('key'):
                        music_wrapper.group = groups.setdefault(group['key'], group)
                    music_wrappers.append(music_wrapper)
            self._restore(music_wrappers, current_index)

    def _restore(self, wrappers, current_index):
        self.from_list(wrappers, current_index)

    def async_validate(self):
        if not self.validating_thread_lock.locked():
            time.sleep(0.1)  # Just avoid validation finishes too fast and delete songs while something is reading it.
            th = threading.Thread(target=self._check_valid, name="Validating")
            th.daemon = True
            th.start()

    def _check_valid(self):
        self.log.debug("playlist: start validating...")
        self.validating_thread_lock.acquire()
        try:
            self._validate_pending()
        finally:
            # 以前异常会让锁永远不释放,之后加的歌再也不会被校验
            self.validating_thread_lock.release()

    def _validate_pending(self):
        while len(self.pending_items) > 0:
            item = self.pending_items.pop()
            try:
                item.item()
            except ItemNotCachedError:
                # In some very subtle case, items are removed and freed from
                # the playlist and the cache, before validation even starts,
                # causes, freed items remain in pending_items.
                # Simply ignore these items here.
                continue

            self.log.debug("playlist: validating %s" % item.format_debug_string())
            ver = item.version

            try:
                with validating_for(getattr(self.session, 'guild_id', '')):
                    item.validate()
            except ItemNotCachedError:
                continue  # 校验期间被删掉了(清空队列等),不算失败
            except BlockedHereError as e:
                # 只是本服务器不能放:从这个队列拿掉,缓存和别的服务器的队列不动
                notices.report(self._owner(), item, e)
                self._drop(item.id)
                continue
            except ValidationFailedError as e:
                self.log.debug("playlist: validating failed.")
                notices.report(self._owner(), item, e)
                self._drop(item.id)
                discard_everywhere(item.id, done=self, error=e)
                continue
            except Exception:
                # 任何意外错误只影响这一首,校验线程继续处理后面的
                self.log.exception("playlist: unexpected error while validating %s", item.id)
                notices.report(self._owner(), item, SongError(reason='error'))
                self._drop(item.id)
                continue

            if item.version > ver:
                self.touch()
            # 曲库按服务器分开时:这首算这个服务器加过的
            library_scope.note(item.id, getattr(self.session, 'guild_id', ''))

        self.log.debug("playlist: validating finished.")

    def _owner(self):
        return self.session if self.session is not None else var.bot

    def _store(self):
        """队列存在哪:(GuildStore, guild_id)。没归属会话(测试)就是全局 store 的 '' 服务器。"""
        if self.session is not None:
            return self.session.store, self.session.guild_id
        return var.store, ''

    def _drop(self, item_id):
        # 由 bot 决定删掉当前曲后指针怎么走(见 PlayerMixin.drop_from_queue)
        owner = self._owner()
        if owner is not None and hasattr(owner, 'drop_from_queue'):
            owner.drop_from_queue(item_id)
        else:
            self.remove_by_id(item_id)


class OneshotPlaylist(BasePlaylist):
    def __init__(self):
        super().__init__()
        self.mode = "one-shot"
        self.current_index = -1

    def current_item(self):
        with self.playlist_lock:
            if len(self) == 0:
                self.current_index = -1
                return False

            if self.current_index == -1:
                self.current_index = 0

            return self[self.current_index]

    def from_list(self, _list, current_index):
        with self.playlist_lock:
            if len(_list) > 0:
                if current_index > -1:
                    for i in range(current_index):
                        _list.pop(0)
                    return super().from_list(_list, 0)
                return super().from_list(_list, -1)
            return self

    def next(self):
        with self.playlist_lock:
            if len(self) > 0 and self._take_stay():
                # 当前曲已经被删掉了,队首就是原来的下一首,不能再删一次
                self.version += 1
                self.current_index = 0
                return self[0]

            if len(self) > 0:
                self.version += 1

                if self.current_index != -1:
                    self._played.append(self[self.current_index])
                    super().__delitem__(self.current_index)
                    if len(self) == 0:
                        return False
                else:
                    self.current_index = 0

                return self[0]
            else:
                self.current_index = -1
                return False

    def next_index(self):
        if len(self) > 1:
            return 1
        else:
            return False

    def next_item(self):
        if len(self) > 1:
            return self[1]
        else:
            return False

    def upcoming_items(self, count):
        # index 0 is (or is about to become) the current item
        with self.playlist_lock:
            if count <= 0:
                return []
            return list(self[1:1 + count])

    def point_to(self, index):
        with self.playlist_lock:
            self.version += 1
            # 直接点后面的歌:只有正在放的那首算放过,中间越过的不算
            if index > 0 and self.current_index == 0 and not self._stay_once:
                self._played.append(self[0])
            self._stay_once = False
            self.current_index = -1
            for i in range(index):
                super().__delitem__(0)

    def _step_back(self):
        self.current_index = 0
        try:
            self.check_room(1)
        except QueueFullError:
            return
        while self._played:
            wrapper = self._played.pop()
            if wrapper.revive():
                # 不走 insert():入队时的校验早做过了,还没准备好的下载前会再校验一次
                list.insert(self, 0, wrapper)
                self.current_index = 0
                return

    def history(self):
        with self.playlist_lock:
            return list(self._played) if len(self) > 0 else []  # 队列空着时没有"上一首"可按


class RepeatPlaylist(BasePlaylist):
    def __init__(self):
        super().__init__()
        self.mode = "repeat"

    def next(self):
        with self.playlist_lock:
            if len(self) == 0:
                self._stay_once = False
                return False
            if self._take_stay():
                return self[self.current_index]

            if self.current_index < len(self) - 1:
                self.current_index += 1
                return self[self.current_index]
            else:
                self.current_index = 0
                return self[0]

    def _step_back(self):
        # 从第一首退到最后一首;还没开始(-1)就是第一首
        self.current_index = (self.current_index - 1) % len(self) if self.current_index >= 0 else 0

    def next_index(self):
        with self.playlist_lock:
            if self.current_index < len(self) - 1:
                return self.current_index + 1
            else:
                return 0

    def next_item(self):
        if len(self) == 0:
            return False
        return self[self.next_index()]

    def upcoming_items(self, count):
        # wraps around, but never repeats an item within one window
        with self.playlist_lock:
            n = len(self)
            if n <= 1 or count <= 0:
                return []
            items = []
            index = self.current_index
            for _ in range(min(count, n - 1)):
                index = (index + 1) % n
                items.append(self[index])
            return items


class SingleLoopPlaylist(BasePlaylist):
    """Single-track loop: the current song plays again when it ends. A user
    skip (chat !skip or the web skip button) advances to the next track -
    wrapping around like repeat mode - and keeps looping there."""

    def __init__(self):
        super().__init__()
        self.mode = "single"
        self._advance_once = False

    def skip_current(self):
        with self.playlist_lock:
            super().skip_current()
            self._advance_once = True

    def _step_back(self):
        self._advance_once = False
        super()._step_back()

    def next(self):
        with self.playlist_lock:
            if len(self) == 0:
                self.current_index = -1
                self._stay_once = False
                return False

            if not 0 <= self.current_index < len(self):
                # 还没开始,或者删掉了队尾那首:从头开始
                self.current_index = 0
                self._stay_once = False
            elif self._take_stay():
                pass  # 当前曲被删了,指针已经在原来的下一首上
            elif self._advance_once:
                self.current_index = (self.current_index + 1) % len(self)
            self._advance_once = False

            return self[self.current_index]

    def next_index(self):
        with self.playlist_lock:
            if len(self) == 0:
                return False
            return max(self.current_index, 0)

    def next_item(self):
        with self.playlist_lock:
            if len(self) == 0:
                return False
            return self[max(self.current_index, 0)]

    def upcoming_items(self, count):
        # nothing else will play on its own - no point prefetching
        return []


class RandomPlaylist(BasePlaylist):
    def __init__(self):
        super().__init__()
        self.mode = "random"

    def from_list(self, _list, current_index):
        self.version += 1
        random.shuffle(_list)
        return super().from_list(_list, -1)

    def _restore(self, wrappers, current_index):
        # 存的就是打乱后的顺序:照原样接着放,再打乱一次会丢掉正在放的那首
        BasePlaylist.from_list(self, wrappers, current_index)

    def next(self):
        with self.playlist_lock:
            if len(self) == 0:
                self._stay_once = False
                return False
            if self._take_stay():
                return self[self.current_index]

            if self.current_index < len(self) - 1:
                self.current_index += 1
                return self[self.current_index]
            else:
                self.version += 1
                self.randomize()
                self.current_index = 0
                return self[0]


class AutoPlaylist(OneshotPlaylist):
    def __init__(self):
        super().__init__()
        self.mode = "autoplay"

    def refresh(self):
        condition = Condition().and_not_sub_condition(Condition().and_like('tags', "%don't autoplay,%"))
        library_scope.restrict(condition, getattr(self.session, 'guild_id', ''))
        dicts = var.music_db.query_random_music(var.config.getint("bot", "autoplay_length"), condition)

        if dicts:
            _list = [get_cached_wrapper_from_dict(_dict, "AutoPlay") for _dict in dicts]
            self.from_list(_list, -1)

    # def from_list(self, _list, current_index):
    #     self.version += 1
    #     self.refresh()
    #     return self

    def clear(self):
        super().clear()
        self.refresh()

    def next(self):
        current = super().next()
        if not current:
            # 放完了就换一批,不等下一次 next():跳过最后一首时马上有得放
            self.refresh()
            current = super().next()
        return current
