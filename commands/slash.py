# coding=utf-8
"""斜杠命令表:每条命令的名字、参数、权限和三种语言的说明。

这一层与 Discord 无关(只是数据),DiscordClient 据此生成 app_commands,/help 据此生成帮助。
命令处理函数还是旧的 handler(bot, user, text, command, parameter) 签名:各参数的值按
这里声明的顺序用空格拼成 parameter 字符串传进去,所以原有的解析逻辑不用改。

名字可以在 configuration.ini 的 [commands] 段改(值 = 斜杠命令名,只取逗号前第一个)。
"""
import re
from dataclasses import dataclass
from typing import Callable, Optional, Tuple

#: Discord 支持的本地化 locale -> 我们的语言包
LOCALES = {'en': 'en_US', 'zh-CN': 'zh_CN', 'ja': 'ja_JP'}
LANG_TO_LOCALE = {v: k for k, v in LOCALES.items()}

NAME_RE = re.compile(r'^[-_a-z0-9]{1,32}$')


@dataclass(frozen=True)
class Opt:
    name: str
    desc: dict
    kind: str = 'str'        # str | int | user | choice | bool
    required: bool = False
    choices: Tuple[Tuple[str, dict], ...] = ()  # (传给命令的值, 各语言显示的名字)
    min: Optional[int] = None
    max: Optional[int] = None
    autocomplete: Optional[str] = None  # queue | playlist | file | radio | tag


@dataclass(frozen=True)
class Spec:
    key: str                  # [commands] 里的键,也是 handler 的标识
    name: str                 # 默认斜杠命令名
    handler: Callable
    desc: dict
    options: Tuple[Opt, ...] = ()
    admin: bool = False       # 服务器管理员(默认要"管理服务器"权限才看得到,服务器可在"整合"里改)
    owner_only: bool = False  # bot 主人([bot] admin 里的用户 ID);只注册在 [discord] owner_guild_id
    ephemeral: bool = False   # 回复只给发命令的人看
    outside_channel: bool = False  # 不在 bot 所在语音频道也能用
    joins_voice: bool = False  # bot 不在语音频道时先进发命令的人所在的频道
    group: str = 'other'      # /help 里的分组


def _d(en, zh, ja):
    return {'en': en, 'zh-CN': zh, 'ja': ja}


