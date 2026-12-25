# coding=utf-8
import sqlite3

from constants import tr_cli as tr
import variables as var
from bot import library_scope
from bot.discord_format import chat_text
from database import DatabaseMigration, SettingsDatabase, MusicDatabase, shown_tags
from media import song_name
from media.item import dict_to_item, dicts_to_items
from media.cache import get_cached_wrapper_from_scrap, get_cached_wrapper_by_id, get_cached_wrappers_by_tags, \
    get_cached_wrapper, discard_everywhere
from util import for_log

from . import _shared
from ._shared import (log, ITEMS_PER_PAGE, send_multi_lines,
                      send_multi_lines_in_channel, send_item_added_message)


def _tag_note(tags):
    shown = shown_tags(tags)
    return " (<i>{}</i>)".format(chat_text(", ".join(shown))) if shown else ""


def cmd_play_tags(bot, user, text, command, parameter):
    if not parameter:
        bot.send_msg(tr('bad_parameter', command=command), text)
        return

    msgs = [tr('multiple_file_added') + "<ul>"]
    count = 0

    tags = parameter.split(",")
    tags = list(map(lambda t: t.strip(), tags))
    music_wrappers = get_cached_wrappers_by_tags(tags, user)
    for music_wrapper in music_wrappers:
        count += 1
        log.info("cmd: add to playlist: " + music_wrapper.format_debug_string())
        msgs.append("<li><b>{}</b>{}</li>".format(song_name.chat(music_wrapper, bot.guild_id),
                                                  _tag_note(music_wrapper.item().tags)))

    if count != 0:
        msgs.append("</ul>")
        bot.playlist.extend(music_wrappers)
        send_multi_lines_in_channel(bot, msgs, "")
    else:
        bot.send_msg(tr("no_file"), text)


def cmd_add_tag(bot, user, text, command, parameter):
    params = parameter.split(" ", 1)
    index = 0
    tags = []

    if len(params) == 2 and params[0].isdigit():
        index = params[0]
        tags = list(map(lambda t: t.strip(), params[1].split(",")))
    elif len(params) == 2 and params[0] == "*":
        index = "*"
        tags = list(map(lambda t: t.strip(), params[1].split(",")))
    else:
        index = str(bot.playlist.current_index + 1)
        tags = list(map(lambda t: t.strip(), parameter.split(",")))

    if tags[0]:
        if index.isdigit() and 1 <= int(index) <= len(bot.playlist):
            bot.playlist[int(index) - 1].add_tags(tags)
            log.info(f"cmd: add tags {for_log(', '.join(tags))} to song {bot.playlist[int(index) - 1].format_debug_string()}")
            bot.send_msg(tr("added_tags",
                                      tags=chat_text(", ".join(tags)),
                                      song=song_name.chat(bot.playlist[int(index) - 1], bot.guild_id)), text)
            return

        elif index == "*":
            for item in bot.playlist:
                item.add_tags(tags)
                log.info(f"cmd: add tags {for_log(', '.join(tags))} to song {item.format_debug_string()}")
            bot.send_msg(tr("added_tags_to_all", tags=chat_text(", ".join(tags))), text)
            return

    bot.send_msg(tr('bad_parameter', command=command), text)


def cmd_remove_tag(bot, user, text, command, parameter):
    params = parameter.split(" ", 1)
    index = 0
    tags = []

    if len(params) == 2 and params[0].isdigit():
        index = params[0]
        tags = list(map(lambda t: t.strip(), params[1].split(",")))
    elif len(params) == 2 and params[0] == "*":
        index = "*"
        tags = list(map(lambda t: t.strip(), params[1].split(",")))
    else:
        index = str(bot.playlist.current_index + 1)
        tags = list(map(lambda t: t.strip(), parameter.split(",")))

    if tags[0]:
        if index.isdigit() and 1 <= int(index) <= len(bot.playlist):
            if tags[0] != "*":
                bot.playlist[int(index) - 1].remove_tags(tags)
                log.info(f"cmd: remove tags {for_log(', '.join(tags))} from song {bot.playlist[int(index) - 1].format_debug_string()}")
                bot.send_msg(tr("removed_tags",
                                          tags=chat_text(", ".join(tags)),
                                          song=song_name.chat(bot.playlist[int(index) - 1], bot.guild_id)), text)
                return
            else:
                bot.playlist[int(index) - 1].clear_tags()
                log.info(f"cmd: clear tags from song {bot.playlist[int(index) - 1].format_debug_string()}")
                bot.send_msg(tr("cleared_tags",
                                          song=song_name.chat(bot.playlist[int(index) - 1], bot.guild_id)), text)
                return

        elif index == "*":
            if tags[0] != "*":
                for item in bot.playlist:
                    item.remove_tags(tags)
                    log.info(f"cmd: remove tags {for_log(', '.join(tags))} from song {item.format_debug_string()}")
                bot.send_msg(tr("removed_tags_from_all", tags=chat_text(", ".join(tags))), text)
                return
            else:
                for item in bot.playlist:
                    item.clear_tags()
                    log.info(f"cmd: clear tags from song {item.format_debug_string()}")
                bot.send_msg(tr("cleared_tags_from_all"), text)
                return

    bot.send_msg(tr('bad_parameter', command=command), text)


