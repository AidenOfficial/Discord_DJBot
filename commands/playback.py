# coding=utf-8
import logging
import threading
from urllib.parse import urlparse

from constants import tr_cli as tr
import util
import variables as var
from bot.discord_format import chat_text
from bot.now_playing import mode_label
from database import shown_tags
from media import lyrics, song_name

from ._shared import send_multi_lines
from .streaming import _cancel_spotify_feeders

log = logging.getLogger("bot")


# Accepted !mode arguments -> canonical playlist mode. Lets users type short
# forms (e.g. "1" or "loop") instead of the full "one-shot"/"repeat" names.
# The canonical values on the right are the only ones media.playlist understands.
MODE_ALIASES = {
    "1": "one-shot", "one": "one-shot", "once": "one-shot",
    "oneshot": "one-shot", "one-shot": "one-shot",
    "2": "repeat", "loop": "repeat", "repeat": "repeat",
    "3": "random", "rand": "random", "shuffle": "random", "random": "random",
    "4": "autoplay", "auto": "autoplay", "autoplay": "autoplay",
    "5": "single", "single": "single", "loopone": "single", "loop1": "single",
}



def _is_spotify_host(url):
    """按主机名认 Spotify 链接(不能用子串:https://x.com/?spotify.com 不是 Spotify)。"""
    host = (urlparse(url).hostname or '').lower()
    return host == 'spotify.com' or host.endswith('.spotify.com')


def _play_query(bot, user, text, command, query):
    """/play 后面跟的不是队列序号:按内容分给对应的点歌命令。"""
    from . import sources, streaming
    url = util.get_url_from_input(query)
    if url and _is_spotify_host(url):
        return streaming.cmd_play_spotify(bot, user, text, command, query)
    if not url and util.get_bilibili_url_from_input(query):
        return streaming.cmd_play_bilibili(bot, user, text, command, query)
    if url:
        return sources.cmd_play_url(bot, user, text, command, query)
    return sources.cmd_yt_play(bot, user, text, command, query)


def cmd_play(bot, user, text, command, parameter):
    params = parameter.split()
    index = -1
    start_at = 0
    if len(params) > 0 and not params[0].isdigit():
        # Discord 习惯:/play 歌名 或 /play 链接 直接点歌
        _play_query(bot, user, text, command, parameter.strip())
        if bot.is_pause and len(bot.playlist) > 0:
            bot.resume()
        return
    if len(params) > 0:
        if params[0].isdigit() and 1 <= int(params[0]) <= len(bot.playlist):
            index = int(params[0])
        else:
            bot.send_msg(tr('invalid_index', index=parameter), text)
            return

        if len(params) > 1:
            try:
                start_at = util.parse_time(params[1])
            except ValueError:
                bot.send_msg(tr('bad_parameter', command=command), text)
                return

    if len(bot.playlist) > 0:
        if index != -1:
            bot.play(int(index) - 1, start_at)

        elif bot.is_pause:
            bot.resume()
        elif bot.playlist.current_item():
            bot.send_msg(bot.playlist.current_item().format_current_playing(bot.guild_id), text)
    else:
        bot.is_pause = False
        bot.send_msg(tr('queue_empty'), text)


def cmd_pause(bot, user, text, command, parameter):
    bot.pause()
    # 回复发命令的人(面板按钮触发时不回复,面板自己会变成"已暂停"),不再另发一条频道公告
    bot.send_msg(tr('paused'), text)



def cmd_stop(bot, user, text, command, parameter):
    if var.config.getboolean("bot", "clear_when_stop_in_oneshot") \
            and bot.playlist.mode == 'one-shot':
        cmd_clear(bot, user, text, command, parameter)
    else:
        bot.stop()
    bot.send_msg(tr('stopped'), text)


def cmd_clear(bot, user, text, command, parameter):
    _cancel_spotify_feeders(bot)
    bot.clear()
    bot.send_msg(tr('cleared'), text)



