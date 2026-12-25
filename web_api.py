"""JSON API blueprint for the new web interface.

All endpoints live under /api/ and return plain JSON (no HTML fragments,
unlike the legacy routes in interface.py). The blueprint is created via
create_blueprint() so interface.py can inject its requires_auth decorator
without a circular import.
"""

import base64
import hashlib
import math
import os
import time
import types

from flask import Blueprint, Response, abort, jsonify, request, send_file
from PIL import Image
from werkzeug.exceptions import HTTPException

import media.playlist
import util
import variables as var
import web_activity
import web_context
import web_search
import web_security
from web_security import json_body, rate_limited
from media import artwork, lyrics, same_song, song_name
from bot import autopilot, notices
from bot.library_scope import is_autoplay
from bot.limits import limits_for
from media.cache import ItemNotCachedError, get_cached_wrapper_from_scrap
from web_users import avatar_by_names, current_user_name, requester_avatar, requester_display_name


#: 前端手上队列的 queue_tag。带了而且和现在的不一样,状态里就附上整个队列,一次换完歌和队列
QUEUE_HEADER = 'X-DJ-Queue'
#: 给前端看的放过的歌(按上一首会回来的)最多几首
HISTORY_SHOWN = 10


def _snapshot():
    """同一时刻的队列:当前曲、指针、条目、放过的歌、tag 互相对得上,播放线程正往下走也一样。"""
    bot, playlist = web_context.session(), web_context.playlist()
    with playlist.playlist_lock:
        # 先取当前曲:one-shot 还没开始时这一步会把指针从 -1 改成 0
        current = (playlist.current_item() if len(playlist) else None) or None
        index, version = playlist.current_index, playlist.version
        wrappers, history = list(playlist), playlist.history()[-HISTORY_SHOWN:]
        return types.SimpleNamespace(
            current=current, current_index=index, version=version, mode=playlist.mode,
            wrappers=wrappers, history=history,
            playhead=bot.playhead if current is not None else 0,
            tag=f"{getattr(bot, 'guild_id', '')}:{playlist.uid}:{version}:{index}"
                f":{_items_version(wrappers + history)}")


def _items_version(wrappers):
    """封面、歌手是后台查到的(media/artwork.py 只加条目的版本号,不动队列的):
    算进 tag,队列里那几行才会跟着换,不用另外轮询。"""
    total = 0
    for wrapper in wrappers:
        try:
            total += _item_of(wrapper).version
        except Exception:
            pass
    return total


def _item_of(wrapper):
    try:
        return wrapper.item()
    except ItemNotCachedError:
        # 放过的歌会移出缓存;取快照之后才被切走的也是。用最后见到的资料
        if wrapper.last_item is None:
            raise
        return wrapper.last_item


def _soft_guild_id():
    """选中的服务器;这个请求选不了服务器(不分服务器的接口)时是 None,只看自动认出的名字。"""
    try:
        return web_context.guild_id()
    except HTTPException:
        return None


def _cover(item, guild_id):
    """(has_thumbnail, artwork):这个服务器说"不是这首歌"时,专辑封面换成视频自己的封面
    (artwork='raw',/api/thumbnail 认这个版本号)。"""
    if song_name.wants_video_cover(item, guild_id):
        if song_name.video_cover(item.id):
            return True, 'raw'
        song_name.ensure_video_cover(item)
        return False, ''
    return (bool(getattr(item, 'thumbnail', None)) or artwork.has_hd(item.id),
            getattr(item, 'artwork', '') or '')


