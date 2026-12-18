"""Discord Activity(Embedded App SDK 的 iframe)里的控制面板:登录换令牌、Bearer 鉴权、外部图片代理。

Activity 只是个遥控器:声音照旧由 bot 推进语音频道,iframe 里显示打开它的那个服务器的队列 / 搜索 / 控制。

登录流程(前端 webui/src/activity.ts):
  SDK authorize() 拿到 code → POST /api/activity/token {code, guild_id, channel_id}
  → 服务端用 client secret 换 Discord access token,读 /users/@me 和 /users/@me/guilds
  → 核对 SDK 给的服务器和语音频道(客户端说的不算:用户必须是这个服务器的成员,
     并且按 bot 网关的语音状态,此刻就在这个语音频道里)
  → 发我们自己的短期 Bearer 令牌(itsdangerous 签名 + 过期时间 + jti,可撤销),
     同时把 Discord access token 交回去给 SDK 的 authenticate() 用。
前端只把令牌放在内存里,每个 API 请求带 Authorization: Bearer <令牌>(iframe 里第三方 Cookie 不可靠)。

- 令牌是 Discord 登录:身份、bot 主人判断、按服务器的权限都和 /auth/discord/login 登录的一样
  (web_context 的规则),令牌里的服务器作为默认服务器,也一定在允许列表里(签发时核对过)。
- 撤销:单个令牌按 jti(登出 / 刷新时旧令牌作废),或一个 Discord 账号此前发的全部令牌。
  撤销记录存在设置库里,重启后照样有效;过期的记录顺手清掉。
- [webinterface] activity_enabled = False 时这些都不存在(接口 404,Bearer 一律不认)。
"""

import hashlib
import logging
import re
import secrets
import threading
import time
from collections import OrderedDict
from urllib.parse import urlparse

import requests
from flask import Blueprint, Response, abort, current_app, g, has_request_context, jsonify, request
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer

import util
import variables as var
import web_auth_discord
import web_security
from web_security import rate_limited

log = logging.getLogger("bot")

TOKEN_SALT = 'djbot-activity-token'
TOKEN_VERSION = 1
DEFAULT_TTL = 900
MIN_TTL = 60
MAX_TTL = 3600
REVOKED_SECTION = 'activity_revoked'            # jti -> 过期时间
REVOKED_USER_SECTION = 'activity_revoked_user'  # Discord user id -> 撤销时间(之前签发的都不认)
ACTIVITY_SCOPES = ('identify', 'guilds')

# Discord 打开 Activity 时 iframe 地址里带的参数
LAUNCH_PARAMS = ('frame_id', 'instance_id')


# =====================================================================
#  配置
# =====================================================================

def enabled():
    if var.config is None:
        return False
    try:
        on = var.config.getboolean('webinterface', 'activity_enabled', fallback=False)
    except ValueError:
        on = False
    return on and web_auth_discord.configured()


def token_ttl():
    try:
        ttl = var.config.getint('webinterface', 'activity_token_ttl', fallback=DEFAULT_TTL)
    except ValueError:
        ttl = DEFAULT_TTL
    return max(MIN_TTL, min(MAX_TTL, ttl))


def _serializer():
    return URLSafeTimedSerializer(current_app.secret_key, salt=TOKEN_SALT)


# =====================================================================
#  撤销
# =====================================================================

_revoked_lock = threading.Lock()
_revoked = {'db': None, 'jti': {}, 'user': {}, 'pruned_at': 0.0}
# 过期撤销记录最多这么久清一次(每次登出 / 续期都扫一遍表、删库太费)
PRUNE_INTERVAL = 300


def _revocations():
    """撤销表(内存一份,和设置库同步;换了库——测试——就重新读)。调用方持有 _revoked_lock。"""
    db = var.db
    if _revoked['db'] is not db:
        jti, user = {}, {}
        if db is not None:
            try:
                jti = {k: float(v) for k, v in db.items(REVOKED_SECTION)}
                user = {k: float(v) for k, v in db.items(REVOKED_USER_SECTION)}
            except Exception:
                log.warning("web: could not load revoked Activity tokens", exc_info=True)
        _revoked.update(db=db, jti=jti, user=user, pruned_at=0.0)
    return _revoked


