# coding=utf-8
import argparse
import configparser
import datetime
import logging
import logging.handlers
import os
import sys
import threading

import commands
import constants
import util
import variables as var
from database import SettingsDatabase, MusicDatabase, DatabaseMigration, PlayHistoryDatabase
from web_users import UserDatabase
from media.cache import MusicCache

from . import logbuffer
from .cleanup import CacheCleaner
from .hub import Hub
from .store import GuildStore


class AccessLog:
    """waitress 不记访问日志(werkzeug 开发服务器以前会记):补一行 ip 方法 路径 状态码。"""

    def __init__(self, app, logger):
        self.app = app
        self.logger = logger

    def __call__(self, environ, start_response):
        seen = {}

        def _start_response(status, headers, exc_info=None):
            seen['status'] = status.split(' ', 1)[0]
            return start_response(status, headers, exc_info)

        try:
            return self.app(environ, _start_response)
        finally:
            # REMOTE_ADDR 是 ReverseProxied 换过的真实访问者 IP(它在 web.wsgi_app 里,比这一层先跑完)
            path = environ.get('SCRIPT_NAME', '') + environ.get('PATH_INFO', '')
            self.logger.info('%s "%s %s" %s', _log_field(environ.get('REMOTE_ADDR', '-'), 64),
                             _log_field(environ.get('REQUEST_METHOD', '-'), 16), _log_field(path, 512),
                             seen.get('status', '-'))


def _log_field(value, limit):
    # 路径和 IP 头是访问者给的:转义换行 / 控制字符,免得伪造出多行日志
    text = str(value).encode('unicode_escape').decode('ascii')
    return text if len(text) <= limit else text[:limit] + '...'


# 请求体都是小 JSON,Flask 那层只放 1 MiB(interface.py);这里略大一点,让超限的请求拿到 Flask 的 JSON 413
MAX_REQUEST_BODY = 2 * 1024 * 1024
SESSION_LIFETIME = datetime.timedelta(days=7)


def web_server_options():
    """waitress 的参数。"""
    return {
        'threads': 8,
        'ident': 'DJBot',
        'max_request_body_size': MAX_REQUEST_BODY,
        # 反向代理的头由 interface.ReverseProxied 处理(is_web_proxified),waitress 自己不认
        'trusted_proxy': None,
        'clear_untrusted_proxy_headers': False,
    }


def _public_url():
    return (var.config.get('webinterface', 'public_url', fallback='') or '').strip()


def configure_session(app):
    app.config.update(
        SESSION_COOKIE_SAMESITE='Lax',
        SESSION_COOKIE_HTTPONLY=True,
        SESSION_COOKIE_SECURE=_public_url().lower().startswith('https://'),
        PERMANENT_SESSION_LIFETIME=SESSION_LIFETIME,
    )


def warn_insecure_web_config(logger):
    auth_method = (var.config.get('webinterface', 'auth_method', fallback='') or '').strip().lower()
    public_url = _public_url()
    activity = var.config.getboolean('webinterface', 'activity_enabled', fallback=False)
    from interface import AUTH_METHODS
    if auth_method not in AUTH_METHODS:
        logger.error("web: unknown [webinterface] auth_method %r (expected one of %s): "
                     "every web request will be refused", auth_method, ', '.join(AUTH_METHODS))
    if auth_method == 'none' and (public_url or activity):
        logger.warning("web: !!! [webinterface] auth_method = none while the web interface is public "
                       "(public_url / activity_enabled set): ANYONE who can reach it controls the bot. "
                       "Use auth_method = discord !!!")
    if public_url and not (var.config.get('discord', 'allowed_guilds', fallback='') or '').strip():
        logger.warning("web: [discord] allowed_guilds is empty while public_url is set: anyone who invites "
                       "the bot to a server of their own can log in to the web interface")


