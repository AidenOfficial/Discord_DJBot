# coding=utf-8
import html
import logging
import re

from constants import tr_cli as tr
import util
import variables as var
import web_search
from pyradios import RadioBrowser
from database import Condition
from media import song_name
from media.item import dict_to_item
from media.cache import get_cached_wrapper_from_scrap, get_cached_wrapper, get_cached_wrapper_from_dict, \
    get_cached_wrappers_from_dicts, tag_group
from media.url_from_playlist import get_playlist_info
from bot import library_scope
from bot.discord_format import chat_text
from bot.limits import limits_for

from . import _shared
from ._shared import (ITEMS_PER_PAGE, send_multi_lines, send_multi_lines_in_channel,
                      send_item_added_message)

log = logging.getLogger("bot")


def cmd_play_file(bot, user, text, command, parameter, do_not_refresh_cache=False):
    # assume parameter is a path
    def scoped(condition):
        return library_scope.restrict(condition, bot.guild_id)

    music_wrappers = get_cached_wrappers_from_dicts(
        var.music_db.query_music(scoped(Condition().and_equal('path', parameter))), user)
    if music_wrappers:
        bot.playlist.append(music_wrappers[0])
        log.info("cmd: add to playlist: " + music_wrappers[0].format_debug_string())
        send_item_added_message(bot, music_wrappers[0], len(bot.playlist) - 1, text)
        return

    # assume parameter is a folder
    music_wrappers = get_cached_wrappers_from_dicts(var.music_db.query_music(scoped(Condition()
                                                                                    .and_equal('type', 'file')
                                                                                    .and_like('path', parameter + '%'))),
                                                    user)
    if music_wrappers:
        msgs = [tr('multiple_file_added')]

        for music_wrapper in music_wrappers:
            log.info("cmd: add to playlist: " + music_wrapper.format_debug_string())
            msgs.append("<b>{:s}</b> ({:s})".format(song_name.chat(music_wrapper, bot.guild_id),
                                                    chat_text(music_wrapper.item().path)))

        bot.playlist.extend(music_wrappers)

        send_multi_lines_in_channel(bot, msgs)
        return

    # try to do a partial match
    matches = var.music_db.query_music(scoped(Condition()
                                              .and_equal('type', 'file')
                                              .and_like('path', '%' + parameter + '%', case_sensitive=False)))
    if len(matches) == 1:
        music_wrapper = get_cached_wrapper_from_dict(matches[0], user)
        bot.playlist.append(music_wrapper)
        log.info("cmd: add to playlist: " + music_wrapper.format_debug_string())
        send_item_added_message(bot, music_wrapper, len(bot.playlist) - 1, text)
        return
    elif len(matches) > 1:
        _shared.set_shortlist(bot, matches)
        # Play the best (first) match right away so the common case is a single
        # command, but still list every candidate so the user can pick a
        # different one with !sl if the guess was wrong.
        music_wrapper = get_cached_wrapper_from_dict(matches[0], user)
        bot.playlist.append(music_wrapper)
        log.info("cmd: add to playlist: " + music_wrapper.format_debug_string())
        msgs = [tr('played_best_match', item=song_name.chat(matches[0], bot.guild_id))]
        for index, match in enumerate(matches):
            msgs.append("<b>{:d}</b> - <b>{:s}</b> ({:s})".format(
                index + 1, song_name.chat(match, bot.guild_id), chat_text(match['path'])))
        msgs.append(tr("shortlist_instruction"))
        send_multi_lines(bot, msgs, text)
        return

    if do_not_refresh_cache:
        bot.send_msg(tr("no_file"), text)
    else:
        var.cache.build_dir_cache()
        cmd_play_file(bot, user, text, command, parameter, do_not_refresh_cache=True)


