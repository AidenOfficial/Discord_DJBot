#!/usr/bin/python3
# coding=utf-8

import hashlib
import hmac
import html
import magic
import os
import io
import sys
import variables as var
import re
from urllib.parse import urlparse, urljoin
import ipaddress
import socket
import subprocess as sp
import logging
import requests

from constants import tr_cli as tr

log = logging.getLogger("bot")


def solve_filepath(path):
    if not path:
        return ''

    if os.path.isabs(path):
        return path
    elif os.path.exists(path):
        return path
    else:
        mydir = os.path.dirname(os.path.realpath(__file__))
        return mydir + '/' + path


# 控制字符(换行之外)、DEL、NEL、行分隔符、段分隔符:都换成空格
_LOG_BREAKS = {code: ' ' for code in [*range(0x20), 0x7f, 0x85, 0x2028, 0x2029] if code != 0x0a}


def for_log(value):
    """写进日志的外部值:换行和其他控制字符都换成空格,防止伪造日志行。
    最后一步必须是字面的 .replace('\\n', ...):CodeQL 的 py/log-injection 只认这种写法。"""
    return str(value).translate(_LOG_BREAKS).replace('\n', ' ')


def host_of(url):
    """链接的主机名(小写);没有 http(s):// 开头、解析不了的是空串。"""
    try:
        return (urlparse(url).hostname or '').lower()
    except ValueError:
        return ''


def host_is(host, *domains):
    """host 是 domains 之一或它们的子域名。判断链接是哪个网站一律走这里:在整条链接里找域名会认错
    evil.example/?u=youtube.com,只用 endswith 会认错 evilyoutube.com。"""
    return any(host == d or host.endswith('.' + d) for d in domains)


def path_inside(base, name):
    """base 目录下名为 name 的路径;规整后跑出 base(../、绝对路径等)就返回 None。
    name 来自请求或数据库时,拼路径一律走这里,不要直接 os.path.join。"""
    base = os.path.normpath(os.path.abspath(base))
    full = os.path.normpath(os.path.join(base, name))
    if not full.startswith(base.rstrip(os.sep) + os.sep):
        return None
    return full


def get_recursive_file_list_sorted(path):
    filelist = []
    for root, dirs, files in os.walk(path, topdown=True, onerror=None, followlinks=True):
        relroot = root.replace(path, '', 1)
        if relroot != '' and relroot in var.config.get('bot', 'ignored_folders'):
            continue
        for file in files:
            if file in var.config.get('bot', 'ignored_files'):
                continue

            fullpath = os.path.join(path, relroot, file)
            if not os.access(fullpath, os.R_OK):
                continue

            try:
                mime = magic.from_file(fullpath, mime=True)
                if 'audio' in mime or 'audio' in magic.from_file(fullpath).lower() or 'video' in mime:
                    filelist.append(os.path.join(relroot, file))
            except:
                pass

    filelist.sort()
    return filelist


# yt-dlp / spotdl 跟着 B 站、YouTube 改版频繁更新;与 entrypoint.sh 的 BAM_UPDATE_ON_START 升级同一组包
EXTRACTOR_PACKAGES = ('yt-dlp', 'spotdl')


def upgrade_extractors():
    """用当前解释器的 pip 升级 yt-dlp / spotdl,返回给管理员看的结果文本(HTML)。

    已加载的模块不会被替换,新版本要重启 bot 才生效。
    """
    log.info(f"update: upgrading {', '.join(EXTRACTOR_PACKAGES)} via pip")
    try:
        out = sp.run([sys.executable, '-m', 'pip', 'install', '--upgrade', *EXTRACTOR_PACKAGES],
                     capture_output=True, text=True, timeout=600)
    except (OSError, sp.TimeoutExpired) as e:
        log.error(f"update: pip failed to run: {e}")
        return tr('update_failed', error=html.escape(str(e)))
    if out.returncode != 0:
        log.error(f"update: pip exited with {out.returncode}:\n{out.stderr[-2000:]}")
        return tr('update_failed_log', code=out.returncode)
    log.debug(out.stdout)
    installed = [line.split('Successfully installed', 1)[1].strip()
                 for line in out.stdout.splitlines() if 'Successfully installed' in line]
    if installed:
        return tr('update_done', packages=html.escape(installed[-1]))
    return tr('update_current', packages=' / '.join(EXTRACTOR_PACKAGES))