def start_web_interface(addr, port):
    import interface

    # 访问日志(以前 werkzeug 记的那份):web_logfile 有值就写文件,否则打到控制台
    access_logger = logging.getLogger('werkzeug')
    logfile = util.solve_filepath(var.config.get('webinterface', 'web_logfile'))
    if logfile:
        handler = logging.handlers.RotatingFileHandler(logfile, mode='a', maxBytes=10240, backupCount=3)  # Rotate after 10KB, leave 3 old logs
    else:
        handler = logging.StreamHandler()
    access_logger.setLevel(logging.INFO)
    access_logger.addHandler(handler)
    access_logger.propagate = False  # avoid double-printing access logs

    interface.init_proxy()
    interface.web.secret_key = util.resolve_flask_secret()
    configure_session(interface.web)
    warn_insecure_web_config(logging.getLogger('bot'))
    try:
        import waitress
    except ImportError:
        # 源码部署升级后没重装依赖:先用开发服务器跑起来,提示装上
        logging.getLogger('bot').warning(
            "web: waitress is not installed (pip install -r requirements.txt); "
            "falling back to Flask's development server, which is not meant for public use")
        interface.web.run(port=port, host=addr)
        return
    waitress.serve(AccessLog(interface.web, access_logger), host=addr, port=port, **web_server_options())