def revoke(jti, expires_at):
    """作废一个令牌(到它本来的过期时间为止)。写库在锁外面做:别让每个 Bearer 请求的校验排队等磁盘。"""
    now = time.time()
    expires_at = float(expires_at)
    expired = []
    with _revoked_lock:
        table = _revocations()
        db = table['db']
        if expires_at >= now:
            table['jti'][jti] = expires_at
        if now - table['pruned_at'] >= PRUNE_INTERVAL:
            table['pruned_at'] = now
            expired = [k for k, exp in table['jti'].items() if exp < now]
            for old in expired:
                table['jti'].pop(old, None)
    if db is None:
        return
    try:
        if expires_at >= now:
            db.set(REVOKED_SECTION, jti, str(expires_at))
        for old in expired:
            db.remove_option(REVOKED_SECTION, old)
    except Exception:
        log.warning("web: could not persist revoked Activity token", exc_info=True)


def revoke_user(discord_id):
    """作废这个 Discord 账号到现在为止签发的所有 Activity 令牌,连同服务端存的 Discord 登录
    (不然他的网页会话还拿着同一份 token 接着用)。"""
    web_auth_discord.forget(discord_id)
    now = time.time()
    with _revoked_lock:
        table = _revocations()
        table['user'][str(discord_id)] = now
        db = table['db']
    if db is not None:
        db.set(REVOKED_USER_SECTION, str(discord_id), str(now))


def _is_revoked(claims):
    with _revoked_lock:
        table = _revocations()
        if claims['jti'] in table['jti']:
            return True
        since = table['user'].get(str(claims['u']['id']))
        return since is not None and claims['iat'] <= since


# =====================================================================
#  令牌
# =====================================================================

def issue(user, guild_id, channel_id):
    """签发令牌 → (令牌, 过期时间戳)。user 是 fetch_user() 的结果。"""
    now = time.time()
    claims = {
        'v': TOKEN_VERSION,
        'jti': secrets.token_urlsafe(16),
        'iat': now,
        'exp': now + token_ttl(),
        'u': {k: user.get(k) or '' for k in ('id', 'username', 'global_name', 'avatar')},
        'g': str(guild_id),
        'c': str(channel_id),
    }
    return _serializer().dumps(claims), claims['exp']


def verify(token):
    """令牌有效 → claims;签名不对 / 过期 / 已撤销 → None。"""
    if not token or len(token) > 4096:
        return None
    try:
        # max_age 和 exp 双保险:改小了 activity_token_ttl,已经发出去的长令牌也立刻按新的算
        claims = _serializer().loads(token, max_age=token_ttl())
    except SignatureExpired:
        return None
    except BadSignature:
        return None
    if not isinstance(claims, dict) or claims.get('v') != TOKEN_VERSION:
        return None
    try:
        if float(claims['exp']) < time.time() or not claims['u'].get('id') or not claims.get('g'):
            return None
    except (KeyError, TypeError, ValueError, AttributeError):
        return None
    if _is_revoked(claims):
        return None
    return claims


def bearer_token():
    header = request.headers.get('Authorization', '')
    scheme, _, value = header.partition(' ')
    if scheme.lower() != 'bearer':
        return None
    return value.strip() or None


def current_claims():
    """这个请求用的 Activity 令牌(已校验);不是 Bearer 登录返回 None。"""
    if not has_request_context():
        return None
    return getattr(g, 'activity_claims', None)


def current_guild_id():
    claims = current_claims()
    return claims['g'] if claims else None


def check_bearer():
    """requires_auth 一开头调用:
    - 没带 Bearer(或 Activity 没开)→ None,走原来的登录方式;
    - Bearer 有效 → True(身份已经挂在 g 上);
    - Bearer 无效 / 过期 / 撤销 → 401 JSON 响应。"""
    if not enabled():
        return None
    token = bearer_token()
    if token is None:
        return None
    claims = verify(token)
    if claims is None:
        return jsonify({'error': 'activity_token_invalid'}), 401
    g.activity_claims = claims
    # web_auth_discord.session_user() 看到这个就当成 Discord 登录
    g.activity_user = dict(claims['u'])
    return True


def serves_shell():
    """Activity 开着时,iframe 第一次打开页面还没有令牌:index.html(带着 Discord 的启动参数)和打包好的
    静态资源不用登录。里面没有数据,数据都在要令牌的 /api/ 后面。"""
    if not enabled():
        return False
    if request.path.startswith('/assets/'):
        return True
    return all(request.args.get(p) for p in LAUNCH_PARAMS)


# =====================================================================
#  核对 SDK 给的上下文
# =====================================================================

class Rejected(Exception):
    def __init__(self, error, status=403):
        super().__init__(error)
        self.error = error
        self.status = status


def _hub():
    return getattr(var, 'hub', None)