def get_url_from_input(string):
    string = string.strip()[:4096]
    if not (string.startswith("http") or string.startswith("HTTP")):
        res = re.search('href="(.+?)"', string, flags=re.IGNORECASE)
        if res:
            string = res.group(1)
        else:
            return ""

    match = re.search(r"(http|https)://([^/]*)/(\S*)", string, flags=re.IGNORECASE)
    if match:
        url = match[1].lower() + "://" + match[2].lower() + "/" + match[3]
        # https://github.com/mumble-voip/mumble/issues/4999
        return html.unescape(url)
    else:
        return ""


def ip_is_public(ip):
    """公网地址才算:内网 / 本机 / 链路本地(169.254,云的元数据接口)/ CGNAT(100.64/10,Tailscale)/
    保留 / 组播 / 文档地址都不算。IPv4 映射的 IPv6(::ffff:10.0.0.1)按里面的 IPv4 判断。"""
    try:
        ip = ipaddress.ip_address(str(ip).split('%', 1)[0])
    except ValueError:
        return False
    if ip.version == 6 and ip.ipv4_mapped is not None:
        ip = ip.ipv4_mapped
    return ip.is_global and not (ip.is_multicast or ip.is_reserved or ip.is_unspecified)


# [bot] private_network_allow 里放行的内网网段(bot.egress.install 填),入口检查和连接守卫共用
private_network_allow = []


def ip_is_allowed(ip):
    """可以连:公网地址,或在放行的内网网段里。"""
    if ip_is_public(ip):
        return True
    try:
        addr = ipaddress.ip_address(str(ip).split('%', 1)[0])
    except ValueError:
        return False
    if addr.version == 6 and addr.ipv4_mapped is not None:
        addr = addr.ipv4_mapped
    return any(addr.version == net.version and addr in net for net in private_network_allow)


def is_public_url(url):
    # Reject URLs whose host resolves to a private / loopback / link-local /
    # reserved address, so untrusted chat input can't make the bot probe the
    # local network (SSRF). Only http(s) URLs are accepted.
    # 这只是入口处的检查:跳转和 DNS 重绑定(检查时解析到公网、真正连接时解析到内网)
    # 由 bot.egress 在建立连接时再拦一次。
    try:
        parts = urlparse(url)
    except ValueError:
        return False
    if parts.scheme.lower() not in ("http", "https"):
        return False
    try:
        host = parts.hostname
        parts.port  # 端口不合法(:99999、:abc)urlparse 到这里才报错
    except ValueError:
        return False
    if not host:
        return False
    addresses = resolve_host(host)
    if not addresses:
        return False
    return all(ip_is_allowed(ip) for ip in addresses)


def resolve_host(host):
    """主机名 -> 它解析到的全部 IP(字符串);解析不了返回 []。"""
    try:
        infos = socket.getaddrinfo(host, None)
    except (socket.gaierror, UnicodeError, ValueError):
        return []
    return [info[4][0] for info in infos]


def bv_to_av(bvid):
    # Convert a Bilibili BV id (e.g. "BV1iCHXzJEdk") into its numeric av id.
    xor_code = 23442827791579
    mask_code = 2251799813685247
    alphabet = "FcwAPNKTMug3GV5Lj7EJnHpWsx4tb8haYeviqBz6rkCy12mUSDQX9RdoZf"
    chars = list(bvid)
    chars[3], chars[9] = chars[9], chars[3]
    chars[4], chars[7] = chars[7], chars[4]
    tmp = 0
    for c in chars[3:]:
        tmp = tmp * 58 + alphabet.index(c)
    return (tmp & mask_code) ^ xor_code


