//! Tray texts, in Chinese when Windows is in Chinese, otherwise English.

use crate::net::SyncStatus;
use windows::Win32::Globalization::GetUserDefaultUILanguage;

pub struct Texts {
    pub app: &'static str,
    pub follow: &'static str,
    pub autostart: &'static str,
    pub manage: &'static str,
    pub connect: &'static str,
    pub reconnect: &'static str,
    pub reopen: &'static str,
    pub quit: &'static str,
    pub not_connected: &'static str,
    pub pairing: &'static str,
    pub paired_page: &'static str,
    pub pair_failed: &'static str,
    pub paused_by_you: &'static str,
    pub nothing_playing: &'static str,
    pub offline: &'static str,
    pub rate_limited: &'static str,
    pub waiting: &'static str,
    pub following: &'static str,
    pub bot_paused: &'static str,
    pub not_in_voice: &'static str,
    pub busy_elsewhere: &'static str,
    pub no_match: &'static str,
    pub overridden: &'static str,
    pub banned: &'static str,
    pub queue_full: &'static str,
    pub cannot_join: &'static str,
    pub unavailable: &'static str,
}

const ZH: Texts = Texts {
    app: "DJBot 跟着电脑放歌",
    follow: "跟着电脑放歌",
    autostart: "开机自动启动",
    manage: "管理已连接的电脑…",
    connect: "连接 DJBot…",
    reconnect: "重新连接…",
    reopen: "重新打开连接页面…",
    quit: "退出",
    not_connected: "还没连接 DJBot,点托盘图标连接",
    pairing: "请在浏览器里点「允许」(页面关了就点托盘图标重新打开)",
    paired_page: "已连接 DJBot,可以关掉这个页面了。",
    pair_failed: "没连上,点托盘图标再试一次",
    paused_by_you: "已暂停跟播",
    nothing_playing: "电脑上没有在放歌",
    offline: "连不上 DJBot,稍后自动重试",
    rate_limited: "上报太频繁,稍后继续",
    waiting: "正在让 bot 放:",
    following: "正在跟播:",
    bot_paused: "已暂停:",
    not_in_voice: "进入 Discord 语音频道后开始跟播",
    busy_elsewhere: "bot 正在别的语音频道陪别人听歌",
    no_match: "没找到这首:",
    overridden: "频道里有人切了歌,下一首再跟上",
    banned: "你在这个服务器不能点歌",
    queue_full: "bot 的队列满了",
    cannot_join: "bot 进不了你的语音频道",
    unavailable: "bot 暂时不可用,稍后自动重试",
};

const EN: Texts = Texts {
    app: "DJBot: play along with your PC",
    follow: "Play along with this PC",
    autostart: "Start with Windows",
    manage: "Manage connected PCs…",
    connect: "Connect to DJBot…",
    reconnect: "Connect again…",
    reopen: "Open the connect page again…",
    quit: "Quit",
    not_connected: "Not connected to DJBot. Click the tray icon to connect",
    pairing: "Click “Allow” in your browser (closed the page? Click the tray icon)",
    paired_page: "Connected to DJBot. You can close this page.",
    pair_failed: "Couldn't connect. Click the tray icon to try again",
    paused_by_you: "Paused",
    nothing_playing: "Nothing is playing on this PC",
    offline: "Can't reach DJBot, retrying",
    rate_limited: "Too many updates, continuing shortly",
    waiting: "Asking the bot to play: ",
    following: "Playing along: ",
    bot_paused: "Paused: ",
    not_in_voice: "Join a Discord voice channel to start",
    busy_elsewhere: "The bot is playing for others in another channel",
    no_match: "Couldn't find: ",
    overridden: "Someone in the channel changed the song; catching up on the next one",
    banned: "You can't request songs in this server",
    queue_full: "The bot's queue is full",
    cannot_join: "The bot can't join your voice channel",
    unavailable: "The bot is unavailable, retrying",
};

pub fn texts() -> &'static Texts {
    // primary language id 0x04 = Chinese
    let lang = unsafe { GetUserDefaultUILanguage() };
    if lang & 0x3ff == 0x04 {
        &ZH
    } else {
        &EN
    }
}

/// One line for the tray tooltip / menu from the bot's answer.
pub fn describe(t: &Texts, s: &SyncStatus, track_title: &str) -> String {
    let title = if s.title.is_empty() { track_title } else { s.title.as_str() };
    let place = match (s.guild.is_empty(), s.channel.is_empty()) {
        (false, false) => format!(" ({} · {})", s.guild, s.channel),
        (false, true) => format!(" ({})", s.guild),
        _ => String::new(),
    };
    match s.status.as_str() {
        "playing" => format!("{}{}{}", t.following, title, place),
        "paused" => format!("{}{}{}", t.bot_paused, title, place),
        "not_in_voice" => t.not_in_voice.to_string(),
        "busy_elsewhere" => t.busy_elsewhere.to_string(),
        "no_match" => format!("{}{}", t.no_match, title),
        "overridden" => t.overridden.to_string(),
        "banned" => t.banned.to_string(),
        "queue_full" => t.queue_full.to_string(),
        "cannot_join" => t.cannot_join.to_string(),
        "idle" => format!("{}{}", t.waiting, track_title),
        _ => t.unavailable.to_string(),
    }
}

/// Answers worth asking again after a while (the user may join voice, the bot may come back).
pub fn retry_later(status: &str) -> bool {
    matches!(status, "not_in_voice" | "busy_elsewhere" | "cannot_join" | "unavailable" | "error")
}