def voice_channel_of(guild_id, user_id):
    """按 bot 网关的语音状态,这个用户现在在哪个语音频道(字符串 id);不在语音里 / 查不到 → None。"""
    h = _hub()
    if h is not None:
        channel = h.voice_channel_of(guild_id, user_id)
        return str(channel) if channel else None
    link = getattr(getattr(var, 'bot', None), 'link', None)
    if link is None or str(getattr(link, 'guild_id', '')) != str(guild_id):
        return None
    try:
        user = link.users.get(int(user_id))
    except (TypeError, ValueError):
        return None
    channel = getattr(user, 'channel_id', None) if user is not None else None
    return str(channel) if channel else None


def is_member(guild_id, user_id, oauth_guilds):
    if any(gd['id'] == guild_id for gd in oauth_guilds):
        return True
    h = _hub()
    if h is not None:
        try:
            return bool(h.is_member(guild_id, user_id))
        except Exception:
            log.debug("web: is_member(%s, %s) failed", _for_log(guild_id), _for_log(user_id), exc_info=True)
    return False


def check_context(user_id, guild_id, channel_id, oauth_guilds):
    """guild / channel 是 SDK 在客户端给的,一律按服务端知道的核对;不对就抛 Rejected。
    返回令牌要绑的语音频道 id(这个人此刻所在的语音频道)。"""
    if guild_id not in web_auth_discord.bot_guild_ids():
        raise Rejected('guild_not_served')
    if not is_member(guild_id, user_id, oauth_guilds):
        raise Rejected('not_a_member')
    import web_context

    mine = next((gd for gd in oauth_guilds if gd['id'] == guild_id), None)
    if web_context.user_banned(user_id, guild_id, manage=web_auth_discord.can_manage(mine)):
        raise Rejected('user_banned')
    current = voice_channel_of(guild_id, user_id)
    if current is None:
        raise Rejected('not_in_voice_channel')
    if current == channel_id:
        return current
    # 从文字频道启动(聊天框的应用按钮、/launch):人在这个服务器的某个语音频道里就行,令牌绑到那个语音频道。
    # SDK 给的是另一个语音频道、别的服务器的频道或者查不到,都当成对不上。
    if channel_kind(guild_id, channel_id) == 'text':
        return current
    raise Rejected('not_in_voice_channel')


def channel_kind(guild_id, channel_id):
    """'voice'(语音 / 舞台)、'text'(这个服务器里的其他频道)或 None(查不到 / 不属于这个服务器)。
    只读 bot 网关的频道缓存,不发请求。"""
    client = getattr(getattr(_hub(), 'client', None), 'client', None)
    if client is None:
        return None
    try:
        channel = client.get_channel(int(channel_id))
    except (TypeError, ValueError):
        return None
    guild = getattr(channel, 'guild', None)
    if channel is None or guild is None or str(guild.id) != str(guild_id):
        return None
    import discord
    if isinstance(channel, (discord.VoiceChannel, discord.StageChannel)):
        return 'voice'
    return 'text'


def _for_log(value):
    return util.for_log(value)


def _snowflake(value):
    if not isinstance(value, (str, int)) or isinstance(value, bool):
        return None
    value = str(value).strip()
    return value if SNOWFLAKE_RE.fullmatch(value) else None


# Discord 的 OAuth code 是 30 位左右的字母数字;不像的不拿去换(换一次就是一次出站请求)
CODE_RE = re.compile(r'[A-Za-z0-9]{16,64}')
SNOWFLAKE_RE = re.compile(r'[1-9][0-9]{0,19}')


# =====================================================================
#  外部图片代理
# =====================================================================

# Activity 的 iframe 只能访问自己的域名(其他域名要在 Developer Portal 一个个登记 URL Mapping),
# 所以封面、头像、服务器图标都从这里转一道。只代理这些图床(主机名完全一致),防 SSRF。
IMAGE_HOSTS = (
    # YouTube 视频封面 / 频道头像
    'i.ytimg.com', 'i1.ytimg.com', 'i2.ytimg.com', 'i3.ytimg.com', 'i4.ytimg.com', 'i9.ytimg.com',
    'yt3.ggpht.com', 'yt3.googleusercontent.com', 'lh3.googleusercontent.com',
    # Bilibili 封面
    'i0.hdslb.com', 'i1.hdslb.com', 'i2.hdslb.com',
    # Discord 头像 / 服务器图标
    'cdn.discordapp.com', 'media.discordapp.net',
    # Spotify / SoundCloud 封面
    'i.scdn.co', 'i1.sndcdn.com',
)
IMAGE_TYPES = {'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'}
IMAGE_MAX_BYTES = 4 * 1024 * 1024
IMAGE_CACHE_MAX = 256
IMAGE_CACHE_TTL = 3600
IMAGE_TIMEOUT = 8