def _is_bilibili_host(host):
    host = (host or "").lower()
    return (host == "bilibili.com" or host.endswith(".bilibili.com")
            or host in ("b23.tv", "www.b23.tv"))


def resolve_redirects(url, host_ok, max_hops=5, method='HEAD', headers=None):
    """一跳一跳地跟随 HTTP 跳转,每一跳(包括第一跳)都要是 http(s)、主机通过 host_ok(hostname)、
    并且解析到公网地址,否则返回 None。requests 的 allow_redirects=True 会先把每一跳都请求了
    才让我们检查,精心构造的短链就能让 bot 去请求内网地址(SSRF)。"""
    for _ in range(max_hops):
        try:
            parts = urlparse(url)
            host = (parts.hostname or '').lower()
        except ValueError:
            return None
        if parts.scheme.lower() not in ("http", "https") or not host_ok(host) or not is_public_url(url):
            return None
        try:
            resp = requests.request(method, url, allow_redirects=False, timeout=10, headers=headers,
                                    stream=True)
            resp.close()
        except requests.exceptions.RequestException:
            return None
        location = resp.headers.get("Location") if resp.is_redirect else None
        if not location:
            return url
        url = urljoin(url, location)
    return None


def _resolve_bilibili_redirect(url, max_hops=5):
    # Follow HTTP redirects one hop at a time, refusing to leave Bilibili.
    return resolve_redirects(url, _is_bilibili_host, max_hops)


def get_bilibili_url_from_input(string):
    # Normalize user input into a Bilibili video URL for yt-dlp. Bilibili's
    # anti-crawl currently answers BV-form video pages with HTTP 412, while the
    # equivalent av-form URL works - so BV ids are converted to av ids here.
    # Accepts full bilibili.com / b23.tv links and bare ids, plus an optional
    # trailing "pN" to select a part of a multi-part video.
    string = string.strip()[:2048]

    page = None
    # Single \s (not \s+) keeps this linear - a long run of spaces from chat
    # would otherwise cause catastrophic regex backtracking (ReDoS).
    page_match = re.search(r'\sp(\d+)\s*$', string, flags=re.IGNORECASE)
    if page_match:
        page = page_match.group(1)
        string = string[:page_match.start()].strip()

    parsed = get_url_from_input(string)

    # Resolve b23.tv short links to the real bilibili.com URL (SSRF-safe:
    # redirects are followed one hop at a time and must stay on Bilibili).
    if parsed and (urlparse(parsed).hostname or "").lower() in ("b23.tv", "www.b23.tv"):
        parsed = _resolve_bilibili_redirect(parsed) or parsed

    # Only accept Bilibili links (or a bare id when no URL was given) so
    # look-alikes like "evilbilibili.com" are rejected.
    if parsed and not _is_bilibili_host(urlparse(parsed).hostname):
        return ""

    haystack = parsed if parsed else string

    # A multi-part video may carry "?p=N" in the URL - keep that part number.
    if page is None:
        p_in_url = re.search(r'[?&]p=(\d+)', haystack)
        if p_in_url:
            page = p_in_url.group(1)

    url = ""
    bv_match = re.search(r'BV[0-9A-Za-z]{10}', haystack)
    if bv_match:
        try:
            url = "https://www.bilibili.com/video/av%d" % bv_to_av(bv_match.group(0))
        except (ValueError, IndexError):
            url = "https://www.bilibili.com/video/" + bv_match.group(0)
    else:
        av_match = re.search(r'av\d+', haystack, flags=re.IGNORECASE)
        if av_match:
            url = "https://www.bilibili.com/video/" + av_match.group(0).lower()
        elif parsed:
            # e.g. a bangumi link - pass it through unchanged.
            url = parsed

    if not url:
        return ""

    if page and "p=" not in url:
        url += ("&" if "?" in url else "?") + "p=" + page

    return url


