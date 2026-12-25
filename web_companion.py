"""跟着电脑放歌:Windows 小程序(companion/)把电脑上音乐软件正在放的歌报上来,bot 在这个人所在的
语音频道里放同一首;那边暂停 / 继续,这边也暂停 / 继续。

配对(RFC 8252 的本机回环方式,令牌只会回到发起配对的那台电脑):
  小程序在 127.0.0.1 随机端口上等着,打开浏览器到 /companion?port=&state=&device=
  → 用 Discord 登录后点「允许」(POST /api/companion/approve,同站表单)
  → 303 跳回 http://127.0.0.1:<port>/callback?code=<一次性码>&state=
  → 小程序拿码换长期令牌(POST /api/companion/token)。
  别人把配对链接发给你骗你点「允许」也没用:码只会交给你自己电脑上的那个端口。

令牌:随机 32 字节,库里只存 sha256(设置库 companion_token 段),对应一个 Discord 账号。
在 /companion 页面能看到、断开自己的电脑;小程序「退出登录」也会作废它。

每次上报(POST /api/companion/now-playing,Authorization: Bearer <令牌>):
- 按 bot 网关的语音状态找这个人在哪个服务器的哪个语音频道;不在语音里就什么都不做;
- 被封禁(user_ban,规则同斜杠命令)→ 拒绝;
- bot 在这个服务器的别的频道陪着别人 → 不抢过来;没人 / 不在语音里 → 过去;
- 换歌了(歌手 + 歌名变了)且在播放:搜到链接,插到当前曲后面立刻放(中途开始的从同一位置放);
- 同一首:跟着暂停 / 继续。队列里当前这首不是同步过来的那首(有人切歌了)就不管。
搜索和下载在后台线程里做,接口马上返回;结果在下一次上报的响应里。
"""

import hashlib
import json
import logging
import re
import secrets
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlencode

from flask import Blueprint, abort, jsonify, make_response, redirect, render_template, request

import media.playlist
import variables as var
import web_activity
import web_context
import web_security
from bot.discord_users import Requester
from constants import tr_web
from media import track_match
from media.cache import get_cached_wrapper_from_scrap
from util import for_log as _for_log

log = logging.getLogger("bot")

TOKEN_SECTION = 'companion_token'   # sha256(令牌) -> json {u, user, device, created, used}
CODE_TTL = 300
TOUCH_EVERY = 3600                  # 最近使用时间最多一小时写一次库
MAX_TEXT = 300
# 从中途开始同步(打开小程序时歌已经放了一会儿)才从同一位置放;刚开头的从头放
RESUME_FROM = 10

STATE_RE = re.compile(r'[A-Za-z0-9_-]{16,128}')
DEVICE_MAX = 64

_codes_lock = threading.Lock()
_codes = {}  # sha256(码) -> {'u', 'user', 'device', 'port', 'expires'}


def _hash(value):
    return hashlib.sha256(value.encode('utf-8')).hexdigest()


def _clean_text(value, limit=MAX_TEXT):
    if not isinstance(value, str):
        return ''
    value = ''.join(ch for ch in value if ch.isprintable())
    return value.strip()[:limit]


# =====================================================================
#  令牌
# =====================================================================

def _records():
    """{hash: record}。坏掉的记录跳过。"""
    out = {}
    if var.db is None:
        return out
    try:
        rows = var.db.items(TOKEN_SECTION)
    except Exception:
        return out
    for key, raw in rows:
        try:
            record = json.loads(raw)
        except (TypeError, ValueError):
            continue
        if isinstance(record, dict) and record.get('u'):
            out[key] = record
    return out


def issue_token(discord_id, user_name, device):
    token = secrets.token_urlsafe(32)
    now = time.time()
    record = {'u': str(discord_id), 'user': user_name, 'device': device, 'created': now, 'used': now}
    var.db.set(TOKEN_SECTION, _hash(token), json.dumps(record, ensure_ascii=False))
    return token


def lookup_token(token):
    """有效令牌 → (hash, record);否则 None。"""
    if not token or len(token) > 256 or var.db is None:
        return None
    key = _hash(token)
    raw = var.db.get(TOKEN_SECTION, key, fallback=None)
    if raw is None:
        return None
    try:
        record = json.loads(raw)
    except (TypeError, ValueError):
        return None
    if not isinstance(record, dict) or not record.get('u'):
        return None
    if time.time() - float(record.get('used') or 0) > TOUCH_EVERY:
        record['used'] = time.time()
        try:
            var.db.set(TOKEN_SECTION, key, json.dumps(record, ensure_ascii=False))
        except Exception:
            log.debug("companion: could not record token use", exc_info=True)
    return key, record