def cmd_play_file_match(bot, user, text, command, parameter, do_not_refresh_cache=False):
    if parameter:
        file_dicts = var.music_db.query_music(library_scope.restrict(Condition().and_equal('type', 'file'),
                                                                     bot.guild_id))
        msgs = [tr('multiple_file_added') + "<ul>"]
        try:
            count = 0
            music_wrappers = []
            for file_dict in file_dicts:
                file = file_dict['title']
                # 按字面量匹配(不区分大小写)。以前直接把用户输入当正则,
                # 一条 (\w+\s?)*$ 就能让整个进程卡死几分钟(正则匹配期间不释放 GIL)。
                match = re.search(re.escape(parameter), file, re.IGNORECASE)
                if match and match[0]:
                    count += 1
                    music_wrapper = get_cached_wrapper(dict_to_item(file_dict), user)
                    music_wrappers.append(music_wrapper)
                    log.info("cmd: add to playlist: " + music_wrapper.format_debug_string())
                    msgs.append("<li><b>{}</b> ({})</li>".format(song_name.chat(music_wrapper, bot.guild_id),
                                                                 chat_text(file[:match.span()[0]])
                                                                 + "<b style='color:pink'>"
                                                                 + chat_text(file[match.span()[0]: match.span()[1]])
                                                                 + "</b>"
                                                                 + chat_text(file[match.span()[1]:])
                                                                 ))

            if count != 0:
                msgs.append("</ul>")
                bot.playlist.extend(music_wrappers)
                send_multi_lines_in_channel(bot, msgs, "")
            else:
                if do_not_refresh_cache:
                    bot.send_msg(tr("no_file"), text)
                else:
                    var.cache.build_dir_cache()
                    cmd_play_file_match(bot, user, text, command, parameter, do_not_refresh_cache=True)

        except re.error as e:
            msg = tr('wrong_pattern', error=str(e))
            bot.send_msg(msg, text)
    else:
        bot.send_msg(tr('bad_parameter', command=command), text)


def cmd_play_url(bot, user, text, command, parameter):
    url = util.get_url_from_input(parameter)
    if url and not util.is_public_url(url):
        bot.send_msg(tr('bad_url'), text)
        return
    if url:
        music_wrapper = get_cached_wrapper_from_scrap(type='url', url=url, user=user)
        bot.playlist.append(music_wrapper)

        log.info("cmd: add to playlist: " + music_wrapper.format_debug_string())
        send_item_added_message(bot, music_wrapper, len(bot.playlist) - 1, text)

        if len(bot.playlist) == 2:
            # If I am the second item on the playlist. (I am the next one!)
            bot.async_download_next()
    else:
        bot.send_msg(tr('bad_parameter', command=command), text)



def cmd_play_playlist(bot, user, text, command, parameter):
    offset = 0  # if you want to start the playlist at a specific index
    try:
        offset = int(parameter.split(" ")[-1])
    except ValueError:
        pass

    url = util.get_url_from_input(parameter)
    if url and not util.is_public_url(url):
        bot.send_msg(tr('bad_url'), text)
        return
    if url:
        log.debug(f"cmd: fetching media info from playlist url {util.for_log(url)}")
        items = get_playlist_info(url=url, start_index=offset, user=user,
                                  limit=limits_for(bot.guild_id).max_playlist_tracks)
        if len(items) > 0:
            wrappers = [get_cached_wrapper_from_scrap(**item) for item in items]
            if len(wrappers) > 1:
                # 整个播放列表在网页队列里折叠成一组
                tag_group(wrappers, items[0].get('playlist_title') or url, 'url_playlist', url)
            items = bot.playlist.extend(wrappers)
            for music in items:
                log.info("cmd: add to playlist: " + music.format_debug_string())
        else:
            bot.send_msg(tr("playlist_fetching_failed"), text)
    else:
        bot.send_msg(tr('bad_parameter', command=command), text)


def cmd_play_radio(bot, user, text, command, parameter):
    if not parameter:
        all_radio = var.config.items('radio')
        msg = tr('preconfigurated_radio')
        for i in all_radio:
            comment = ""
            if len(i[1].split(maxsplit=1)) == 2:
                comment = " - " + i[1].split(maxsplit=1)[1]
            msg += "<br />" + i[0] + comment
        bot.send_msg(msg, text)
    else:
        if var.config.has_option('radio', parameter):
            parameter = var.config.get('radio', parameter)
            parameter = parameter.split()[0]
        elif util.get_url_from_input(parameter) and not util.is_public_url(util.get_url_from_input(parameter)):
            # 配置里的预设电台是管理员填的(可以是局域网的 Icecast);用户直接给的链接不能指向内网
            bot.send_msg(tr('bad_url'), text)
            return
        url = util.get_url_from_input(parameter)
        if url:
            music_wrapper = get_cached_wrapper_from_scrap(type='radio', url=url, user=user)

            bot.playlist.append(music_wrapper)
            log.info("cmd: add to playlist: " + music_wrapper.format_debug_string())
            send_item_added_message(bot, music_wrapper, len(bot.playlist) - 1, text)
        else:
            bot.send_msg(tr('bad_url'), text)