def main():
    supported_languages = util.get_supported_language()

    parser = argparse.ArgumentParser(
        description='Music bot for Discord voice channels')

    # General arguments
    parser.add_argument("--config", dest='config', type=str, default='configuration.ini',
                        help='Load configuration from this file. Default: configuration.ini')
    parser.add_argument("--db", dest='db', type=str,
                        default=None, help='Settings database file')
    parser.add_argument("--music-db", dest='music_db', type=str,
                        default=None, help='Music library database file')
    parser.add_argument("--lang", dest='lang', type=str, default=None,
                        help='Preferred language. Support ' + ", ".join(supported_languages))

    parser.add_argument("-q", "--quiet", dest="quiet",
                        action="store_true", help="Only Error logs")
    parser.add_argument("-v", "--verbose", dest="verbose",
                        action="store_true", help="Show debug log")

    # Discord arguments
    parser.add_argument("-t", "--token", dest="token",
                        type=str, help="Discord bot token (or set DISCORD_TOKEN)")
    parser.add_argument("-g", "--guild", dest="guild",
                        type=str, help="ID of the Discord server the bot serves")
    parser.add_argument("-c", "--channel", dest="channel",
                        type=str, help="Default voice channel: 'Category/Channel' or a channel ID")

    args = parser.parse_args()

    # ======================
    #     Load Config
    # ======================

    config = configparser.ConfigParser(interpolation=None, allow_no_value=True)
    default_config = configparser.ConfigParser(interpolation=None, allow_no_value=True)
    var.config = config

    if len(default_config.read(
            util.solve_filepath('configuration.default.ini'),
            encoding='utf-8')) == 0:
        logging.error("Could not read default configuration file 'configuration.default.ini', please check"
                      "your installation.")
        sys.exit()

    if len(config.read(
            [util.solve_filepath('configuration.default.ini'), util.solve_filepath(args.config)],
            encoding='utf-8')) == 0:
        logging.error(f'Could not read configuration from file "{args.config}"')
        sys.exit()

    extra_configs, obsolete_configs = util.check_extra_config(config, default_config)
    if extra_configs:
        extra_str = ", ".join([f"'[{k}] {v}'" for (k, v) in extra_configs])
        logging.error(f'Unexpected config items {extra_str} defined in your config file. '
                      f'This is likely caused by a recent change in the names of config items, '
                      f'or the removal of obsolete config items. Please refer to the changelog.')
        sys.exit()

    # ======================
    #     Setup Logger
    # ======================

    bot_logger = logging.getLogger("bot")
    bot_logger.setLevel(logging.INFO)

    if args.verbose:
        bot_logger.setLevel(logging.DEBUG)
        bot_logger.debug("Starting in DEBUG loglevel")
    elif args.quiet:
        bot_logger.setLevel(logging.ERROR)
        bot_logger.error("Starting in ERROR loglevel")

    logfile = util.solve_filepath(var.config.get('bot', 'logfile').strip())
    handler = None
    if logfile:
        print(f"Redirecting stdout and stderr to log file: {logfile}")
        handler = logging.handlers.RotatingFileHandler(logfile, mode='a', maxBytes=10240, backupCount=3)  # Rotate after 10KB, leave 3 old logs
        if var.config.getboolean("bot", "redirect_stderr"):
            sys.stderr = util.LoggerIOWrapper(bot_logger, logging.INFO,
                                              fallback_io_buffer=sys.stderr.buffer)
    else:
        handler = logging.StreamHandler()

    util.set_logging_formatter(handler, bot_logger.level)
    bot_logger.addHandler(handler)
    # Don't propagate to the root logger: third-party imports sometimes give
    # it a handler of its own, which used to print every bot line twice.
    bot_logger.propagate = False
    var.bot_logger = bot_logger
    # Web 设置页的日志面板:内存缓冲(拿到 settings 库路径后再接上磁盘历史)
    logbuffer.install(bot_logger)

    if obsolete_configs:
        obsolete_str = ", ".join([f"'[{k}] {v}'" for (k, v) in obsolete_configs])
        bot_logger.warning(f"Ignoring obsolete config items {obsolete_str}; they can be removed from your config file.")

    # 出站连接守卫:用户给的链接(包括跳转、DNS 重绑定)不能让 bot 连到内网
    from . import egress
    egress.install(config)

    # ======================
    #     Load Database
    # ======================
    var.settings_db_path = args.db if args.db is not None else util.solve_filepath(
        config.get("bot", "database_path") or "settings.db")
    var.music_db_path = args.music_db if args.music_db is not None else util.solve_filepath(
        config.get("bot", "music_database_path"))

    var.db = SettingsDatabase(var.settings_db_path)
    # 日志历史放在 settings 库旁边(Docker 里是持久化的 data 卷),重启后还能看到崩溃前的日志
    logbuffer.buffer.attach_history(os.path.join(
        os.path.dirname(os.path.abspath(var.settings_db_path)), 'logs', 'bot-log.jsonl'))

    if var.config.get("bot", "save_music_library"):
        var.music_db = MusicDatabase(var.music_db_path)
    else:
        var.music_db = MusicDatabase(":memory:")

    DatabaseMigration(var.db, var.music_db).migrate()
    # 按服务器分开的设置 / 队列 / 封禁规则(settings 库里的 guild_* / access_rule 表)
    var.store = GuildStore(var.settings_db_path)

    # Play log for the web interface statistics; lives next to the music
    # database (own table, created on first use).
    var.play_history = PlayHistoryDatabase(var.music_db.db_path)

    # Web 用户(Access 邮箱 → 别名)与个人歌单。放 settings 库:它总在磁盘上,
    # 而 save_music_library=False 时 music_db 是 :memory:。
    var.user_db = UserDatabase(var.settings_db_path)
    # 很久没用的 Discord 网页登录(Cookie 早过期了)不留着 token;Web 界面关着时也要清
    import web_auth_discord
    web_auth_discord.purge_saved()

    var.music_folder = util.solve_filepath(var.config.get('bot', 'music_folder'))
    if not var.music_folder.endswith(os.sep):
        # The file searching logic assumes that the music folder ends in a /
        var.music_folder = var.music_folder + os.sep
    # BAM_TMP_FOLDER(Docker)优先:把下载缓存放进挂载卷,容器重建也不丢
    var.tmp_folder = os.environ.get('BAM_TMP_FOLDER') or \
        util.solve_filepath(var.config.get('bot', 'tmp_folder'))
    if not var.tmp_folder.endswith(os.sep):
        var.tmp_folder += os.sep  # URLItem 直接拼接 tmp_folder + id
    os.makedirs(var.tmp_folder, exist_ok=True)

    # ======================
    #      Translation
    # ======================

    lang = ""
    if args.lang:
        lang = args.lang
    else:
        lang = var.config.get('bot', 'language')

    if lang not in supported_languages:
        # 只维护 en_US / zh_CN / ja_JP;以前的 de_DE、fr_FR 等语言包已删除,旧配置回退到英文
        bot_logger.warning(f"Unsupported language {lang}, falling back to en_US. "
                           f"Available: {', '.join(sorted(supported_languages))}")
        lang = 'en_US'
    var.language = lang
    constants.load_lang(lang)

    # ======================
    #     Prepare Cache
    # ======================
    var.cache = MusicCache(var.music_db)

    if var.config.getboolean("bot", "refresh_cache_on_startup"):
        var.cache.build_dir_cache()

    # ======================
    #  Connect + home session
    # ======================
    # Hub 装好信号处理;start():连上 Discord(失败退出)-> 建主服务器的会话(var.bot)->
    # 读它存的音量 / 播放模式 / 队列 -> 进语音频道 -> 重启前在语音里的服务器回去。
    # 别的服务器的会话按需建、闲置后休眠。播放循环在最后的 run() 里各开一个线程
    var.hub = Hub(args)
    commands.register_all_commands(var.hub)
    var.hub.start()

    # ============================
    #   Start the web interface
    # ============================
    if var.config.getboolean("webinterface", "enabled"):
        wi_addr = var.config.get("webinterface", "listening_addr")
        wi_port = var.config.getint("webinterface", "listening_port")
        tt = threading.Thread(
            target=start_web_interface, name="WebThread", args=(wi_addr, wi_port))
        tt.daemon = True
        bot_logger.info('Starting web interface on {}:{}'.format(wi_addr, wi_port))
        tt.start()

    # ============================
    #   Periodic cache cleanup
    # ============================
    var.cleaner = CacheCleaner()
    var.cleaner.start()

    # 高清封面 / 专辑封面(后台排队获取)
    from media import artwork
    artwork.start()
    # 歌词(lyrics_lookup 打开时才会排进任务)
    from media import lyrics
    lyrics.start()
    # 曲库按歌手分类(后台慢慢补,不影响播放)
    from media import artists
    artists.start()
    # 以前认过的歌补上可信度(同一首歌去重要用,只读存着的字段)
    from media import same_song
    same_song.start()

    # ============================
    #   Crash safety / watchdog
    # ============================
    # 未捕获的线程异常:以前一律 os._exit(1),结果下载/校验/进度播报这类
    # 一次性工作线程的任何小错误(yt-dlp 返回 None 时长、发消息时恰好断线……)
    # 都会把整个 bot 带走,这正是线上反复"崩溃重启"的主因。
    # 现在只记录日志;只有 Web 服务线程死掉才退出进程让 Docker 拉起
    # (Discord 连接彻底断开时主循环自己会退出,不需要这里兜底)。
    fatal_threads = {"WebThread"}
    if hasattr(threading, "excepthook"):
        def _thread_excepthook(args):
            if args.exc_type is SystemExit:
                return
            name = args.thread.name if args.thread else "?"
            fatal = name in fatal_threads
            bot_logger.critical(
                "bot: unhandled exception in thread %s%s", name,
                ", exiting for restart" if fatal else " (thread dropped, bot keeps running)",
                exc_info=(args.exc_type, args.exc_value, args.exc_traceback))
            if fatal:
                os._exit(1)
        threading.excepthook = _thread_excepthook

    # 看门狗(某个会话的播放循环卡住 -> 退出让 Docker 重启)和心跳文件由 Hub 的 Monitor 线程负责。
    # 播放循环各在自己的线程(Player-<guild_id>)里跑,主线程等到全部退出
    sys.exit(var.hub.run())