def revoke(key):
    if var.db is not None:
        var.db.remove_option(TOKEN_SECTION, key)


def devices_of(discord_id):
    """这个 Discord 账号连着的电脑:[{id, device, created, used}],新的在前。id 是 hash 的前 16 位。"""
    rows = [{'id': key[:16], 'device': r.get('device') or '', 'created': r.get('created') or 0,
             'used': r.get('used') or 0,
             'used_text': time.strftime('%Y-%m-%d', time.localtime(float(r.get('used') or 0)))}
            for key, r in _records().items() if r.get('u') == str(discord_id)]
    return sorted(rows, key=lambda r: -r['created'])


def revoke_device(discord_id, short_id):
    for key, record in _records().items():
        if key[:16] == short_id and record.get('u') == str(discord_id):
            revoke(key)
            return True
    return False


def new_code(discord_id, user_name, device, port):
    code = secrets.token_urlsafe(24)
    now = time.time()
    with _codes_lock:
        for old in [k for k, v in _codes.items() if v['expires'] < now]:
            del _codes[old]
        _codes[_hash(code)] = {'u': str(discord_id), 'user': user_name, 'device': device,
                               'port': port, 'expires': now + CODE_TTL}
    return code


def take_code(code):
    """一次性:取到就删。过期 / 不认识 → None。"""
    if not isinstance(code, str) or not 16 <= len(code) <= 128:
        return None
    with _codes_lock:
        entry = _codes.pop(_hash(code), None)
    if entry is None or entry['expires'] < time.time():
        return None
    return entry


# =====================================================================
#  跟着放
# =====================================================================

class _Follow:
    def __init__(self):
        self.lock = threading.Lock()       # 只护 generation,上报接口要马上拿到
        self.work_lock = threading.Lock()  # 一个人的同步一次只做一个(搜索可能要好几秒)
        self.generation = 0
        self.key = None       # 正在同步的歌(歌手, 歌名),规范化过
        self.item_id = None   # 它在队列里的条目 id
        self.guild_id = None
        self.result = {'status': 'idle'}


_follow_lock = threading.Lock()
_follows = {}  # Discord id -> _Follow
_pool = ThreadPoolExecutor(max_workers=4, thread_name_prefix='companion')


def _follow_for(discord_id):
    with _follow_lock:
        state = _follows.get(discord_id)
        if state is None:
            state = _follows[discord_id] = _Follow()
        return state


def find_voice(discord_id):
    """这个人现在在哪个语音频道:(服务器 id, 频道 id) 或 None。"""
    hub = web_context.hub()
    if hub is not None:
        guild_ids = hub.guild_ids()
    else:
        bot = getattr(var, 'bot', None)
        guild_ids = [str(getattr(bot, 'guild_id', '') or '')]
    for gid in guild_ids:
        cid = web_activity.voice_channel_of(gid, discord_id)
        if cid:
            return str(gid), cid
    return None


def _session(guild_id):
    hub = web_context.hub()
    if hub is None:
        return getattr(var, 'bot', None)
    return hub.session_for(guild_id, create=True)


def _guild_name(guild_id):
    hub = web_context.hub()
    info = hub.guild_info(guild_id) if hub is not None else None
    return (info or {}).get('name') or ''


def _busy_elsewhere(session, channel_id, discord_id):
    """bot 在这个服务器别的语音频道里,而且那里有人在听。"""
    mine = session.my_channel_id()
    if mine is None or str(mine) == str(channel_id):
        return False
    listeners = session.humans_by_channel().get(mine) or []
    return any(str(getattr(u, 'id', '')) != str(discord_id) for u in listeners)


def report(discord_id, user_name, track):
    """处理一次上报,马上返回这个人的同步状态(搜索 / 下载在后台做,结果在之后的响应里)。"""
    state = _follow_for(discord_id)
    where = find_voice(discord_id)
    if where is None:
        state.result = {'status': 'not_in_voice'}
        return state.result
    guild_id, channel_id = where
    if web_context.user_banned(discord_id, guild_id):
        state.result = {'status': 'banned'}
        return state.result
    with state.lock:
        state.generation += 1
        generation = state.generation
    try:
        _pool.submit(_apply, state, generation, discord_id, user_name, guild_id, channel_id, track)
    except RuntimeError:
        return {'status': 'unavailable'}
    return state.result