def specs():
    """所有斜杠命令(按 /help 的显示顺序)。延迟导入 handler,避免循环导入。"""
    from . import admin, library, personal, playback, sources, streaming, volume, web

    def opt_query(required=True):
        return Opt('query', _d('Song name, URL, or queue number', '歌名、链接,或队列序号', '曲名・URL・キュー番号'),
                   required=required)

    def opt_url(required=True):
        return Opt('url', _d('URL', '链接', 'URL'), required=required)

    def opt_user(required=False):
        return Opt('user', _d('User', '用户', 'ユーザー'), kind='user', required=required)

    def opt_index(desc=None, required=False, autocomplete='queue'):
        return Opt('index', desc or _d('Position in the queue', '队列中的序号', 'キュー内の番号'),
                   kind='int', required=required, min=1, autocomplete=autocomplete)

    tags_opt = Opt('tags', _d('Tags, separated by ","', '标签,用 "," 分隔', 'タグ(「,」区切り)'), required=True,
                   autocomplete='tag')

    return [
        # ---- 播放控制 ----
        Spec('play', 'play', playback.cmd_play, group='control', joins_voice=True,
             desc=_d('Play a song (name / URL) or pick up where it stopped; a number plays that song in the queue',
                     '点首歌(歌名 / 链接),或者接着放;填数字就放队列里的第几首',
                     '曲を流す(曲名・URL)、止まってたら続きから。数字ならキューのその曲'),
             options=(Opt('query', _d('Song name, URL, or queue number', '歌名、链接,或队列序号',
                                      '曲名・URL・キュー番号'), autocomplete='queue'),
                      Opt('start', _d('Start at (e.g. 1:30), only with a queue number',
                                      '从哪儿开始放(如 1:30),要和队列序号一起填',
                                      'どこから流すか(例 1:30)、キュー番号と一緒に')))),
        Spec('pause', 'pause', playback.cmd_pause, group='control',
             desc=_d('Pause the music', '先停一下', 'ちょっと止める')),
        Spec('stop', 'stop', playback.cmd_stop, group='control',
             desc=_d('Stop the music', '不放了', '音楽を止める')),
        Spec('skip', 'skip', playback.cmd_skip, group='control',
             desc=_d('Skip to the next song', '切歌,下一首', '次の曲へ')),
        Spec('last', 'last', playback.cmd_last, group='control',
             desc=_d('Jump to the last song in the queue', '直接跳到队列最后一首', 'キューの最後の曲まで飛ばす')),
        Spec('volume', 'volume', volume.cmd_volume, group='control',
             desc=_d('Show or set the volume', '查看或设置音量', '音量を表示・設定'),
             options=(Opt('percent', _d('0–100', '0–100', '0–100'), kind='int', min=0, max=100),)),
        Spec('mode', 'mode', playback.cmd_mode, group='control',
             desc=_d('See or change how the queue plays', '看看或换个播放模式', '再生モードを見る・変える'),
             options=(Opt('mode', _d('Pick one; Autopilot keeps going with songs from the library',
                                     '选一个;Autopilot 会在队列放完后接着从曲库里挑歌',
                                     'どれか選ぶ。Autopilot はキューのあともライブラリから流す'),
                          kind='choice', choices=(('one-shot', _d('Play once', '顺序', '通常')),
                                                  ('repeat', _d('Repeat queue', '列表循环', 'リピート')),
                                                  ('random', _d('Shuffle', '随机', 'シャッフル')),
                                                  ('autoplay', _d('Autopilot', 'Autopilot', 'Autopilot')),
                                                  ('single', _d('Repeat one', '单曲循环', '1曲リピート')))),)),
        Spec('autopilot', 'autopilot', playback.cmd_autopilot, group='control', joins_voice=True,
             desc=_d('Let the bot DJ: random picks from the library, or songs for a vibe you describe',
                     '让 bot 来当 DJ:从曲库里随便挑,或者说一句想听的感觉,按这个挑歌',
                     'bot に DJ をまかせる。ライブラリからおまかせ、または雰囲気をひとことで'),
             options=(Opt('vibe', _d('One sentence, e.g. "rainy day city pop" (Auto Autopilot)',
                                     '一句话,比如「下雨天的 city pop」(Auto Autopilot)',
                                     'ひとこと。例「雨の日のシティポップ」(Auto Autopilot)')),
                      Opt('off', _d('Turn Autopilot off', '关掉 Autopilot', 'Autopilot をオフにする'),
                          kind='bool'))),
        Spec('stop_and_getout', 'leave', playback.cmd_stop_and_getout, group='control',
             desc=_d('Stop the music and leave the voice channel', '不放了,让 bot 离开语音频道', '音楽を止めて、bot がボイスチャンネルから抜ける')),
        Spec('joinme', 'join', admin.cmd_joinme, group='control', outside_channel=True,
             desc=_d('Call the bot into your voice channel', '叫 bot 来你的语音频道', 'bot を自分のボイスチャンネルに呼ぶ')),

        # ---- 队列 ----
        Spec('current_music', 'np', playback.cmd_current_music, group='queue',
             desc=_d("What's playing?", '现在放的是什么歌?', 'いま流れてる曲は?')),
        Spec('queue', 'queue', playback.cmd_queue, group='queue',
             desc=_d("See what's in the queue", '看看队列里有什么', 'キューの中身を見る')),
        Spec('lyrics', 'lyrics', playback.cmd_lyrics, group='queue',
             desc=_d('Lyrics of the current song, sing along', '发一下这首的歌词,一起唱', 'いまの曲の歌詞を出す、いっしょに歌おう')),
        Spec('remove', 'remove', playback.cmd_remove, group='queue',
             desc=_d('Take a song out of the queue', '从队列里拿掉一首', 'キューから 1 曲外す'),
             options=(opt_index(required=True),)),
        Spec('repeat', 'repeat', playback.cmd_repeat, group='queue',
             desc=_d('Play the current song N more times', '这首好听,再来 N 遍', 'いまの曲をあと N 回流す'),
             options=(Opt('times', _d('1–20 (default 1)', '1–20(默认 1)', '1–20(既定 1)'),
                          kind='int', min=1, max=20),)),
        Spec('random', 'shuffle', playback.cmd_random, group='queue',
             desc=_d('Shuffle the queue', '给队列洗个牌', 'キューをシャッフル')),
        Spec('clear', 'clear', playback.cmd_clear, group='queue',
             desc=_d('Clear the queue', '清空队列', 'キューをからっぽにする')),
        Spec('add_from_shortlist', 'pick', library.cmd_shortlist, group='queue', joins_voice=True,
             desc=_d('Queue songs from your last search', '从刚才搜到的里面挑几首点上',
                     'さっきの検索結果から選んでキューに入れる'),
             options=(Opt('indexes', _d('Numbers separated by spaces, or * for all', '序号,用空格隔开;填 * 就是全要',
                                        '番号(スペース区切り)、* で全部'), required=True),)),

        # ---- 点歌来源 ----
        Spec('play_url', 'url', sources.cmd_play_url, group='sources', joins_voice=True,
             desc=_d('Queue a YouTube / SoundCloud / … link', '用链接点歌,YouTube、SoundCloud 这些都行',
                     'YouTube や SoundCloud などのリンクをキューに入れる'),
             options=(opt_url(),)),
        Spec('play_playlist', 'playlist', sources.cmd_play_playlist, group='sources', joins_voice=True,
             desc=_d('Queue a whole YouTube / SoundCloud playlist', '把整个 YouTube / SoundCloud 播放列表都点上',
                     'YouTube / SoundCloud のプレイリストをまるごと入れる'),
             options=(opt_url(), Opt('offset', _d('Start from which song', '从第几首开始', '何曲目から'),
                                     kind='int', min=1))),
        Spec('yt_search', 'ysearch', sources.cmd_yt_search, group='sources',
             desc=_d('Search YouTube (then /pick)', '搜 YouTube(再用 /pick 选)', 'YouTube で探す(/pick で選ぶ)'),
             options=(Opt('query', _d('Keywords; "-n" for the next page', '关键词;填 "-n" 翻到下一页',
                                      'キーワード。「-n」で次のページ'), required=True),)),
        Spec('yt_play', 'yplay', sources.cmd_yt_play, group='sources', joins_voice=True,
             desc=_d('Queue the first YouTube result', '懒得挑,直接点 YouTube 搜到的第一个', 'YouTube で最初に見つかった曲を入れる'),
             options=(opt_query(),)),
        Spec('play_bilibili', 'bili', streaming.cmd_play_bilibili, group='sources', joins_voice=True,
             desc=_d('Queue a Bilibili video (URL or BV id)', '点 B 站视频(链接或 BV 号)',
                     'bilibili の動画を入れる(URL か BV 番号)'),
             options=(Opt('video', _d('URL or BV id', '链接或 BV 号', 'URL か BV 番号'), required=True),)),
        Spec('play_spotify', 'spotify', streaming.cmd_play_spotify, group='sources', joins_voice=True,
             desc=_d('Queue a Spotify link, or search Spotify', '点 Spotify 的歌,贴链接或者搜歌名',
                     'Spotify の曲を入れる(リンクかキーワード)'),
             options=(opt_query(),)),
        Spec('play_live', 'live', streaming.cmd_play_live, group='sources', joins_voice=True,
             desc=_d('Queue a live stream (URL or keywords)', '点个直播(链接或关键词)', 'ライブ配信を入れる(URL かキーワード)'),
             options=(opt_query(),)),
        Spec('play_radio', 'radio', sources.cmd_play_radio, group='sources', joins_voice=True,
             desc=_d('Play a radio station; leave it empty to see the list', '听电台;什么都不填就列出现成的电台',
                     'ラジオを流す。空のまま送るとラジオ一覧'),
             options=(Opt('station', _d('Station name from the list, or a stream URL', '列表里的电台名,或者电台的播放链接',
                                        '一覧にある局名、またはストリーム URL'),
                          autocomplete='radio'),)),
        Spec('rb_query', 'rbquery', sources.cmd_rb_query, group='sources',
             desc=_d('Search stations on radio-browser.info', '去 radio-browser.info 搜电台', 'radio-browser.info でラジオ局を探す'),
             options=(Opt('keyword', _d('Station name', '电台名', '局名'), required=True),)),
        Spec('rb_play', 'rbplay', sources.cmd_rb_play, group='sources', joins_voice=True,
             desc=_d('Play a station from /rbquery by its ID', '用 ID 点 /rbquery 搜到的电台',
                     '/rbquery で見つけた局を ID で流す'),
             options=(Opt('id', _d('Station id from /rbquery', '/rbquery 结果里的 ID', '/rbquery の ID'), required=True),)),

        # ---- 本地曲库 ----
        Spec('play_file', 'file', sources.cmd_play_file, group='library', joins_voice=True,
             desc=_d('Queue a file or folder from the library', '点曲库里的文件或文件夹',
                     'ライブラリのファイルやフォルダを入れる'),
             options=(Opt('path', _d('Path, folder, or part of the path', '路径、文件夹或路径里的关键词',
                                     'パス・フォルダ・パスの一部'), required=True, autocomplete='file'),)),
        Spec('play_file_match', 'filematch', sources.cmd_play_file_match, group='library', joins_voice=True,
             desc=_d('Queue every file with this text in its name', '文件名里带这几个字的,全都点上',
                     'ファイル名にこの文字が入ってる曲をぜんぶ入れる'),
             options=(Opt('pattern', _d('Text to look for (upper or lower case, no matter)', '要找的字(大小写都行)',
                                        '探す文字(大文字小文字は気にしない)'), required=True),)),
        Spec('list_file', 'listfile', sources.cmd_list_file, group='library',
             desc=_d('See the files in the library', '看看曲库里有哪些文件', 'ライブラリのファイル一覧'),
             options=(Opt('pattern', _d('Only paths with this text', '只看路径里带这几个字的',
                                        'パスにこの文字が入ってるものだけ'),),)),
        Spec('search', 'search', library.cmd_search_library, group='library',
             desc=_d('Search the library (then /pick)', '搜曲库(再用 /pick 选)', 'ライブラリで探す(/pick で選ぶ)'),
             options=(Opt('keywords', _d('Keywords separated by spaces', '关键词,用空格隔开', 'キーワード(スペース区切り)'),
                          required=True),)),
        Spec('play_tag', 'tag', library.cmd_play_tags, group='library', joins_voice=True,
             desc=_d('Queue every song with these tags', '带这些标签的歌,全都点上', 'このタグの曲をぜんぶ入れる'),
             options=(tags_opt,)),
        Spec('find_tagged', 'findtagged', library.cmd_find_tagged, group='library',
             desc=_d('Find songs with these tags (then /pick)', '找带这些标签的歌(再用 /pick 选)',
                     'このタグの曲を探す(/pick で選ぶ)'),
             options=(tags_opt,)),
        Spec('add_tag', 'addtag', library.cmd_add_tag, group='library',
             desc=_d('Tag a song in the queue (the current one by default)', '给队列里的歌贴标签(不填就是现在这首)',
                     'キューの曲にタグをつける(指定なしなら再生中の曲)'),
             options=(Opt('index', _d('Queue number, or * for every song', '队列序号,* 表示全部', 'キュー番号、* で全曲'),
                          autocomplete='queue'), tags_opt)),
        Spec('remove_tag', 'untag', library.cmd_remove_tag, group='library',
             desc=_d('Take tags off a song in the queue (* takes all)', '撕掉队列里某首歌的标签(* 就是全撕掉)',
                     'キューの曲からタグを外す(* で全部)'),
             options=(Opt('index', _d('Queue number, or * for every song', '队列序号,* 表示全部', 'キュー番号、* で全曲'),
                          autocomplete='queue'),
                      Opt('tags', _d('Tags separated by ",", or * for all', '标签(用 "," 分隔),* 表示全部',
                                     'タグ(「,」区切り)、* で全部'), required=True, autocomplete='tag'))),
        Spec('delete_from_library', 'delete', library.cmd_delete_from_library, group='library', owner_only=True,
             desc=_d('Delete songs from your last search from the library', '把刚才搜到的歌从曲库里删掉',
                     'さっきの検索結果の曲をライブラリから削除'),
             options=(Opt('indexes', _d('Numbers separated by spaces', '序号,空格分隔', '番号(スペース区切り)'),
                          required=True),)),

        # ---- 个人歌单 ----
        Spec('bind', 'bind', personal.cmd_bind, group='personal', ephemeral=True, outside_channel=True,
             desc=_d('Link your Discord account to the web UI', '把 Discord 账号绑定到网页', 'Discord アカウントを Web UI と連携'),
             options=(Opt('code', _d('6-digit code from the web UI (avatar → Link Discord)',
                                     '网页上生成的 6 位码(头像 → 绑定 Discord)',
                                     'Web UI で発行した 6 桁のコード(アバター → Discord 連携)'), required=True),)),
        Spec('unbind', 'unbind', personal.cmd_unbind, group='personal', ephemeral=True, outside_channel=True,
             desc=_d('Unlink your Discord account from the web UI', '解除 Discord 账号与网页的绑定',
                     'Discord アカウントと Web UI の連携を解除')),
        Spec('my_playlist', 'mylist', personal.cmd_my_playlist, group='personal', joins_voice=True,
             desc=_d('See your playlists, or queue one', '看看我的歌单,或者把一张都点上',
                     '自分のプレイリストを見る、キューに入れる'),
             options=(Opt('playlist', _d('Name or number', '歌单名或序号', '名前か番号'), autocomplete='playlist'),
                      Opt('shuffle', _d('Shuffle it first', '先洗个牌再排进去', '混ぜてから入れる'), kind='bool'))),
        Spec('favorite', 'fav', personal.cmd_favorite, group='personal',
             desc=_d('Keep the current song in a playlist (My Favorites by default)', '喜欢这首?收进歌单(默认「我喜欢的音乐」)',
                     'いまの曲をプレイリストに入れる(指定なしならお気に入り)'),
             options=(Opt('playlist', _d('Playlist name', '歌单名', 'プレイリスト名'), autocomplete='playlist'),)),

        # ---- 网页 ----
        Spec('requests_webinterface_access', 'web', web.cmd_web_access, group='other', ephemeral=True,
             outside_channel=True,
             desc=_d('Get the link to the web panel', '要一个网页的链接', 'Web のリンクをもらう')),
        Spec('change_user_password', 'password', web.cmd_user_password, group='other', ephemeral=True,
             outside_channel=True,
             desc=_d('Set your web interface password (password auth only)', '设置网页登录密码(仅密码认证模式)',
                     'Web のパスワードを設定(パスワード認証時のみ)'),
             options=(Opt('password', _d('New password', '新密码', '新しいパスワード'), required=True),)),
        Spec('help', 'help', admin.cmd_help, group='other', ephemeral=True, outside_channel=True,
             desc=_d('See everything the bot can do', '看看都有哪些命令', 'コマンド一覧')),
        Spec('version', 'version', admin.cmd_version, group='other', ephemeral=True, outside_channel=True,
             desc=_d('Which version is the bot on?', '看看 bot 是哪个版本', 'bot のバージョンを見る')),

        # ---- 服务器管理员:只管本服务器 ----
        Spec('max_volume', 'maxvolume', volume.cmd_max_volume, group='admin', admin=True,
             desc=_d('Show or set the maximum volume in this server', '查看或设置本服务器的最大音量',
                     'このサーバーの最大音量を表示・設定'),
             options=(Opt('percent', _d('0–100', '0–100', '0–100'), kind='int', min=0, max=100),)),
        Spec('user_ban', 'userban', admin.cmd_user_ban, group='admin', admin=True, ephemeral=True,
             outside_channel=True,
             desc=_d('Ban a user from using the bot in this server', '禁止某人在本服务器使用 bot',
                     'このサーバーでのユーザーの利用を禁止'),
             options=(opt_user(required=True),)),
        Spec('user_unban', 'userunban', admin.cmd_user_unban, group='admin', admin=True, ephemeral=True,
             outside_channel=True,
             desc=_d("Lift a user's ban in this server", '解除某人在本服务器的封禁', 'このサーバーでの利用禁止を解除'),
             options=(opt_user(required=True),)),
        Spec('url_ban', 'urlban', admin.cmd_url_ban, group='admin', admin=True, ephemeral=True,
             outside_channel=True,
             desc=_d('Ban a URL in this server (the current song by default)', '在本服务器封禁链接(默认当前歌曲)',
                     'このサーバーで URL を禁止(既定は再生中の曲)'),
             options=(opt_url(required=False),)),
        Spec('url_unban', 'urlunban', admin.cmd_url_unban, group='admin', admin=True, ephemeral=True,
             outside_channel=True,
             desc=_d('Unban a URL in this server', '解封本服务器封禁的链接', 'このサーバーでの URL の禁止を解除'),
             options=(opt_url(),)),
        Spec('ban_list', 'banlist', admin.cmd_ban_list, group='admin', admin=True, ephemeral=True,
             outside_channel=True,
             desc=_d("List this server's banned users and URLs", '列出本服务器封禁的用户和链接',
                     'このサーバーで禁止中のユーザーと URL の一覧')),

        # ---- bot 主人:全局 / 运维 ----
        Spec('global_ban', 'globalban', admin.cmd_global_ban, group='owner', owner_only=True, ephemeral=True,
             outside_channel=True,
             desc=_d('Ban a user and/or URL in every server (no argument: the current song)',
                     '在所有服务器封禁用户和 / 或链接(都不填:当前歌曲)',
                     '全サーバーでユーザー/URL を禁止(引数なしで再生中の曲)'),
             options=(opt_user(), opt_url(required=False))),
        Spec('global_unban', 'globalunban', admin.cmd_global_unban, group='owner', owner_only=True,
             ephemeral=True, outside_channel=True,
             desc=_d('Lift a global user and/or URL ban', '解除全局的用户 / 链接封禁', '全体の利用禁止/URL 禁止を解除'),
             options=(opt_user(), opt_url(required=False))),
        Spec('global_ban_list', 'globalbanlist', admin.cmd_global_ban_list, group='owner', owner_only=True,
             ephemeral=True, outside_channel=True,
             desc=_d('List global bans and the URL whitelist', '列出全局封禁和链接白名单',
                     '全体の禁止リストと URL ホワイトリスト')),
        Spec('url_whitelist', 'urlwhitelist', admin.cmd_url_whitelist, group='owner', owner_only=True,
             ephemeral=True, outside_channel=True,
             desc=_d('Whitelist a URL everywhere (exempt from the length limit)', '把链接加入全局白名单(不受时长限制)',
                     'URL を全体のホワイトリストに追加(長さ制限の対象外)'), options=(opt_url(),)),
        Spec('url_unwhitelist', 'urlunwhitelist', admin.cmd_url_unwhitelist, group='owner', owner_only=True,
             ephemeral=True, outside_channel=True,
             desc=_d('Remove a URL from the whitelist', '把链接移出白名单', 'URL をホワイトリストから削除'),
             options=(opt_url(),)),
        Spec('rescan', 'rescan', library.cmd_refresh_cache, group='owner', owner_only=True, ephemeral=True,
             outside_channel=True,
             desc=_d('Rescan the local music folder', '重新扫描本地音乐文件夹', 'ローカル音楽フォルダを再スキャン')),
        Spec('drop_database', 'dropdatabase', library.cmd_drop_database, group='owner', owner_only=True,
             ephemeral=True, outside_channel=True,
             desc=_d('Wipe all settings (every server) and the music library', '清空所有设置(所有服务器)和曲库',
                     '全設定(全サーバー)とライブラリを消去')),
        Spec('add_webinterface_user', 'webuseradd', web.cmd_web_user_add, group='owner', owner_only=True,
             ephemeral=True, outside_channel=True,
             desc=_d('Allow a user to log in to the web UI (password auth)', '允许某人登录网页(密码认证模式)',
                     'Web UI へのログインを許可(パスワード認証)'),
             options=(Opt('name', _d('Discord username (not the server nickname)', 'Discord 用户名(不是服务器昵称)', 'Discord のユーザー名(サーバーのニックネームではない)'), required=True),)),
        Spec('remove_webinterface_user', 'webuserdel', web.cmd_web_user_remove, group='owner', owner_only=True,
             ephemeral=True, outside_channel=True,
             desc=_d('Revoke web UI access (password auth)', '取消某人的网页登录权限(密码认证模式)',
                     'Web UI へのアクセスを取り消す(パスワード認証)'),
             options=(Opt('name', _d('Discord username (not the server nickname)', 'Discord 用户名(不是服务器昵称)', 'Discord のユーザー名(サーバーのニックネームではない)'), required=True),)),
        Spec('list_webinterface_user', 'webuserlist', web.cmd_web_user_list, group='owner', owner_only=True,
             ephemeral=True, outside_channel=True,
             desc=_d('List users allowed to use the web UI (password auth)', '列出可以登录网页的人(密码认证模式)',
                     'Web UI を使えるユーザーの一覧(パスワード認証)')),
        Spec('update', 'update', admin.cmd_update, group='owner', owner_only=True, ephemeral=True,
             outside_channel=True,
             desc=_d('Upgrade yt-dlp and spotdl (restart to apply)', '升级 yt-dlp 和 spotdl(重启后生效)',
                     'yt-dlp と spotdl を更新(再起動で反映)')),
        Spec('kill', 'kill', admin.cmd_kill, group='owner', owner_only=True, ephemeral=True, outside_channel=True,
             desc=_d('Shut the bot down (every server)', '关闭 bot(所有服务器)', 'bot を終了(全サーバー)')),
    ]


