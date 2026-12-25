"""缓存管理 API(/api/cache/*),逻辑都在 bot/cache_store.py。"""

import logging

from flask import Blueprint, abort, jsonify

from bot import cache_store
from util import for_log as _for_log
from web_security import json_body as _payload
from web_users import current_user_name

log = logging.getLogger("bot")


def _item_id():
    item_id = str(_payload().get('id') or '')
    if not cache_store.HEX_ID_RE.fullmatch(item_id):
        abort(400)
    return item_id


def can_manage():
    """缓存是所有服务器共用的:多服务器时只有 bot 主人能看、能改(单服务器旧模式照旧)。
    /api/me 的 can_manage_cache 也用它:前端据此决定显不显示缓存页。"""
    import web_context
    return web_context.hub() is None or web_context.is_owner()


def _owner_only():
    if not can_manage():
        abort(403)


def create_blueprint(requires_auth):
    api = Blueprint('cache', __name__, url_prefix='/api/cache')

    @api.route('', methods=['GET'])
    @requires_auth
    def cache_overview():
        _owner_only()
        entries = cache_store.list_entries()
        return jsonify({'summary': cache_store.summary(entries), 'entries': entries})

    @api.route('/pin', methods=['POST'])
    @requires_auth
    def cache_pin():
        _owner_only()
        item_id = _item_id()
        pinned = bool(_payload().get('pinned', True))
        cache_store.set_pinned(item_id, pinned)
        log.info("web: %s %s cache item %s", _for_log(current_user_name()), 'pinned' if pinned else 'unpinned',
                 _for_log(item_id))
        return jsonify({'id': item_id, 'pinned': pinned})

    @api.route('/delete', methods=['POST'])
    @requires_auth
    def cache_delete():
        _owner_only()
        item_id = _item_id()
        freed = cache_store.delete_entry(item_id, force=bool(_payload().get('force')))
        if freed is None:
            # 正在下载 / 在队列里(未 force)
            return jsonify({'error': 'busy'}), 409
        return jsonify({'freed': freed})

    @api.route('/cleanup', methods=['POST'])
    @requires_auth
    def cache_cleanup():
        _owner_only()
        """mode: limit(压到容量上限) / expired(跑一次按天数过期的清理) / unpinned(清空未固定的)"""
        import variables as var

        mode = _payload().get('mode', 'limit')
        before = cache_store.summary()['total_bytes']
        if mode == 'limit':
            cache_store.enforce_size_limit()
        elif mode == 'expired':
            if var.cleaner is None:
                abort(503)
            var.cleaner.run_once()
        elif mode == 'unpinned':
            cache_store.clear_unpinned()
        else:
            abort(400)
        after = cache_store.summary()['total_bytes']
        log.info("web: %s ran cache cleanup (%s), freed %d bytes", _for_log(current_user_name()),
                 _for_log(mode), before - after)
        return jsonify({'freed': max(0, before - after)})

    @api.route('/save', methods=['POST'])
    @requires_auth
    def cache_save():
        _owner_only()
        item_id = _item_id()
        try:
            import web_context
            rel = cache_store.save_to_library(item_id, guild_id=web_context.guild_id(), user=current_user_name())
        except OSError as e:
            log.warning("web: could not save %s to library: %s", _for_log(item_id), e)
            return jsonify({'error': 'io'}), 500
        if rel is None:
            return jsonify({'error': 'incomplete'}), 409
        return jsonify({'path': rel})

    return api