def cmd_find_tagged(bot, user, text, command, parameter):

    if not parameter:
        bot.send_msg(tr('bad_parameter', command=command), text)
        return

    msgs = [tr('multiple_file_found') + "<ul>"]
    count = 0

    tags = parameter.split(",")
    tags = list(map(lambda t: t.strip(), tags))

    music_dicts = var.music_db.query_music_by_tags(tags, guild_id=library_scope.scoped_guild(bot.guild_id),
                                                   hide_merged_in=bot.guild_id)
    _shared.set_shortlist(bot, music_dicts)

    for i, music_dict in enumerate(music_dicts):
        item = dict_to_item(music_dict)
        count += 1
        if count > ITEMS_PER_PAGE:
            break
        msgs.append("<li><b>{:d}</b> - <b>{}</b>{}</li>".format(i + 1, song_name.chat(item, bot.guild_id),
                                                                _tag_note(item.tags)))

    if count != 0:
        msgs.append("</ul>")
        if count > ITEMS_PER_PAGE:
            msgs.append(tr("records_omitted"))
        msgs.append(tr("shortlist_instruction"))
        send_multi_lines(bot, msgs, text, "")
    else:
        bot.send_msg(tr("no_file"), text)


def cmd_search_library(bot, user, text, command, parameter):
    if not parameter:
        bot.send_msg(tr('bad_parameter', command=command), text)
        return

    msgs = [tr('multiple_file_found') + "<ul>"]
    count = 0

    _keywords = parameter.split(" ")
    keywords = []
    for kw in _keywords:
        if kw:
            keywords.append(kw)

    music_dicts = var.music_db.query_music_by_keywords(keywords, guild_id=library_scope.scoped_guild(bot.guild_id),
                                                       hide_merged_in=bot.guild_id)
    if music_dicts:
        items = dicts_to_items(music_dicts)
        _shared.set_shortlist(bot, music_dicts)

        if len(items) == 1:
            music_wrapper = get_cached_wrapper(items[0], user)
            bot.playlist.append(music_wrapper)
            log.info("cmd: add to playlist: " + music_wrapper.format_debug_string())
            send_item_added_message(bot, music_wrapper, len(bot.playlist) - 1, text)
        else:
            for item in items:
                count += 1
                if count > ITEMS_PER_PAGE:
                    break
                msgs.append("<li><b>{:d}</b> - [{}] <b>{}</b>{}</li>".format(
                    count, item.display_type(), song_name.chat(item, bot.guild_id), _tag_note(item.tags)))

            if count != 0:
                msgs.append("</ul>")
                if count > ITEMS_PER_PAGE:
                    msgs.append(tr("records_omitted"))
                msgs.append(tr("shortlist_instruction"))
                send_multi_lines(bot, msgs, text, "")
            else:
                bot.send_msg(tr("no_file"), text)
    else:
        bot.send_msg(tr("no_file"), text)