def _table_head(*cells):
    return '<table><tr>' + ''.join(f'<th>{cell}</th>' for cell in cells) + '</tr>'


def cmd_rb_query(bot, user, text, command, parameter):
    log.info('cmd: Querying radio stations')
    if not parameter:
        log.debug('rbquery without parameter')
        bot.send_msg(tr('bad_parameter', command=command), text)
    else:
        log.debug('cmd: Found query parameter: ' + util.for_log(parameter))
        rb = RadioBrowser()
        rb_stations = rb.search(name=parameter, name_exact=False)
        msg = tr('rb_query_result')
        msg += '\n' + _table_head('ID', tr('table_station'), tr('table_genre'), tr('table_quality'),
                                  tr('table_country'))
        if not rb_stations:
            log.debug(f"cmd: No matches found for rbquery {util.for_log(parameter)}")
            bot.send_msg(tr('rb_no_match', query=html.escape(parameter)), text)
        else:
            # everything from Radio Browser is written by whoever listed the station
            for s in rb_stations:
                station_id = chat_text(s['stationuuid'])
                station_name = chat_text(s['name'])
                country = chat_text(s['countrycode'])
                codec = chat_text(s['codec'])
                bitrate = chat_text(s['bitrate'])
                genre = chat_text(s['tags'])
                msg += f"<tr><td>{station_id}</td><td>{station_name}</td><td>{genre}</td><td>{codec}/{bitrate}</td><td>{country}</td></tr>"
            msg += '</table>'
            # Full message as html table
            if len(msg) <= 5000:
                bot.send_msg(msg, text)
            # Shorten message if message too long (stage I)
            else:
                log.debug('Result too long stage I')
                msg = tr('rb_query_result')
                msg += '\n' + _table_head('ID', tr('table_station'))
                for s in rb_stations:
                    station_id = chat_text(s['stationuuid'])
                    station_name = chat_text(s['name'])
                    msg += f'<tr><td>{station_id}</td><td>{station_name}</td>'
                msg += '</table>'
                if len(msg) <= 5000:
                    bot.send_msg(msg, text)
                # Shorten message if message too long (stage II)
                else:
                    log.debug('Result too long stage II')
                    msg = tr('rb_query_result')
                    for s in rb_stations:
                        station_id = chat_text(s['stationuuid'])
                        station_name = chat_text(s['name'][:12])
                        msg += f'<br>{station_id} - {station_name}'
                    if len(msg) <= 5000:
                        bot.send_msg(msg, text)
                    # Message still too long
                    else:
                        bot.send_msg(tr('rb_too_many'), text)


def cmd_rb_play(bot, user, text, command, parameter):
    log.debug('cmd: Play a station by ID')
    if not parameter:
        log.debug('rbplay without parameter')
        msg = tr('rb_play_empty')
        bot.send_msg(msg, text)
    else:
        log.debug('cmd: Retreiving url for station ID ' + util.for_log(parameter))
        rb = RadioBrowser()
        rstation = rb.station_by_uuid(parameter)
        stationname = rstation[0]['name']
        country = rstation[0]['countrycode']
        codec = rstation[0]['codec']
        bitrate = rstation[0]['bitrate']
        genre = rstation[0]['tags']
        homepage = rstation[0]['homepage']
        url = rstation[0]['url']
        if url != "-1":
            msg = tr('rb_added') + _table_head('ID', tr('table_station'), tr('table_genre'), tr('table_quality'),
                                               tr('table_country'), tr('table_website')) + \
                (f"<tr><td>{chat_text(parameter)}</td><td>{chat_text(stationname)}</td><td>{chat_text(genre)}</td>"
                 f"<td>{chat_text(codec)}/{chat_text(bitrate)}</td><td>{chat_text(country)}</td>"
                 f"<td>{chat_text(homepage)}</td></tr></table>")
            bot.send_msg(msg, text)
            log.info('cmd: Found url: ' + util.for_log(url))
            music_wrapper = get_cached_wrapper_from_scrap(type='radio', url=url, name=stationname, user=user)
            bot.playlist.append(music_wrapper)
            log.info("cmd: add to playlist: " + music_wrapper.format_debug_string())
            bot.async_download_next()
        else:
            log.info('cmd: No playable url found.')
            bot.send_msg(tr('rb_unplayable'), text)