def _apply(state, generation, discord_id, user_name, guild_id, channel_id, track):
    with state.work_lock:
        if generation != state.generation:
            return  # 已经有更新的上报
        try:
            state.result = _sync(state, generation, discord_id, user_name, guild_id, channel_id, track)
        except Exception:
            log.exception("companion: sync for discord:%s failed", _for_log(discord_id))
            state.result = {'status': 'error'}


def _sync(state, generation, discord_id, user_name, guild_id, channel_id, track):
    session = _session(guild_id)
    if session is None:
        return {'status': 'unavailable'}
    where = {'guild': _guild_name(guild_id), 'channel': session.channel_display_name(int(channel_id))
             if str(channel_id).isdigit() else ''}
    if _busy_elsewhere(session, channel_id, discord_id):
        return dict(where, status='busy_elsewhere')
    if session.my_channel_id() is None or str(session.my_channel_id()) != str(channel_id):
        if not session.move_to_channel(int(channel_id), f'following discord:{discord_id}'):
            return dict(where, status='cannot_join')

    key = (track_match.normalize(track['artist']), track_match.normalize(track['title']))
    playlist = session.playlist
    if key != state.key or state.guild_id != guild_id:
        if not track['playing']:
            # 选了新歌但没在放:等它真的放起来再搬过来
            return dict(where, status='paused')
        url = track_match.resolve(track['title'], track['artist'], track['duration'])
        if generation != state.generation:
            return state.result
        if not url:
            state.key, state.item_id, state.guild_id = key, None, guild_id
            return dict(where, status='no_match', title=track['title'])
        wrapper = get_cached_wrapper_from_scrap(type='url', url=url,
                                                user=Requester(user_name, discord_id, from_panel=True))
        index = max(playlist.current_index + 1, 0) if len(playlist) else 0
        try:
            playlist.insert(index, wrapper)
        except media.playlist.QueueFullError:
            return dict(where, status='queue_full')
        start_at = 0
        if track['position'] >= RESUME_FROM and track['duration'] and \
                track['position'] < track['duration'] - RESUME_FROM:
            start_at = track['position'] + max(0.0, time.time() - track['received'])
        session.play(index, start_at)
        state.key, state.item_id, state.guild_id = key, wrapper.id, guild_id
        log.info("companion: discord:%s plays %s in %s/%s", _for_log(discord_id),
                 _for_log(url), _for_log(guild_id), _for_log(channel_id))
        return dict(where, status='playing', title=track['title'])

    current = playlist.current_item() if len(playlist) else None
    if not current or current.id != state.item_id:
        return dict(where, status='overridden', title=track['title'])
    if track['playing'] and session.is_pause:
        session.resume()
    elif not track['playing'] and not session.is_pause:
        session.pause()
    return dict(where, status='playing' if track['playing'] else 'paused', title=track['title'])


def parse_track(body):
    """上报的 JSON → 规整过的 dict;缺歌名 → None。"""
    if not isinstance(body, dict):
        return None
    title = _clean_text(body.get('title'))
    if not title:
        return None

    def number(name):
        try:
            value = float(body.get(name) or 0)
        except (TypeError, ValueError):
            return 0.0
        return value if 0 <= value < 24 * 3600 else 0.0

    return {
        'title': title,
        'artist': _clean_text(body.get('artist')),
        'album': _clean_text(body.get('album')),
        'duration': number('duration'),
        'position': number('position'),
        'playing': body.get('playing') is True,
        'app': _clean_text(body.get('app'), 100),
        'received': time.time(),
    }


# =====================================================================
#  路由
# =====================================================================

def _error(error, status):
    return jsonify({'error': error}), status


def _bearer_record():
    found = lookup_token(web_activity.bearer_token())
    if found is None:
        abort(make_response(jsonify({'error': 'companion_token_invalid'}), 401))
    return found


def _port(raw):
    try:
        port = int(raw)
    except (TypeError, ValueError):
        return None
    return port if 1024 <= port <= 65535 else None


