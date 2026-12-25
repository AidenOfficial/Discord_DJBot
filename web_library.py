"""曲库 API(/api/library/*):Library 页的检索与加入队列。

取代旧 jQuery 界面的 /library/info、/library(action=query)和 /post(add_item_*)。

曲库是所有服务器共用的。多服务器(有 Hub)时缓存下来的网址 / 电台条目(type=url / radio,
都是有人播过才进库的)会暴露别的服务器放过什么,只有 bot 主人能看到;本地文件照常对所有人可见。

服务器把曲库范围设成"只看本服务器"(bot.library_scope)时,只列这个服务器加过的条目;
这些本来就是这里的人放的,网址 / 电台也对所有人可见。
"""

import logging
import math
import sqlite3
import time

from flask import Blueprint, abort, jsonify

import variables as var
import web_context
from bot import library_scope
from bot.discord_users import Requester
from database import Condition
from media.artist_rules import artist_key
from media.cache import get_cached_wrapper_by_id, get_cached_wrappers, tag_group
from media import song_name
from media.item import dicts_to_items
from util import for_log as _for_log
from web_security import json_body as _payload, rate_limited
from web_users import current_user_name, enqueue, requester_avatar, requester_display_name

log = logging.getLogger("bot")

ITEM_PER_PAGE = 50
ITEM_TYPES = ('file', 'url', 'radio')


def _scoped_guild():
    """当前服务器只看自己的曲库时返回它的 id,否则 None。"""
    return library_scope.scoped_guild(web_context.guild_id())


def get_all_dirs(guild_id=None):
    """曲库里出现过的所有目录('.' 为根)。"""
    dirs = ["."]
    for path in var.music_db.query_all_paths(guild_id):
        pos = 0
        while True:
            pos = path.find("/", pos + 1)
            if pos == -1:
                break
            folder = path[:pos]
            if folder not in dirs:
                dirs.append(folder)
    return dirs


def visible_types(scoped=None):
    if web_context.hub() is not None and not web_context.is_owner() and not scoped:
        return ('file',)
    return ITEM_TYPES


def build_query_condition(payload, allowed=ITEM_TYPES):
    """type(逗号分隔)/ dir(仅 type=file)/ tags(逗号分隔,全部命中)/ keywords(空格分隔,全部命中)。
    allowed 之外的类型静默去掉;去完什么都不剩返回 None。
    关键词也找当前服务器改过的歌名和这个服务器看到的歌手(media/song_name.py)。"""
    types = [t for t in str(payload.get('type') or ','.join(ITEM_TYPES)).split(',') if t]
    if not types or any(t not in ITEM_TYPES for t in types):
        abort(400)
    types = [t for t in types if t in allowed]
    if not types:
        return None
    condition = Condition()
    sub_cond = Condition()
    for item_type in types:
        sub_cond.or_equal("type", item_type)
    condition.and_sub_condition(sub_cond)

    if types == ['file']:
        folder = str(payload.get('dir') or '')
        if folder == ".":
            folder = ""
        if folder and not folder.endswith('/'):
            folder += '/'
        condition.and_like('path', folder + '%')

    for tag in str(payload.get('tags') or '').split(","):
        if tag:
            condition.and_like("tags", f"%{tag},%", case_sensitive=False)

    keywords = str(payload.get('keywords') or '').split(" ")
    guild_id = web_context.guild_id() if any(keywords) else None
    for keyword in keywords:
        if keyword:
            key = artist_key(keyword)
            # 一个字母几乎每位歌手都有,不拿来找歌手
            condition.and_keyword(keyword, '' if len(key) < 2 and key.isascii() else key, guild_id)

    condition.order_by('create_at', desc=True)
    return condition


def _visible_condition(scoped):
    """这个人在这个服务器看得到的全部条目。"""
    condition = build_query_condition({}, visible_types(scoped))
    if scoped:
        condition.and_from_guild(scoped)
    return library_scope.hide_merged(condition, web_context.guild_id())


def _listed_condition(payload, scoped):
    """/query 列出来的那些:build_query_condition 的条件,加上 artist(/artists 里的 key)或 uncategorised。"""
    condition = build_query_condition(payload, visible_types(scoped))
    if condition is None:
        return None
    if payload.get('uncategorised'):
        condition.and_no_artist(web_context.guild_id())
    elif payload.get('artist'):
        condition.and_artist(payload['artist'], web_context.guild_id())
    if scoped:
        condition.and_from_guild(scoped)
    return library_scope.hide_merged(condition, web_context.guild_id())


def _item_payload(item, artists=(), first=None, guild_id=None, merged=0):
    """artists:这个服务器看到的歌手(song_name.artists_of)。first:当前服务器里第一次是谁点的
    (MusicDatabase.first_requesters 的一条);没有记录就是 None,哪怕别的服务器有人点过。
    track:这个服务器显示的歌名(song_name.shown),和 title(原标题)一样时是 ''。merged:并进来的重复视频数。"""
    name, discord_id, asked_at = first or (None, None, None)
    who = Requester(name, discord_id)
    shown = song_name.shown(item, guild_id)
    result = {'id': item.id, 'title': item.title, 'type': item.type,
              'track': shown.title if shown.title != item.title else '',
              'duration': getattr(item, 'duration', 0) or 0, 'tags': list(item.tags), 'thumb': '',
              'requester': requester_display_name(who) or None,
              'requester_avatar': requester_avatar(who), 'asked_at': asked_at, 'merged': merged}
    if song_name.wants_video_cover(item, guild_id):
        small = song_name.video_cover_small(item.id)
        result['thumb'] = f"data:image/JPEG;base64,{small}" if small else ''
        if not small:
            song_name.ensure_video_cover(item)
    elif item.type != 'radio' and item.thumbnail:
        result['thumb'] = f"data:image/PNG;base64,{item.thumbnail}"
    result['path'] = item.path if item.type == 'file' else item.url
    if shown.source == 'manual':
        result['artist'] = shown.artist
    elif item.type == 'file' and shown.source != 'raw':
        result['artist'] = item.artist or ', '.join(artists)
    else:
        result['artist'] = ', '.join(artists)
    return result


