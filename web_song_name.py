"""/api/library/<id>/name: what a song is called in this server, and changing it (media/song_name.py).

Built for strangers on the other end:
- who: a member of the selected server (web_context.guild_id(): not banned) with a real identity
  (web_users._owner(); Guest gets 403). Managers get nothing extra. The song must be one this
  server can see: in its library, in its queue, or merged into another song here.
- how often: RULES['song_name'] (per identity and per server), counted only once the request is
  allowed to change something, so a Guest cannot use up the server's quota.
- what: typed text goes through media/user_text.clean(); a bad value is a 400, never silently cut.
- ids: anything but 32 lowercase hex is a 404 before it reaches the database or a path.
- every error is JSON: the panel parses all of them.
"""

import logging
from functools import wraps

from flask import Blueprint, abort, jsonify, make_response
from werkzeug.exceptions import HTTPException

import variables as var
import web_context
import web_users
from bot import library_scope
from media import song_name, user_text
from util import for_log
from web_security import json_body, rate_limited

log = logging.getLogger("bot")

ACTIONS = ('raw', 'manual', 'undo', 'split')
_ERRORS = {400: 'bad_request', 401: 'login_required', 403: 'forbidden', 404: 'not_found',
           405: 'method_not_allowed', 413: 'too_large'}


def _fail(status, error, **extra):
    abort(make_response(jsonify({'error': error, **extra}), status))


def _row(item_id):
    db = getattr(var, 'music_db', None)
    return db.query_music_by_id(item_id) if db is not None else None


def _queued(item_id):
    try:
        wrappers = list(web_context.playlist())
    except HTTPException:
        raise
    except Exception:
        return None
    return next((w for w in wrappers if getattr(w, 'id', None) == item_id), None)


def _in_library(item_id, row, guild_id):
    import web_library
    scoped = library_scope.scoped_guild(guild_id)
    return (row is not None and row.get('type') in web_library.visible_types(scoped)
            and library_scope.in_scope(item_id, guild_id))


def _song(item_id):
    """(guild id, the song as shown.() reads it) for a song this server may see; 404 otherwise."""
    if not song_name.valid_id(item_id):
        _fail(404, 'not_found')
    guild_id = web_context.guild_id()
    row = _row(item_id)
    wrapper = _queued(item_id)
    if wrapper is None and not _in_library(item_id, row, guild_id) \
            and song_name.merged_into(guild_id, item_id) is None:
        _fail(404, 'not_found')
    cache = getattr(var, 'cache', None)
    cached = cache.get(item_id) if cache is not None else None
    obj = cached or wrapper or row or {'id': item_id}
    return guild_id, obj


def _can_edit():
    ident = web_users.current_identity()
    return bool(ident.key) and var.user_db is not None


def name_payload(guild_id, item_id, obj):
    shown = song_name.shown(obj, guild_id)
    fix = song_name.fix_of(guild_id, item_id)
    same_as = None
    target = song_name.merged_into(guild_id, item_id)
    if target:
        same_as = {'id': target, 'name': song_name.shown(_row(target) or {'id': target}, guild_id).title}
    merged = [{'id': m.get('id'), 'raw_title': m.get('raw_title'), 'since': m.get('since')}
              for m in song_name.merged_list(guild_id, item_id)]
    return {
        'id': item_id,
        'shown': {'title': shown.title, 'artist': shown.artist},
        'raw_title': shown.raw_title,
        'recognised': song_name.recognised(obj),
        'fix': None if fix is None else {'kind': fix.kind, 'title': fix.track, 'artist': fix.artist,
                                         'by': fix.set_by_name, 'at': fix.set_at},
        'same_as': same_as,
        'merged': merged,
        'can_edit': _can_edit(),
        'limits': dict(user_text.LIMITS),
    }


def _editor(f):
    """Member of the server and a real identity, checked before the rate limit counts anything."""
    @wraps(f)
    def wrapper(*args, **kwargs):
        web_context.guild_id()
        ident = web_users.current_identity()
        if not ident.key or var.user_db is None:
            _fail(403, 'login_required')
        return f(*args, **kwargs)
    return wrapper


def _text(body, field, default=None):
    try:
        return user_text.clean(body.get(field, default), field)
    except user_text.Invalid as e:
        _fail(400, 'name_invalid', field=e.field, reason=e.reason)


def _split(guild_id, item_id, body, user_id, user_name):
    module = song_name.same_song()
    other = body.get('other')
    if other is None:
        if module is None or song_name.merged_into(guild_id, item_id) is None:
            _fail(409, 'not_merged')
        module.split(guild_id, item_id, user_id, user_name)
        song_name.log_split(guild_id, item_id, user_id, user_name)
        return
    if not song_name.valid_id(other):
        _fail(400, 'bad_request')
    merged = {m.get('id') for m in song_name.merged_list(guild_id, item_id)}
    if module is None or other not in merged:
        _fail(409, 'not_merged')
    module.split(guild_id, other, user_id, user_name)
    song_name.log_split(guild_id, item_id, user_id, user_name, other=other)


def create_blueprint(requires_auth):
    api = Blueprint('song_name', __name__, url_prefix='/api/library')

    @api.errorhandler(HTTPException)
    def _json_error(e):
        if e.response is not None:
            return e.response
        resp = jsonify({'error': _ERRORS.get(e.code, 'error')})
        resp.status_code = e.code
        return resp

    @api.route('/<item_id>/name', methods=['GET'])
    @requires_auth
    def get_name(item_id):
        guild_id, obj = _song(item_id)
        return jsonify(name_payload(guild_id, item_id, obj))

    @api.route('/<item_id>/name', methods=['POST'])
    @requires_auth
    @_editor
    @rate_limited('song_name')
    def set_name(item_id):
        guild_id, obj = _song(item_id)
        body = json_body()
        action = body.get('action')
        if action not in ACTIONS:
            _fail(400, 'bad_request')
        ident = web_users.current_identity()
        user_id, user_name = ident.key, ident.display_name
        if action == 'manual':
            title = _text(body, 'title')
            artist = _text(body, 'artist', '')
            song_name.set_manual(guild_id, obj, title, artist, user_id, user_name)
        elif action == 'raw':
            song_name.set_raw(guild_id, obj, user_id, user_name)
        elif action == 'undo':
            song_name.undo(guild_id, obj, user_id, user_name)
        else:
            _split(guild_id, item_id, body, user_id, user_name)
        log.info("web: song name %s on %s by %s", for_log(action), for_log(item_id), for_log(user_name))
        import web_api
        return jsonify({'name': name_payload(guild_id, item_id, obj), 'status': web_api.status_payload()})

    return api