def get_media_duration(path):
    command = ("ffprobe", "-v", "quiet", "-show_entries", "format=duration",
               "-of", "default=noprint_wrappers=1:nokey=1", path)
    process = sp.Popen(command, stdout=sp.PIPE, stderr=sp.PIPE)
    stdout, stderr = process.communicate()

    try:
        if not stderr:
            return float(stdout)
        else:
            return 0
    except ValueError:
        return 0


def parse_time(human):
    match = re.search(r"(?:(\d\d):)?(?:(\d\d):)?(\d+(?:\.\d*)?)", human, flags=re.IGNORECASE)
    if match:
        if match[1] is None and match[2] is None:
            return float(match[3])
        elif match[2] is None:
            return float(match[3]) + 60 * int(match[1])
        else:
            return float(match[3]) + 60 * int(match[2]) + 3600 * int(match[1])
    else:
        raise ValueError("Invalid time string given.")


def format_time(seconds):
    seconds = int(seconds)
    hours = seconds // 3600
    seconds = seconds % 3600
    minutes = seconds // 60
    seconds = seconds % 60
    return f"{hours:d}:{minutes:02d}:{seconds:02d}"


def get_salted_password_hash(password):
    salt = os.urandom(10)
    hashed = hashlib.pbkdf2_hmac('sha1', password.encode("utf-8"), salt, 100000)

    return hashed.hex(), salt.hex()


def verify_password(password, salted_hash, salt):
    hashed = hashlib.pbkdf2_hmac('sha1', password.encode("utf-8"), bytearray.fromhex(salt), 100000)
    return hmac.compare_digest(hashed.hex(), salted_hash)


def get_supported_language():
    root_dir = os.path.dirname(__file__)
    lang_files = os.listdir(os.path.join(root_dir, 'lang'))
    lang_list = []
    for lang_file in lang_files:
        match = re.search(r"([a-z]{2}_[A-Z]{2})\.json", lang_file)
        if match:
            lang_list.append(match[1])

    return lang_list


def set_logging_formatter(handler: logging.Handler, logging_level):
    if logging_level == logging.DEBUG:
        formatter = logging.Formatter(
            "[%(asctime)s] > [%(threadName)s] > "
            "[%(filename)s:%(lineno)d] %(message)s"
        )
    else:
        # 线程名带着服务器:Player-<guild_id>、Worker-3[<guild_id>:cmd]……多服务器时看得出是哪个
        formatter = logging.Formatter(
            '[%(asctime)s %(levelname)s] [%(threadName)s] %(message)s', "%b %d %H:%M:%S")

    handler.setFormatter(formatter)


def get_snapshot_version():
    """git 检出时返回 tag 或短 commit 号;不是 git 检出(Docker 镜像里没有 .git)就是 unknown。"""
    root_dir = os.path.dirname(os.path.abspath(__file__))
    if not os.path.exists(os.path.join(root_dir, ".git")):
        return "unknown"
    try:
        ret = sp.check_output(["git", "describe", "--tags", "--always"], cwd=root_dir, stderr=sp.DEVNULL)
        return ret.decode("utf-8").strip() or "unknown"
    except (OSError, sp.CalledProcessError):
        return "unknown"


class LoggerIOWrapper(io.TextIOWrapper):
    def __init__(self, logger: logging.Logger, logging_level, fallback_io_buffer):
        super().__init__(fallback_io_buffer, write_through=True)
        self.logger = logger
        self.logging_level = logging_level

    def write(self, text):
        if isinstance(text, bytes):
            msg = text.decode('utf-8').rstrip()
            self.logger.log(self.logging_level, msg)
            super().write(msg + "\n")
        else:
            self.logger.log(self.logging_level, text.rstrip())
            super().write(text + "\n")