def cmd_stop_and_getout(bot, user, text, command, parameter):
    _cancel_spotify_feeders(bot)
    bot.stop()
    if bot.playlist.mode == "one-shot":
        bot.playlist.clear()
    bot.update_activity(None)
    bot.send_msg(tr('left_channel'), text)
    bot.leave_voice()



def cmd_current_music(bot, user, text, command, parameter):
    current = bot.playlist.current_item()  # 还没开始播(指针 -1)时没有当前曲
    if current:
        bot.send_msg(current.format_current_playing(bot.guild_id), text)
    else:
        bot.send_msg(tr('not_playing'), text)


LYRICS_WAIT = 10  # 还没查过时最多等几秒(在单独的线程里等,不占命令线程)
LYRICS_SOURCES = {'lrclib': 'LRCLIB', 'netease': 'lyrics_source_netease'}  # 后者是语言文件里的键


def cmd_lyrics(bot, user, text, command, parameter):
    if not lyrics.enabled():
        bot.send_msg(tr('lyrics_disabled'), text)
        return
    current = bot.playlist.current_item()
    if not current:
        bot.send_msg(tr('not_playing'), text)
        return
    item = current.item()
    ident = lyrics.identity(item)
    if ident is None or not song_name.lyrics_allowed(item, bot.guild_id):
        bot.send_msg(tr('lyrics_unknown_song'), text)
        return
    if ident == 'waiting':
        bot.send_msg(tr('lyrics_waiting'), text)
        return
    data = lyrics.get(item)
    if data is not None:
        _send_lyrics(bot, text, item, data)
        return
    threading.Thread(target=lambda: _send_lyrics(bot, text, item, lyrics.wait(item, LYRICS_WAIT)),
                     name='LyricsReply', daemon=True).start()


def _send_lyrics(bot, text, item, data):
    if data is None:
        bot.send_msg(tr('lyrics_pending'), text)
        return
    song = chat_text(f"{data.get('artist') or ''} - {data.get('title') or item.format_title()}".strip(' -'))
    if data['status'] == 'instrumental':
        bot.send_msg(tr('lyrics_instrumental', song=song), text)
    elif data['status'] != 'found':
        bot.send_msg(tr('lyrics_not_found', song=song), text)
    else:
        source = LYRICS_SOURCES.get(data.get('source'), data.get('source') or '')
        source = tr(source) if source.startswith('lyrics_') else source
        send_multi_lines(bot, [tr('lyrics_header', song=song, source=source)] + lyrics.chat_lines(data), text)


def cmd_skip(bot, user, text, command, parameter):
    bot.skip()
    if len(bot.playlist) == 0:
        bot.send_msg(tr('queue_empty'), text)


def cmd_last(bot, user, text, command, parameter):
    if len(bot.playlist) > 0:
        bot.interrupt()
        bot.playlist.point_to(len(bot.playlist) - 1 - 1)
    else:
        bot.send_msg(tr('queue_empty'), text)


def cmd_remove(bot, user, text, command, parameter):
    # Allow to remove specific music into the queue with a number
    if parameter and parameter.isdigit() and 0 < int(parameter) <= len(bot.playlist):

        index = int(parameter) - 1

        if index == bot.playlist.current_index:
            removed = bot.playlist[index]
            bot.send_msg(tr('removing_item',
                                      item=song_name.chat(removed, bot.guild_id)), text)
            log.info("cmd: delete from playlist: " + removed.format_debug_string())

        bot.remove_from_queue(index)

    else:
        bot.send_msg(tr('bad_parameter', command=command), text)