YT_SEARCH_LIMIT = 20
YT_ITEMS_PER_PAGE = 5
# 每个用户自己的 /ysearch 结果和当前页:user -> (results, page)。按会话(服务器)分开存


def _yt_search_state(bot):
    state = getattr(bot, 'yt_search_state', None)
    if state is None:
        state = bot.yt_search_state = {}
    return state


def _yt_search(query, limit=YT_SEARCH_LIMIT):
    """与 Web 搜索同一套 yt-dlp ytsearch;失败返回 None。"""
    try:
        return web_search.search_youtube(query, limit)
    except Exception as e:
        log.error(f"cmd: youtube search failed: {util.for_log(e)}")
        return None


def _yt_show_page(bot, text, results, page):
    start = page * YT_ITEMS_PER_PAGE
    shown = results[start:start + YT_ITEMS_PER_PAGE]
    _shared.set_shortlist(bot, [{'type': 'url', 'url': r['url'], 'title': r['title']} for r in shown])
    bot.send_msg(tr('yt_result', result_table=_yt_format_result(shown)), text)


def cmd_yt_search(bot, user, text, command, parameter):
    if not parameter:
        bot.send_msg(tr('bad_parameter', command=command), text)
        return

    if parameter.startswith("-n"):
        results, page = _yt_search_state(bot).get(user, ([], 0))
        page += 1
        if len(results) > page * YT_ITEMS_PER_PAGE:
            _yt_search_state(bot)[user] = (results, page)
            _yt_show_page(bot, text, results, page)
        else:
            bot.send_msg(tr('yt_no_more'), text)
        return

    results = _yt_search(parameter)
    if results:
        _yt_search_state(bot)[user] = (results, 0)
        _yt_show_page(bot, text, results, 0)
    else:
        bot.send_msg(tr('yt_query_error'), text)


def _yt_format_result(results):
    msg = _table_head(tr('table_number'), tr('table_title'), tr('table_uploader'))
    for index, item in enumerate(results):
        msg += '<tr><td>{index:d}</td><td>{title}</td><td>{uploader}</td></tr>'.format(
            index=index + 1, title=chat_text(item['title']), uploader=chat_text(item['uploader']))
    msg += '</table>'

    return msg


def cmd_yt_play(bot, user, text, command, parameter):
    if not parameter:
        bot.send_msg(tr('bad_parameter', command=command), text)
        return
    results = _yt_search(parameter, limit=1)
    if results:
        cmd_play_url(bot, user, text, command, results[0]['url'])
    else:
        bot.send_msg(tr('yt_query_error'), text)


def cmd_list_file(bot, user, text, command, parameter):

    files = var.music_db.query_music(library_scope.restrict(Condition().and_equal('type', 'file'), bot.guild_id)
                                     .order_by('path'))

    _shared.set_shortlist(bot, files)

    msgs = [tr("multiple_file_found") + "<ul>"]
    try:
        count = 0
        for index, file in enumerate(files):
            if parameter:
                match = re.search(re.escape(parameter), file['path'], re.IGNORECASE)  # 字面量,同 /filematch
                if not match:
                    continue

            count += 1
            if count > ITEMS_PER_PAGE:
                break
            msgs.append("<li><b>{:d}</b> - <b>{:s}</b> ({:s})</li>".format(
                index + 1, song_name.chat(file, bot.guild_id), chat_text(file['path'])))

        if count != 0:
            msgs.append("</ul>")
            if count > ITEMS_PER_PAGE:
                msgs.append(tr("records_omitted"))
            msgs.append(tr("shortlist_instruction"))
            send_multi_lines(bot, msgs, text, "")
        else:
            bot.send_msg(tr("no_file"), text)

    except re.error as e:
        msg = tr('wrong_pattern', error=str(e))
        bot.send_msg(msg, text)