def _item_summary(wrapper, index):
    item = _item_of(wrapper)
    guild_id = web_context.guild_id()
    shown = song_name.shown(item, guild_id)
    has_thumbnail, cover = _cover(item, guild_id)
    user, first_asked_at = getattr(wrapper, 'first_asked', None) or (getattr(wrapper, 'user', None), None)
    title = item.format_title()
    summary = {
        'id': item.id,
        # 队列里这一条的编号(media/cache.py):移动、放过再回来都不变,同一首排两次是两个
        'uid': getattr(wrapper, 'uid', ''),
        'index': index,
        # 原样给,显示名由前端按界面语言译;display_type() 是 bot 那边的语言
        'type': item.type,
        'title': title,
        # 这个服务器看到的歌手(media/song_name.py:改过名的用改的)
        'artist': shown.artist,
        'url': getattr(item, 'url', '') or '',
        'duration': getattr(item, 'duration', 0) or 0,
        'has_thumbnail': has_thumbnail,
        # 封面来源(album / video / embedded / raw / ''),变了说明高清图换了,前端据此刷新图片
        'artwork': cover,
        'album': song_name.album(item, guild_id),
        # 这个服务器显示的歌名(认出的正式歌名或改过的名字);和 title 一样时是 '',前端显示 track || title
        'track': shown.title if shown.title != title else '',
        # 点歌人:网页点的是 Web 显示名,聊天点的绑定了就换成 Web 显示名、否则是 Discord 名
        # 自动播放挑的歌是这个服务器第一次点它的人,没有记录才是 'AutoPlay'
        'requester': requester_display_name(user or ''),
        # 他的 Discord 头像;不知道是哪个账号(没关联的网页用户、自动播放、以前存的队列)是 None
        'requester_avatar': requester_avatar(user),
        # 自动播放自己挑的,不是这次有人点的。上面两项这时写的是以前第一次点它的人,光看名字分不出来
        # (也可能真有人就叫 AutoPlay)
        'autoplay': is_autoplay(getattr(wrapper, 'user', None)),
        # 自动播放挑的歌:上面那位第一次点它的时间(unix 秒)。这次就是他点的是 None
        'first_asked_at': first_asked_at,
        # 在这个服务器算作曲库里另一首歌(放完记到那首上):{"id", "name"},平时是 None
        'same_as': same_song.same_as(getattr(web_context.session(), 'guild_id', ''), item.id),
    }
    if getattr(item, 'downloading', False):
        # 后台下载中(预下载/边下边播):队列里显示进度,播放条上画"已缓冲"部分
        summary['download'] = {
            'progress': round(getattr(item, 'progress', 0.0) or 0.0, 4),
            'speed': round(getattr(item, 'speed', 0.0) or 0.0),
            'eta': getattr(item, 'download_eta', None),
            'stage': getattr(item, 'stage', ''),
        }
    return summary


def _entries(wrappers, first_index=0, current_index=None):
    entries = []
    for index, wrapper in enumerate(wrappers, first_index):
        try:
            summary = _item_summary(wrapper, index)
        except Exception:
            continue
        summary['is_current'] = index == current_index
        group = getattr(wrapper, 'group', None)
        summary['group'] = {'key': group.get('key'), 'name': group.get('name', ''),
                            'kind': group.get('kind', 'playlist')} if group else None
        entries.append(summary)
    return entries


def _queue_payload(snapshot):
    return {
        'items': _entries(snapshot.wrappers, current_index=snapshot.current_index),
        # 按上一首会依次回来的歌,最近的在最后;index 是 -1、-2……(倒数第几首)
        'history': _entries(snapshot.history, first_index=-len(snapshot.history)),
    }


def _voice_channel(bot):
    try:
        cid = bot.my_channel_id()
        if cid is None:
            return None
        return {'id': str(cid), 'name': bot.channel_display_name(cid)}
    except Exception:
        return None


def _status_payload():
    bot = web_context.session()
    snapshot = _snapshot()
    current = snapshot.current
    payload = {
        'version': snapshot.version,
        # 队列内容、顺序、指针、放过的歌,换服务器或 bot 重启,任何一样变了它就变
        'queue_tag': snapshot.tag,
        'empty': current is None,
        'play': not bot.is_pause,
        'mode': snapshot.mode,
        'volume': bot.volume_helper.plain_volume_set,
        # bot 所在的语音频道;None = 不在语音里(网页上提示去 Settings 选一个)
        'voice_channel': _voice_channel(bot),
        'playhead': snapshot.playhead,
        'queue_length': len(snapshot.wrappers),
        'current_index': snapshot.current_index,
        'server_time': time.time(),
        'current': None,
        'prep': None,
        # 刚刚放不了的歌(bot/notices.py),前端弹提示
        'notices': notices.recent(bot),
        # Autopilot / Auto Autopilot(bot/autopilot.py):每次都带,变了下一次轮询就看得到
        'autopilot': _autopilot_status(bot),
    }
    if current is not None:
        try:
            payload['current'] = _item_summary(current, snapshot.current_index)
            item = _item_of(current)
            # 正在播放的那首优先准备封面(已经有了就是一次文件检查)
            artwork.ensure(item, urgent=True)
            # 歌词状态(off / waiting / pending / found / none / instrumental),found 时前端再来取
            lyrics.ensure(item, urgent=True)
            payload['current']['lyrics'] = _lyrics_status(item, web_context.guild_id())
            # SponsorBlock 要跳过的片段,前端在进度条上标出来
            skip_for = getattr(bot, 'skip_segments_for', None)
            payload['current']['skip_segments'] = skip_for(current.id) if skip_for else []
            # 还没出声:告诉前端在等什么、还要多久
            waiting = getattr(bot, 'is_waiting_for', None)
            if waiting and waiting(current.id):
                payload['prep'] = bot.prep_status(current)
        except Exception:
            # an item mid-eviction must not break the poll
            payload['current'] = None
    if request.headers.get(QUEUE_HEADER, snapshot.tag) != snapshot.tag:
        payload['queue'] = _queue_payload(snapshot)
    return payload