def cmd_shortlist(bot, user, text, command, parameter):
    if parameter.strip() == "*":
        msgs = [tr('multiple_file_added') + "<ul>"]
        music_wrappers = []
        for kwargs in _shared.shortlist(bot):
            kwargs['user'] = user
            music_wrapper = get_cached_wrapper_from_scrap(**kwargs)
            music_wrappers.append(music_wrapper)
            log.info("cmd: add to playlist: " + music_wrapper.format_debug_string())
            msgs.append("<li>[{}] <b>{}</b></li>".format(music_wrapper.item().type,
                                                         song_name.chat(music_wrapper, bot.guild_id)))

        bot.playlist.extend(music_wrappers)

        msgs.append("</ul>")
        send_multi_lines_in_channel(bot, msgs, "")
        return

    try:
        indexes = [int(i) for i in parameter.split(" ")]
    except ValueError:
        bot.send_msg(tr('bad_parameter', command=command), text)
        return

    if len(indexes) > 1:
        msgs = [tr('multiple_file_added') + "<ul>"]
        music_wrappers = []
        for index in indexes:
            if 1 <= index <= len(_shared.shortlist(bot)):
                kwargs = _shared.shortlist(bot)[index - 1]
                kwargs['user'] = user
                music_wrapper = get_cached_wrapper_from_scrap(**kwargs)
                music_wrappers.append(music_wrapper)
                log.info("cmd: add to playlist: " + music_wrapper.format_debug_string())
                msgs.append("<li>[{}] <b>{}</b></li>".format(music_wrapper.item().type,
                                                             song_name.chat(music_wrapper, bot.guild_id)))
            else:
                bot.playlist.extend(music_wrappers)
                bot.send_msg(tr('bad_parameter', command=command), text)
                return

        bot.playlist.extend(music_wrappers)

        msgs.append("</ul>")
        send_multi_lines_in_channel(bot, msgs, "")
        return
    elif len(indexes) == 1:
        index = indexes[0]
        if 1 <= index <= len(_shared.shortlist(bot)):
            kwargs = _shared.shortlist(bot)[index - 1]
            kwargs['user'] = user
            music_wrapper = get_cached_wrapper_from_scrap(**kwargs)
            bot.playlist.append(music_wrapper)
            log.info("cmd: add to playlist: " + music_wrapper.format_debug_string())
            send_item_added_message(bot, music_wrapper, len(bot.playlist) - 1, text)
            return

    bot.send_msg(tr('bad_parameter', command=command), text)


def cmd_delete_from_library(bot, user, text, command, parameter):
    if not var.config.getboolean("bot", "delete_allowed"):
        bot.send_msg(tr('not_admin'), text)
        return

    try:
        indexes = [int(i) for i in parameter.split(" ")]
    except ValueError:
        bot.send_msg(tr('bad_parameter', command=command), text)
        return

    if len(indexes) > 1:
        msgs = [tr('multiple_file_added') + "<ul>"]
        count = 0
        for index in indexes:
            if 1 <= index <= len(_shared.shortlist(bot)):
                music_dict = _shared.shortlist(bot)[index - 1]
                if 'id' in music_dict:
                    music_wrapper = get_cached_wrapper_by_id(music_dict['id'], user)
                    log.info("cmd: remove from library: " + music_wrapper.format_debug_string())
                    msgs.append("<li>[{}] <b>{}</b></li>".format(music_wrapper.item().type,
                                                                 song_name.chat(music_wrapper, bot.guild_id)))
                    bot.drop_from_queue(music_dict['id'])
                    discard_everywhere(music_dict['id'], done=bot.playlist)
                    count += 1
            else:
                bot.send_msg(tr('bad_parameter', command=command), text)
                return

        if count == 0:
            bot.send_msg(tr('bad_parameter', command=command), text)
            return

        msgs.append("</ul>")
        send_multi_lines_in_channel(bot, msgs, "")
        return
    elif len(indexes) == 1:
        index = indexes[0]
        if 1 <= index <= len(_shared.shortlist(bot)):
            music_dict = _shared.shortlist(bot)[index - 1]
            if 'id' in music_dict:
                music_wrapper = get_cached_wrapper_by_id(music_dict['id'], user)
                bot.send_msg(tr('file_deleted', item=music_wrapper.format_song_string(bot.guild_id)), text)
                log.info("cmd: remove from library: " + music_wrapper.format_debug_string())
                bot.drop_from_queue(music_dict['id'])
                discard_everywhere(music_dict['id'], done=bot.playlist)
                return

    bot.send_msg(tr('bad_parameter', command=command), text)


def cmd_drop_database(bot, user, text, command, parameter):
    # bot 主人专用(全局数据);分发前已经查过,这里再挡一次
    if not bot.is_owner(text):
        bot.send_msg(tr('not_owner'), text)
        return
    if var.store is not None:
        var.store.clear_all()  # 每个服务器的设置、队列、封禁规则
    for db in (var.db, var.music_db):
        try:
            db.drop_table()
        except sqlite3.OperationalError:
            log.debug("command: no table to drop in %s", db.db_path)  # 已经删过 / 内存库
    # 以前 music_db 重建时指向了 settings 库;路径保持不变,表按当前版本重新建好
    var.db = SettingsDatabase(var.db.db_path)
    var.music_db = MusicDatabase(var.music_db.db_path)
    DatabaseMigration(var.db, var.music_db).migrate()
    log.info("command: database dropped.")
    bot.send_msg(tr('database_dropped'), text)


def cmd_refresh_cache(bot, user, text, command, parameter):
    if bot.is_owner(text):
        var.cache.build_dir_cache()
        log.info("command: Local file cache refreshed.")
        bot.send_msg(tr('cache_refreshed'), text)
    else:
        bot.send_msg(tr('not_owner'), text)