def configured_specs(config=None):
    """套用 [commands] 段的改名,并校验名字。返回 [(slash 名, Spec)]。"""
    out = []
    seen = set()
    for spec in specs():
        name = spec.name
        if config is not None and config.has_option('commands', spec.key):
            raw = (config.get('commands', spec.key) or '').split(',')[0].strip().lower()
            if raw:
                name = raw
        if not NAME_RE.match(name):
            raise ValueError(f"[commands] {spec.key} = {name!r} is not a valid slash command name "
                             "(1-32 characters: lowercase letters, digits, '-' or '_')")
        if name in seen:
            raise ValueError(f"[commands] slash command name {name!r} is used twice")
        seen.add(name)
        out.append((name, spec))
    return out


def text_for(desc, language):
    """按 bot 的语言(en_US / zh_CN / ja_JP)取说明文字,缺了就用英文。"""
    locale = LANG_TO_LOCALE.get(language, 'en')
    return desc.get(locale) or desc['en']


GROUP_TITLES = {
    'control': _d('Playback', '播放控制', '再生'),
    'queue': _d('Queue', '队列', 'キュー'),
    'sources': _d('Add music', '点歌', '曲の追加'),
    'library': _d('Music library', '本地曲库', 'ライブラリ'),
    'personal': _d('Personal playlists', '个人歌单', 'マイプレイリスト'),
    'other': _d('Other', '其他', 'その他'),
    'admin': _d('Server admin', '服务器管理员', 'サーバー管理者'),
    'owner': _d('Bot owner', 'bot 主人', 'bot のオーナー'),
}


def help_lines(language, include_admin=False, config=None, include_owner=False):
    """/help 的内容(HTML,交给 GuildLink 转 Markdown)。按分组列出命令和参数。
    服务器管理员命令只给管理员看,bot 主人命令只给 bot 主人看。"""
    import html
    groups = {}
    for name, spec in configured_specs(config):
        if spec.owner_only and not include_owner:
            continue
        if spec.admin and not include_admin:
            continue
        groups.setdefault(spec.group, []).append((name, spec))
    lines = []
    for group in GROUP_TITLES:
        if group not in groups:
            continue
        lines.append(f"<b>{html.escape(text_for(GROUP_TITLES[group], language))}</b>")
        for name, spec in groups[group]:
            args = ' '.join((f"{o.name}" if o.required else f"[{o.name}]") for o in spec.options)
            args = f" <i>{html.escape(args)}</i>" if args else ''
            lines.append(f"<code>/{name}</code>{args} — {html.escape(text_for(spec.desc, language))}")
    return lines