_image_lock = threading.Lock()
_image_cache = OrderedDict()  # url -> (取到的时间, content type, bytes)


def safe_image_url(url):
    """白名单里的 https 图片地址 → 重新拼好的地址(主机名取自 IMAGE_HOSTS 常量);不认 → None。"""
    try:
        parsed = urlparse(url or '')
        port = parsed.port
    except ValueError:
        return None
    if parsed.scheme != 'https' or not parsed.hostname or parsed.username or parsed.password:
        return None
    if port not in (None, 443):
        return None
    wanted = parsed.hostname.lower().rstrip('.')
    host = next((h for h in IMAGE_HOSTS if h == wanted), None)
    if host is None:
        return None
    path = parsed.path or '/'
    if not path.startswith('/') or any(c in path for c in '\r\n\\'):
        return None
    return f"https://{host}{path}" + (f"?{parsed.query}" if parsed.query else '')


def allowed_image_url(url):
    return safe_image_url(url) is not None


# 代理只取服务端自己发出去过的图片地址(搜索结果的封面……):请求里的 url 只用来查表,
# 真正去取的是登记时存下的那一份,所以没法让服务器去请求白名单图床上任意的路径。
KNOWN_IMAGES_MAX = 5000
_known_images = OrderedDict()  # sha256(前端拿到的地址) -> safe_image_url() 的结果


def _image_key(url):
    return hashlib.sha256((url or '').encode('utf-8', 'replace')).hexdigest()


def remember_images(urls):
    """登记要发给前端的外部图片地址(Activity 没开就不用记)。"""
    if not enabled():
        return
    with _image_lock:
        for url in urls:
            safe = safe_image_url(url) if url else None
            if safe is None:
                continue
            key = _image_key(url)
            _known_images[key] = safe
            _known_images.move_to_end(key)
        while len(_known_images) > KNOWN_IMAGES_MAX:
            _known_images.popitem(last=False)


def known_image(url):
    """登记过 → 当时存下的地址;没登记过 → None。"""
    with _image_lock:
        return _known_images.get(_image_key(url))


def _fetch_image(url):
    """url 必须是 safe_image_url() 的结果。"""
    with _image_lock:
        hit = _image_cache.get(url)
        if hit is not None and time.time() - hit[0] < IMAGE_CACHE_TTL:
            _image_cache.move_to_end(url)
            return hit[1], hit[2]
    try:
        # 不跟随重定向:跳到哪里都可能(包括内网),要跟就得再核对一次,图床基本不跳
        resp = requests.get(url, timeout=IMAGE_TIMEOUT, stream=True, allow_redirects=False,
                            headers={'User-Agent': 'Discord-DJBot image proxy'})
    except requests.RequestException as e:
        log.debug("web: image proxy failed for %s: %s", _for_log(url), e)
        return None
    try:
        ctype = (resp.headers.get('Content-Type') or '').split(';')[0].strip().lower()
        if resp.status_code != 200 or ctype not in IMAGE_TYPES:
            return None
        data = b''
        for chunk in resp.iter_content(64 * 1024):
            data += chunk
            if len(data) > IMAGE_MAX_BYTES:
                return None
    except requests.RequestException:
        return None
    finally:
        resp.close()
    with _image_lock:
        _image_cache[url] = (time.time(), ctype, data)
        _image_cache.move_to_end(url)
        while len(_image_cache) > IMAGE_CACHE_MAX:
            _image_cache.popitem(last=False)
    return ctype, data


# =====================================================================
#  路由
# =====================================================================

def _error(error, status):
    return jsonify({'error': error}), status