def create_blueprint(requires_auth):
    api = Blueprint('library', __name__, url_prefix='/api/library')

    @api.route('/info', methods=['GET'])
    @requires_auth
    def library_info():
        # 重新扫描曲库期间目录/标签不完整,等它扫完
        while var.cache.dir_lock.locked():
            time.sleep(0.1)
        scoped = _scoped_guild()
        return jsonify({
            'dirs': get_all_dirs(scoped),
            'tags': var.music_db.query_all_tags(scoped),
            'scope': 'guild' if scoped else 'all',
        })

    @api.route('/artists', methods=['POST'])
    @requires_auth
    def library_artists():
        """按歌手汇总。type / dir / tags 和 /query 一样;keywords 找的是歌手名(歌名用 /query 找)。"""
        payload = dict(_payload())
        keywords = str(payload.pop('keywords', None) or '').split()
        words = [key for key in map(artist_key, keywords) if key]
        scoped = _scoped_guild()
        condition = build_query_condition(payload, visible_types(scoped))
        if condition is None or len(words) < len(keywords):
            return jsonify({'artists': [], 'uncategorised': 0})
        if scoped:
            condition.and_from_guild(scoped)
        library_scope.hide_merged(condition, web_context.guild_id())
        artists, uncategorised = var.music_db.artists.summary(_visible_condition(scoped), condition, words,
                                                              web_context.guild_id())
        return jsonify({'artists': artists, 'uncategorised': uncategorised})

    @api.route('/query', methods=['POST'])
    @requires_auth
    def library_query():
        payload = _payload()
        condition = _listed_condition(payload, _scoped_guild())
        total_count = 0
        try:
            if condition is not None:
                total_count = var.music_db.query_music_count(condition)
        except sqlite3.OperationalError:
            pass
        if not total_count:
            return jsonify({'items': [], 'total': 0, 'total_pages': 0, 'active_page': 0})

        page_count = math.ceil(total_count / ITEM_PER_PAGE)
        try:
            current_page = int(payload.get('page') or 1)
        except (TypeError, ValueError):
            abort(400)
        if not 1 <= current_page <= page_count:
            current_page = 1
        condition.offset((current_page - 1) * ITEM_PER_PAGE)
        condition.limit(ITEM_PER_PAGE)

        guild_id = web_context.guild_id()
        items = dicts_to_items(var.music_db.query_music(condition))
        ids = [item.id for item in items]
        artists = song_name.artists_of(guild_id, ids)
        firsts = var.music_db.first_requesters(ids, guild_id)
        merged = song_name.merged_count(guild_id, ids)
        return jsonify({
            'items': [_item_payload(item, artists.get(item.id, ()), firsts.get(item.id), guild_id,
                                    merged.get(item.id, 0)) for item in items],
            'total': total_count,
            'total_pages': page_count,
            'active_page': current_page,
        })

    @api.route('/enqueue', methods=['POST'])
    @requires_auth
    @rate_limited('enqueue')
    def library_enqueue():
        """把曲库条目加入队列。Body: {"id": ..., "mode": "append"|"next"}。"""
        payload = _payload()
        mode = payload.get('mode') or 'append'
        if mode not in ('append', 'next'):
            abort(400)
        item_id = str(payload.get('id') or '')
        if not library_scope.in_scope(item_id, web_context.guild_id()):
            abort(404)
        music_wrapper = get_cached_wrapper_by_id(item_id, current_user_name())
        if not music_wrapper:
            abort(404)
        log.info("web: add to playlist(%s): %s", _for_log(mode), _for_log(music_wrapper.format_debug_string()))
        enqueue([music_wrapper], mode)
        return jsonify({'ok': True})

    @api.route('/enqueue_all', methods=['POST'])
    @requires_auth
    @rate_limited('enqueue')
    def library_enqueue_all():
        """把一位歌手(或未分类)的歌全部加入队列。Body 和 /query 一样,另加 name(队列里这一组叫什么)。"""
        payload = _payload()
        if not payload.get('artist') and not payload.get('uncategorised'):
            abort(400)
        condition = _listed_condition(payload, _scoped_guild())
        rows = var.music_db.query_music(condition) if condition is not None else []
        wrappers = get_cached_wrappers(dicts_to_items(rows), current_user_name())
        if len(wrappers) > 1:
            tag_group(wrappers, payload.get('name'), 'artist')
        enqueue(wrappers, 'append')
        log.info("web: %s queued %d library item(s) of %r", _for_log(current_user_name()), len(wrappers),
                 _for_log(payload.get('name') or ''))
        return jsonify({'queued': len(wrappers)})

    return api