class VolumeHelper:
    def __init__(self, plain_volume=0, ducking_plain_volume=0):
        self.plain_volume_set = 0
        self.plain_ducking_volume_set = 0
        self.volume_set = 0
        self.ducking_volume_set = 0

        self.real_volume = 0

        self.set_volume(plain_volume)
        self.set_ducking_volume(ducking_plain_volume)

    def set_volume(self, plain_volume):
        self.volume_set = self._convert_volume(plain_volume)
        self.plain_volume_set = plain_volume

    def set_ducking_volume(self, plain_volume):
        self.ducking_volume_set = self._convert_volume(plain_volume)
        self.plain_ducking_volume_set = plain_volume

    def _convert_volume(self, volume):
        if volume == 0:
            return 0

        # convert input of 0~1 into -35~5 dB
        dB = -35 + volume * 40

        # Some dirty trick to stretch the function, to make to be 0 when input is -35 dB
        return (10 ** (dB / 20) - 10 ** (-35 / 20)) / (1 - 10 ** (-35 / 20))


# 已删除、但旧配置文件里可能还留着的配置项:忽略并提示,不当成未知配置拒绝启动
OBSOLETE_CONFIG = {
    ('bot', 'auto_check_update'),  # 上游 azlux 的版本检查
    ('bot', 'target_version'),     # 上游 azlux 的 stable/testing 更新通道
    ('bot', 'pip3_path'),          # !update 改用当前解释器的 pip
    ('bot', 'announce_current_music'),   # 不再往频道发"正在播放"文字,只有面板
    ('commands', 'url_ban_list'),        # 并入 /banlist(本服务器)和 /globalbanlist
    ('commands', 'url_whitelist_list'),  # 并入 /globalbanlist
    # 网页上传已删除
    ('webinterface', 'upload_enabled'),
    ('webinterface', 'max_upload_file_size'),
    ('webinterface', 'upload_extract_audio'),
    ('webinterface', 'uploaders'),
}


def check_extra_config(config, template):
    """返回 (未知配置项, 已废弃配置项) 两个 (section, option) 列表。"""
    extra = []
    obsolete = []

    for key in config.sections():
        if key in ['radio']:
            continue
        for opt in config.options(key):
            if (key, opt) in OBSOLETE_CONFIG:
                obsolete.append((key, opt))
            elif not template.has_option(key, opt):
                extra.append((key, opt))

    return extra, obsolete


def parse_cookie_file(cookiefile):
    # https://stackoverflow.com/a/54659484/1584825

    cookies = {}
    with open (cookiefile, 'r') as fp:
        for line in fp:
            if not re.match(r'^#', line):
                lineFields = line.strip().split('\t')
                cookies[lineFields[5]] = lineFields[6]
    return cookies


# configuration.default.ini 里公开的占位值。用它签名 Cookie 等于任何人都能伪造会话。
DEFAULT_FLASK_SECRET = 'ChangeThisPassword'


def resolve_flask_secret():
    """返回给 Flask 签名会话 Cookie 用的密钥。

    未配置或仍是公开的默认值时，随机生成一个存进 settings 数据库([webinterface] flask_secret)，
    之后重启都用它，已登录的网页会话不会因为重启失效。
    数据库不可用时才退回本进程随机密钥并打警告。
    """
    import secrets

    secret = (var.config.get('webinterface', 'flask_secret', fallback='') or '').strip()
    if secret and secret != DEFAULT_FLASK_SECRET:
        return secret
    db = getattr(var, 'db', None)
    if db is not None:
        try:
            stored = (db.get('webinterface', 'flask_secret', fallback='') or '').strip()
            if not stored:
                stored = secrets.token_hex(32)
                db.set('webinterface', 'flask_secret', stored)
                log.info("web: generated a flask_secret and stored it in the settings database")
            return stored
        except Exception:
            log.warning("web: could not read/store flask_secret in the settings database", exc_info=True)
    log.warning("web: flask_secret is unset or the public default; using a random "
                "per-process secret. Set [webinterface] flask_secret to keep sessions "
                "across restarts.")
    return secrets.token_hex(32)