# 其他蓝图(web_users)复用
status_payload = _status_payload


def _video_cover_response(item_id, small):
    path = song_name.video_cover(item_id)
    if not path:
        abort(404)
    if not small:
        return send_file(path, mimetype='image/jpeg', max_age=86400, conditional=True)
    data = base64.b64decode(song_name.video_cover_small(item_id) or '')
    if not data:
        abort(404)
    return Response(data, mimetype='image/jpeg', headers={'Cache-Control': 'private, max-age=86400'})


def _lyrics_status(item, guild_id):
    """这个服务器说"不是这首歌",或者改成了另一首:歌词是认出的那首的,不给。"""
    status = lyrics.status(item)
    if status not in ('off', '') and not song_name.lyrics_allowed(item, guild_id):
        return 'none'
    return status


def _max_volume(session):
    """这个服务器的最大音量(0..1):管理员设过的(/maxvolume 或 Web)优先,否则配置文件的。"""
    limit = 1.0
    if var.config is not None:
        limit = var.config.getfloat('bot', 'max_volume', fallback=1.0)
    setting = getattr(session, 'setting', None)
    if setting is not None:
        try:
            saved = setting('max_volume')
            if saved is not None:
                limit = float(saved)
        except (TypeError, ValueError):
            pass
    return max(0.0, min(1.0, limit))


def _set_volume(value):
    session = web_context.session()
    # 两道上限:限额的硬上限(bot.limits,付费档位的挂钩)和这个服务器的 /maxvolume
    ceiling = limits_for(getattr(session, 'guild_id', '')).max_volume
    value = max(0.0, min(ceiling, _max_volume(session), round(float(value), 2)))
    session.volume_helper.set_volume(value)
    session.save_setting('volume', str(session.volume_helper.plain_volume_set))


def _set_mode(mode):
    if not isinstance(mode, str) or mode not in media.playlist.MODES:
        abort(400)
    web_context.session().switch_mode(mode)


def _autopilot_status(bot):
    # 头像每次发出去都登记(requester_avatar 里),Activity 才显示得出来
    return autopilot.status(bot, avatar_of=requester_avatar)


def _join_requester_channel(bot):
    """bot 不在语音里:进点的人(绑定的 Discord 账号)现在所在的语音频道,权限和网页上进频道一样。
    进不去 / 找不到人返回 False。"""
    import web_channels
    if bot.my_channel_id() is not None:
        return True
    discord_id = web_channels._requester_id()
    member = bot.link.users.get(discord_id) if discord_id is not None else None
    cid = getattr(member, 'channel_id', None)
    if cid is None or not bot._joinable(cid):
        return False
    if not web_channels.unrestricted() and not web_channels.voice_perms(bot).get(cid, (False, False))[1]:
        return False
    return bool(bot.move_to_channel(cid, f"autopilot by {util.for_log(current_user_name())} on the web"))


def _autopilot_person():
    """限额按谁数:绑定了 Discord 的按 Discord 账号(和斜杠命令共用),否则按登录身份。"""
    discord_id = getattr(current_user_name(), 'discord_id', None)
    return f"discord:{discord_id}" if discord_id else web_security.client_key()


def _stop():
    if var.config.getboolean('bot', 'clear_when_stop_in_oneshot') \
            and web_context.playlist().mode == 'one-shot':
        web_context.session().clear()
    else:
        web_context.session().stop()


def _queue_move(src, dst):
    playlist = web_context.playlist()
    with playlist.playlist_lock:
        n = len(playlist)
        if not (0 <= src < n and 0 <= dst < n):
            abort(400)
        if src == dst:
            return
        wrapper = list.pop(playlist, src)
        list.insert(playlist, dst, wrapper)
        _leave_group_if_detached(playlist, dst)
        ci = playlist.current_index
        if src == ci:
            playlist.current_index = dst
        elif src < ci <= dst:
            playlist.current_index = ci - 1
        elif dst <= ci < src:
            playlist.current_index = ci + 1
        playlist.version += 1