def _page_strings():
    keys = ('companion_title', 'companion_pair_message', 'companion_allow', 'companion_devices',
            'companion_none', 'companion_disconnect', 'companion_last_used', 'companion_bad_link',
            'companion_needs_discord', 'companion_help')
    return {k: tr_web(k) for k in keys}


def _identity():
    from web_users import current_identity
    ident = current_identity()
    return ident, web_context.linked_discord_id(ident)


def create_blueprint(requires_auth):
    bp = Blueprint('companion', __name__)

    @bp.route('/companion', methods=['GET'])
    @requires_auth
    def companion_page():
        ident, discord_id = _identity()
        strings = _page_strings()
        lang = (var.language or 'en').split('_')[0]
        if not discord_id:
            return render_template('companion.html', lang=lang, s=strings, error=strings['companion_needs_discord'],
                                   devices=[], pair=None), 403
        pair = None
        if request.args.get('port') or request.args.get('state'):
            port = _port(request.args.get('port'))
            state = request.args.get('state') or ''
            device = _clean_text(request.args.get('device'), DEVICE_MAX) or 'Windows'
            if port is None or not STATE_RE.fullmatch(state):
                return render_template('companion.html', lang=lang, s=strings, error=strings['companion_bad_link'],
                                       devices=devices_of(discord_id), pair=None), 400
            pair = {'port': port, 'state': state, 'device': device,
                    'message': tr_web('companion_pair_message', device=device)}
        resp = make_response(render_template('companion.html', lang=lang, s=strings, error=None,
                                             devices=devices_of(discord_id), pair=pair))
        if pair is not None:
            # 「允许」之后跳回小程序的本机端口:表单的去向要放行这个地址(其余照旧只许本站)
            csp = web_security.content_security_policy().replace(
                "form-action 'self'", f"form-action 'self' http://127.0.0.1:{pair['port']}")
            resp.headers['Content-Security-Policy'] = csp
        resp.headers['Cache-Control'] = 'no-store, no-transform'
        return resp

    @bp.route('/api/companion/approve', methods=['POST'])
    @requires_auth
    def companion_approve():
        ident, discord_id = _identity()
        if not discord_id:
            return _error('discord_required', 403)
        port = _port(request.form.get('port'))
        state = request.form.get('state') or ''
        device = _clean_text(request.form.get('device'), DEVICE_MAX) or 'Windows'
        if port is None or not STATE_RE.fullmatch(state):
            return _error('bad_request', 400)
        code = new_code(discord_id, ident.display_name, device, port)
        log.info("companion: discord:%s approved %s", _for_log(discord_id), _for_log(device))
        return redirect(f"http://127.0.0.1:{port}/callback?" + urlencode({'code': code, 'state': state}), 303)

    @bp.route('/api/companion/revoke', methods=['POST'])
    @requires_auth
    def companion_revoke():
        _ident, discord_id = _identity()
        if not discord_id:
            return _error('discord_required', 403)
        revoke_device(discord_id, (request.form.get('id') or '')[:16])
        return redirect(request.script_root + '/companion', 303)

    @bp.route('/api/companion/token', methods=['POST'])
    def companion_token():
        wait = web_security.check('companion_code', record=False)
        if wait:
            return web_security.too_many(wait)
        body = request.get_json(silent=True) or {}
        entry = take_code(body.get('code') if isinstance(body, dict) else None)
        if entry is None:
            web_security.check('companion_code')
            return _error('code_invalid', 400)
        token = issue_token(entry['u'], entry['user'], entry['device'])
        return jsonify({'token': token, 'user': entry['user']})

    @bp.route('/api/companion/now-playing', methods=['POST'])
    def companion_now_playing():
        key, record = _bearer_record()
        wait = web_security.check('companion', key=f"companion:{record['u']}")
        if wait:
            return web_security.too_many(wait)
        body = request.get_json(silent=True)
        track = parse_track(body)
        if track is None:
            return _error('title_required', 400)
        return jsonify(report(record['u'], record.get('user') or 'Discord', track))

    @bp.route('/api/companion/status', methods=['GET'])
    def companion_status():
        _key, record = _bearer_record()
        return jsonify(_follow_for(record['u']).result)

    @bp.route('/api/companion/logout', methods=['POST'])
    def companion_logout():
        key, _record = _bearer_record()
        revoke(key)
        return jsonify({'ok': True})

    return bp