def cmd_queue(bot, user, text, command, parameter):
    if len(bot.playlist) == 0:
        msg = tr('queue_empty')
        bot.send_msg(msg, text)
    else:
        msgs = [tr('queue_contents')]
        for i, music in enumerate(bot.playlist):
            tags = ''
            if shown := shown_tags(music.item().tags):
                tags = "<sup>{}</sup>".format(chat_text(", ".join(shown)))
            if i == bot.playlist.current_index:
                newline = "<b style='color:orange'>{} ({}) {} </b> {}".format(i + 1, music.display_type(),
                                                                              song_name.chat(music, bot.guild_id), tags)
            else:
                newline = '<b>{}</b> ({}) {} {}'.format(i + 1, music.display_type(),
                                                        song_name.chat(music, bot.guild_id), tags)

            msgs.append(newline)

        send_multi_lines(bot, msgs, text)


def cmd_random(bot, user, text, command, parameter):
    bot.playlist.randomize()
    # 正在放的歌不再断一下,不说一声就看不出打乱了
    bot.send_msg(tr('queue_shuffled' if len(bot.playlist) else 'queue_empty'), text)


# !repeat 一次最多插入几遍;以前没有上限,!repeat 999999999 会卡住命令线程并吃光内存
MAX_REPEAT = 20


def cmd_repeat(bot, user, text, command, parameter):
    repeat = 1
    if parameter and parameter.isdigit():
        repeat = int(parameter)
    if not 1 <= repeat <= MAX_REPEAT:
        bot.send_msg(tr('bad_parameter', command=command), text)
        return

    music = bot.playlist.current_item()
    if music:
        for _ in range(repeat):
            bot.playlist.insert(
                bot.playlist.current_index + 1,
                music.again()
            )
            log.info("bot: add to playlist: " + music.format_debug_string())

        bot.send_channel_msg(tr("repeat", song=music.format_song_string(bot.guild_id), n=str(repeat)))
    else:
        bot.send_msg(tr("queue_empty"), text)


def cmd_autopilot(bot, user, text, command, parameter):
    """/autopilot 开 Autopilot;vibe:一句话 = Auto Autopilot;off:True 关掉。面板上的 Autopilot 按钮也走这里。"""
    from bot import autopilot
    options = getattr(text, 'options', None) or {}
    if options.get('off'):
        autopilot.stop(bot)
        bot.send_msg(tr('autopilot_off'), text)
        return
    vibe = options.get('vibe')
    person = f"discord:{getattr(text, 'actor', '')}" if getattr(text, 'actor', None) else str(user)
    error, wait = autopilot.start(bot, user, vibe if vibe is not None else autopilot.KEEP, person=person)
    if error == 'rate_limited':
        bot.send_msg(tr('autopilot_rate_limited', minutes=max(1, (wait + 59) // 60)), text)
    elif error == 'vibe_invalid':
        bot.send_msg(tr('autopilot_vibe_invalid', max=autopilot.VIBE_MAX), text)
    elif error == 'ai_off':
        bot.send_msg(tr('autopilot_ai_off'), text)
    elif error and getattr(text, 'silent', False):
        # 面板按钮不回复(结果看面板),可没歌可挑时面板不会变:在频道里说一声
        bot.send_channel_msg(tr('autopilot_empty_library'))
    elif error:
        bot.send_msg(tr('autopilot_empty_library'), text)
    elif vibe is not None:
        bot.send_msg(tr('autopilot_vibe_on', user=chat_text(user), vibe=chat_text(autopilot.clean_vibe(vibe))), text)
    else:
        bot.send_msg(tr('autopilot_on'), text)


def cmd_mode(bot, user, text, command, parameter):
    if not parameter:
        bot.send_msg(tr("current_mode", mode=mode_label(bot.playlist.mode)), text)
        return
    mode = MODE_ALIASES.get(parameter.strip().lower())
    if mode is None:
        bot.send_msg(tr('unknown_mode', mode=parameter), text)
    else:
        bot.switch_mode(mode)
        log.info(f"command: playback mode changed to {mode}.")
        bot.send_msg(tr("change_mode", mode=mode_label(mode), user=user), text)