def _group_key(wrapper):
    return (getattr(wrapper, 'group', None) or {}).get('key')


def _leave_group_if_detached(playlist, index):
    """单曲被拖出了它所在的歌单(前后都不是同组):不再算这组的,单独显示。"""
    key = _group_key(playlist[index])
    if not key:
        return
    neighbours = [playlist[i] for i in (index - 1, index + 1) if 0 <= i < len(playlist)]
    if not any(_group_key(w) == key for w in neighbours):
        playlist[index].group = None


def _queue_remove(index):
    """Remove the index-th queue item; shared with /remove and the legacy /post."""
    playlist = web_context.playlist()
    if not (0 <= index < len(playlist)):
        abort(400)
    web_context.session().remove_from_queue(index)


def _in_own_queue(item_id):
    """这首在当前服务器的队列里(正在放的或排着的)。"""
    playlist = web_context.playlist()
    with playlist.playlist_lock:
        wrappers = list(playlist)
    return any(getattr(w, 'id', None) == item_id for w in wrappers)


def _search_result_url(source, url, video_id=None):
    """搜索结果 -> 真正入队用的链接(B 站统一成 av 号链接,和其他入口一致)。"""
    url = (url or '').strip()
    if source == 'bilibili':
        url = util.get_bilibili_url_from_input(video_id or url)
    return url


def _search_item_id(result):
    try:
        url = _search_result_url(result.get('source'), result.get('url'), result.get('id'))
    except Exception:
        return ''
    return hashlib.md5(url.encode()).hexdigest() if url else ''


def _stats_scope():
    """统计哪个服务器:?guild=<id>,?guild=all 是全部(只有 bot 主人)。不给就是当前选的服务器。
    加 guild_id 列之前的旧记录只算给主服务器。没有 Hub 的单服务器旧模式统计全部(和以前一样)。"""
    hub = web_context.hub()
    wanted = (request.args.get('guild') or '').strip()
    if wanted == 'all':
        if hub is not None and not web_context.is_owner():
            abort(403)
        return {}
    if hub is None:
        return {}
    if wanted:
        # 统计页自己的筛选优先于请求头里选的服务器
        if not wanted.isdigit() or not web_context.access().allows(wanted):
            abort(403)
        gid = wanted
    else:
        gid = web_context.guild_id()
    home = str(hub.home_guild_id or '')
    return {'guild_id': gid, 'include_unscoped': bool(home) and gid == home}