def create_blueprint(requires_auth):
    api = Blueprint('activity', __name__, url_prefix='/api')

    @api.route('/activity/config', methods=['GET'])
    def activity_config():
        """前端初始化 SDK 要 client id(公开信息)。Activity 没开 → enabled false。"""
        if not enabled():
            return jsonify({'enabled': False})
        return jsonify({'enabled': True, 'client_id': web_auth_discord.client_id(),
                        'scopes': list(ACTIVITY_SCOPES), 'token_ttl': token_ttl()})

    def _failed():
        # 只数失败的换令牌:大家共用 Discord 代理的 IP,成功的不该把别人挤出去
        web_security.check('activity_token_fail')

    @api.route('/activity/token', methods=['POST'])
    @rate_limited('activity_token_fail', record=False)
    def activity_token():
        if not enabled():
            return _error('activity_disabled', 404)
        body = request.get_json(silent=True)
        if not isinstance(body, dict):
            body = {}
        code = body.get('code')
        guild_id = _snowflake(body.get('guild_id'))
        channel_id = _snowflake(body.get('channel_id'))
        if not isinstance(code, str) or not CODE_RE.fullmatch(code):
            return _error('code_required', 400)
        if guild_id is None or channel_id is None:
            # 私信 / 群组里打开的 Activity 没有服务器,bot 没法在那里放歌
            return _error('guild_required', 400)
        if guild_id not in web_auth_discord.bot_guild_ids():
            _failed()
            return _error('guild_not_served', 403)
        try:
            token = web_auth_discord.exchange_activity_code(code)
            user = web_auth_discord.fetch_user(token['access_token'])
            wait = web_security.check('activity_login', key=web_auth_discord.discord_key(user['id']))
            if wait:
                return web_security.too_many(wait)
            guilds = web_auth_discord.fetch_guilds(token['access_token'])
        except web_auth_discord.DiscordError as e:
            log.warning("web: Activity login failed: %s", _for_log(e))
            if e.status in (400, 401):
                _failed()
                return _error('discord_auth_failed', 401)
            return _error('discord_unavailable', 502)
        try:
            voice_id = check_context(user['id'], guild_id, channel_id, guilds)
        except Rejected as e:
            # 不记进按 IP 的失败桶:换令牌已经成功、人是真的,只是不在语音频道等;
            # 大家共用 Discord 代理的 IP,记进去会把别人一起锁住(按人的 activity_login 已经限过了)
            log.info("web: Activity login of discord:%s for %s/%s refused: %s",
                     _for_log(user['id']), _for_log(guild_id), _for_log(channel_id), e.error)
            return _error(e.error, e.status)

        identity = web_auth_discord._link_on_login(user)
        web_auth_discord._store(user['id'], token=token, guilds=guilds)
        # 从文字频道启动时,令牌绑的是这个人所在的语音频道(离开它,刷新就会被拒)
        channel_id = voice_id
        ours, expires_at = issue(user, guild_id, channel_id)
        log.info("web: %s (discord:%s) opened the Activity in %s/%s as %s",
                 _for_log(web_auth_discord.display_name(user)), _for_log(user['id']),
                 _for_log(guild_id), _for_log(channel_id), _for_log(identity))
        return jsonify({
            'token': ours,
            'expires_at': expires_at,
            'expires_in': int(expires_at - time.time()),
            'guild_id': guild_id,
            'channel_id': channel_id,
            # SDK 的 authenticate() 要 Discord 的 access token
            'access_token': token['access_token'],
            'user': user,
        })

    @api.route('/activity/refresh', methods=['POST'])
    @requires_auth
    @rate_limited('activity_refresh')
    def activity_refresh():
        """换一个新令牌(旧的作废)。重新核对语音频道:人已经离开了就不续。"""
        claims = current_claims()
        if claims is None:
            return _error('activity_token_required', 401)
        user = claims['u']
        guilds = web_auth_discord.discord_guilds()
        try:
            check_context(user['id'], claims['g'], claims['c'], guilds)
        except Rejected as e:
            revoke(claims['jti'], claims['exp'])
            return _error(e.error, e.status)
        ours, expires_at = issue(user, claims['g'], claims['c'])
        revoke(claims['jti'], claims['exp'])
        return jsonify({'token': ours, 'expires_at': expires_at,
                        'expires_in': int(expires_at - time.time()),
                        'guild_id': claims['g'], 'channel_id': claims['c']})

    @api.route('/activity/logout', methods=['POST'])
    @requires_auth
    @rate_limited('activity_refresh')
    def activity_logout():
        claims = current_claims()
        if claims is None:
            return _error('activity_token_required', 401)
        revoke(claims['jti'], claims['exp'])
        return jsonify({'ok': True})

    @api.route('/thumbnail/external', methods=['GET'])
    @requires_auth
    @rate_limited('image_proxy')
    def external_thumbnail():
        wanted = request.args.get('url', '')
        if not allowed_image_url(wanted):
            abort(400)
        url = known_image(wanted)
        if url is None:
            abort(404)  # 不是我们发出去的地址(或者重启后表空了,前端重新搜索就有)
        result = _fetch_image(url)
        if result is None:
            abort(404)
        ctype, data = result
        return Response(data, mimetype=ctype, headers={
            'Cache-Control': 'private, max-age=86400',
            'X-Content-Type-Options': 'nosniff',
        })

    return api