def create_blueprint(requires_auth):
    api = Blueprint('api', __name__, url_prefix='/api')

    @api.route('/status', methods=['GET'])
    @requires_auth
    def api_status():
        """Lightweight polling endpoint: everything the Now Playing screen
        needs except the thumbnail (fetched separately, keyed by item id,
        so polls stay small)."""
        return jsonify(_status_payload())

    @api.route('/controls', methods=['POST'])
    @requires_auth
    def api_controls():
        """Transport and bot controls. Body: {"action": ..., ...extras}.
        Mirrors the semantics of the legacy /post endpoint so both UIs
        behave identically."""
        payload = json_body()
        action = payload.get('action') if payload else None
        if not action:
            abort(400)
        if action == 'pause':
            web_context.session().pause()
        elif action == 'resume':
            web_context.session().resume()
        elif action == 'skip':
            web_context.session().skip()
        elif action == 'stop':
            _stop()
        elif action == 'clear':
            web_context.session().clear()
        elif action == 'mode':
            _set_mode(payload.get('mode'))
        elif action == 'volume':
            try:
                _set_volume(payload.get('volume'))
            except (TypeError, ValueError):
                abort(400)
        elif action == 'seek':
            try:
                position = float(payload.get('position'))
            except (TypeError, ValueError):
                abort(400)
            if not web_context.session().seek(position):
                abort(409)  # 没有在放 / 直播电台这类不能跳转的
        else:
            abort(400)
        return jsonify(_status_payload())

    @api.route('/autopilot', methods=['POST'])
    @requires_auth
    def api_autopilot():
        """Autopilot 开 / 关 / 换 vibe。Body:{"on": true} | {"on": true, "vibe": "<一句话>"} |
        {"on": true, "vibe": null}(不要 vibe,留在 Autopilot)| {"on": false}。权限和换播放模式一样。
        成功时和 /api/controls 一样回整份状态(里面有 autopilot 字段)。"""
        payload = json_body()
        if not isinstance(payload, dict) or not isinstance(payload.get('on'), bool):
            abort(400)
        bot = web_context.session()
        if not payload['on']:
            autopilot.stop(bot)
            return jsonify(_status_payload())
        vibe = payload['vibe'] if 'vibe' in payload else autopilot.KEEP
        if vibe is not None and vibe is not autopilot.KEEP and not isinstance(vibe, str):
            return jsonify({'error': 'vibe_invalid'}), 400
        error, wait = autopilot.start(bot, current_user_name(), vibe, person=_autopilot_person(),
                                      join=lambda: _join_requester_channel(bot))
        if error == 'rate_limited':
            return web_security.too_many(wait)
        if error:
            return jsonify({'error': error}), 400 if error == 'vibe_invalid' else 409
        return jsonify(_status_payload())

    @api.route('/queue', methods=['GET'])
    @requires_auth
    def api_queue():
        snapshot = _snapshot()
        return jsonify(dict(_queue_payload(snapshot), current_index=snapshot.current_index,
                            version=snapshot.version, queue_tag=snapshot.tag))

    @api.route('/queue', methods=['POST'])
    @requires_auth
    def api_queue_edit():
        """Queue edits. Body: {"action": "move"|"top"|"remove"|"play"|"previous"|"clear"|"remove_group",
        with "index" (and "to" for move, "group" for remove_group)}."""
        payload = json_body()
        action = payload.get('action') if payload else None
        if not action:
            abort(400)
        try:
            index = int(payload.get('index', -1))
            to = int(payload.get('to', -1))
        except (TypeError, ValueError):
            abort(400)
        if action == 'move':
            _queue_move(index, to)
        elif action == 'top':
            # insert right after the currently playing item
            dst = min(max(web_context.playlist().current_index + 1, 0),
                      max(len(web_context.playlist()) - 1, 0))
            _queue_move(index, dst)
        elif action == 'remove':
            _queue_remove(index)
        elif action == 'play':
            if not (0 <= index < len(web_context.playlist())):
                abort(400)
            web_context.session().play(index)
        elif action == 'previous':
            if not web_context.session().previous():
                abort(400)
        elif action == 'clear':
            web_context.session().clear()
        elif action == 'remove_group':
            key = str(payload.get('group') or '')
            if not key or not web_context.session().remove_group_from_queue(key):
                abort(400)
        else:
            abort(400)
        return jsonify(_status_payload())

    @api.route('/search', methods=['GET'])
    @requires_auth
    @rate_limited('search')
    def api_search():
        query = (request.args.get('q') or '').strip()[:200]
        if len(query) < 2:
            abort(400)
        try:
            limit = min(12, max(1, int(request.args.get('limit', 6))))
        except (TypeError, ValueError):
            limit = 6
        results, failed = web_search.unified_search(query, limit)
        for result in results:
            # 和 /search/add 入队后的条目同一个 id,前端据此画收藏 ♥
            result['item_id'] = _search_item_id(result)
        # Activity 里封面经 /api/thumbnail/external 转发,只认这里登记过的地址
        web_activity.remember_images(r.get('thumbnail') for r in results)
        return jsonify({'query': query, 'results': results, 'failed': failed})

    @api.route('/search/add', methods=['POST'])
    @requires_auth
    @rate_limited('enqueue')
    def api_search_add():
        """Add a search result to the queue. Bilibili results go through the
        av/BV normalization every other entry point uses."""
        payload = json_body()
        if not payload:
            abort(400)
        url = _search_result_url(payload.get('source'), payload.get('url'), payload.get('id'))
        if not url or not url.lower().startswith(('http://', 'https://')):
            abort(400)
        if not util.is_public_url(url):
            return jsonify({'error': 'bad_url'}), 400
        music_wrapper = get_cached_wrapper_from_scrap(
            type='url', url=url, user=current_user_name())
        try:
            web_context.playlist().append(music_wrapper)
        except media.playlist.QueueFullError as e:
            return jsonify({'error': 'queue_full', 'max': e.limit}), 409
        if len(web_context.playlist()) == 2:
            # mirror the legacy add_url behavior: if this became the next
            # item, start downloading right away
            web_context.session().async_download_next()
        return jsonify(_status_payload())

    @api.route('/stats', methods=['GET'])
    @requires_auth
    def api_stats():
        if var.play_history is None:
            abort(503)
        stats = var.play_history.stats(**_stats_scope())
        # 绑定了 Discord 的人:聊天点歌(记的是 Discord 名)和网页点歌(记的是别名)合并成一行
        names, accounts = {}, {}
        if var.user_db is not None:
            names, accounts = var.user_db.requester_display_names(), var.user_db.accounts_by_name()
        merged = {}  # 显示名 -> {记录里的名字: 次数}
        for row in stats.get('top_users', []):
            merged.setdefault(names.get(row['user'], row['user']), {})[row['user']] = row['count']
        stats['top_users'] = sorted(({'user': user, 'count': sum(counts.values()),
                                      'avatar': avatar_by_names(counts, accounts)}
                                     for user, counts in merged.items()), key=lambda row: -row['count'])
        return jsonify(stats)

    @api.route('/lyrics/<item_id>', methods=['GET'])
    @requires_auth
    def api_lyrics(item_id):
        """条目的歌词(media/lyrics.py)。还没查好时只有 status,前端看状态轮询里的
        current.lyrics 变成 found 再来取。"""
        item = var.cache.get_item_by_id(item_id)
        if item is None:
            abort(404)
        guild_id = _soft_guild_id()
        if not song_name.lyrics_allowed(item, guild_id):
            return jsonify({'status': _lyrics_status(item, guild_id)})
        data = lyrics.get(item)
        if data is None:
            lyrics.ensure(item, urgent=True)
            return jsonify({'status': lyrics.status(item)})
        return jsonify(lyrics.to_json(data))

    @api.route('/lyrics/<item_id>/offset', methods=['POST'])
    @requires_auth
    def api_lyrics_offset(item_id):
        """手动调时间轴:offset 是条目时间比歌词时间晚多少秒,所有人共用。"""
        item = var.cache.get_item_by_id(item_id)
        payload = json_body()
        try:
            offset = float(payload.get('offset'))
        except (TypeError, ValueError):
            abort(400)
        if not math.isfinite(offset):
            abort(400)
        if item is None:
            abort(404)
        # 偏移是所有服务器共用的:多服务器时只有能管理的人,或这首正在自己服务器的队列里才能改
        if web_context.hub() is not None and not web_context.can_manage() \
                and not _in_own_queue(item_id):
            return jsonify({'error': 'not_in_queue'}), 403
        data = lyrics.set_offset(item, offset)
        if data is None:
            abort(409)
        return jsonify(lyrics.to_json(data))

    @api.route('/thumbnail/<item_id>', methods=['GET'])
    @requires_auth
    def api_thumbnail(item_id):
        """条目封面。默认给高清图(media/artwork.py 存的),还没准备好时先给 100px 的
        小图并在后台插队准备;?size=small 只要小图(队列行用)。
        前端在 URL 里带上 artwork 来源(?v=album),换图后地址就变了,所以可以长期缓存。
        和高清图一样不按服务器限定:编号是链接的哈希,拿得到编号的人本来就看得到这首。
        ?v=raw:视频自己的封面(某个服务器说"不是这首歌"时队列里给的版本号,见 _cover)。
        <img> 带不了服务器请求头,所以按版本号选图,不按服务器。"""
        if request.args.get('v') == 'raw':
            return _video_cover_response(item_id, request.args.get('size') == 'small')
        path = artwork.path_for(item_id)
        hd = bool(path) and os.path.isfile(path)
        if hd and request.args.get('size') != 'small':
            return send_file(path, mimetype='image/jpeg', max_age=86400, conditional=True)
        item = var.cache.get_item_by_id(item_id)
        if item is not None and request.args.get('size') != 'small':
            artwork.ensure(item, urgent=True)
            fallback = True
        else:
            fallback = False
        thumbnail = getattr(item, 'thumbnail', None) if item else None
        if not thumbnail and hd:
            # 曲库里删掉的歌,歌单和播放记录还在用它:小图从存着的高清图现缩
            try:
                with Image.open(path) as im:
                    thumbnail = artwork.small_b64(im)
            except Exception:
                abort(404)
        if not thumbnail:
            abort(404)
        try:
            data = base64.b64decode(thumbnail)
        except Exception:
            abort(404)
        # 高清图还没好:别让浏览器把小图缓存下来,好了以后同一地址还要能拿到高清的
        cache = 'no-cache' if fallback else 'private, max-age=86400'
        return Response(data, mimetype='image/jpeg', headers={'Cache-Control': cache})

    return api
