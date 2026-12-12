//! DJBot companion: a tray icon that reports what this PC is playing to DJBot, so the bot plays
//! the same song in the Discord voice channel you are in.
//!
//! Two threads: the UI thread owns the tray icon and its menu; the worker reads the system media
//! session once a second and talks to the bot. The worker posts WM_REFRESH when the line shown in
//! the tray changes; the UI sends menu choices to the worker over a channel.

#![windows_subsystem = "windows"]

mod config;
mod icon;
mod media;
mod net;
mod text;

use config::Config;
use std::sync::mpsc::{channel, Receiver, RecvTimeoutError, Sender};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};
use text::Texts;
use windows::core::{w, HSTRING, PCWSTR};
use windows::Win32::Foundation::{HWND, LPARAM, LRESULT, POINT, WPARAM};
use windows::Win32::System::LibraryLoader::GetModuleHandleW;
use windows::Win32::System::Registry::{
    RegCloseKey, RegDeleteValueW, RegOpenKeyExW, RegQueryValueExW, RegSetValueExW, HKEY, HKEY_CURRENT_USER,
    KEY_READ, KEY_SET_VALUE, REG_SZ,
};
use windows::Win32::System::Threading::CreateMutexW;
use windows::Win32::System::WinRT::{RoInitialize, RO_INIT_MULTITHREADED};
use windows::Win32::UI::HiDpi::{SetProcessDpiAwarenessContext, DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2};
use windows::Win32::UI::Shell::{
    ShellExecuteW, Shell_NotifyIconW, NIF_ICON, NIF_MESSAGE, NIF_TIP, NIM_ADD, NIM_DELETE, NIM_MODIFY,
    NOTIFYICONDATAW,
};
use windows::Win32::UI::WindowsAndMessaging::*;

const WM_TRAY: u32 = WM_APP + 1;
const WM_REFRESH: u32 = WM_APP + 2;

const ID_FOLLOW: usize = 10;
const ID_AUTOSTART: usize = 11;
const ID_MANAGE: usize = 12;
const ID_CONNECT: usize = 13;
const ID_QUIT: usize = 14;

const RUN_KEY: PCWSTR = w!("Software\\Microsoft\\Windows\\CurrentVersion\\Run");
const RUN_VALUE: PCWSTR = w!("DJBot Companion");

/// Re-send the current track this often while the bot answered with something that may change
/// on its own (not in voice yet, bot busy, offline).
const RETRY_EVERY: Duration = Duration::from_secs(15);
/// After a report, read the result this often for a while (search and download take seconds).
const FOLLOW_UP_EVERY: Duration = Duration::from_secs(2);
const FOLLOW_UP_FOR: Duration = Duration::from_secs(30);

enum Command {
    Pair,
    SetFollow(bool),
}

/// What the tray shows; written by the worker, read by the UI thread.
#[derive(Clone)]
struct View {
    line: String,
    paired: bool,
    active: bool,
    follow: bool,
    pairing: bool,
}

struct Shared {
    view: Mutex<View>,
    /// The pairing page while the app waits for "Allow", so the tray can open it again
    /// if the browser tab was closed.
    pair_url: Mutex<Option<String>>,
    hwnd: Mutex<isize>,
    server: String,
    commands: Mutex<Sender<Command>>,
}

static mut SHARED: Option<Arc<Shared>> = None;

fn shared() -> Arc<Shared> {
    #[allow(static_mut_refs)]
    unsafe { SHARED.clone().expect("shared state") }
}

fn open_url(url: &str) {
    unsafe {
        ShellExecuteW(None, w!("open"), &HSTRING::from(url), None, None, SW_SHOWNORMAL);
    }
}

// ---- start with Windows ------------------------------------------------------------------

fn exe_command() -> String {
    let exe = std::env::current_exe().map(|p| p.display().to_string()).unwrap_or_default();
    format!("\"{exe}\"")
}

fn autostart_enabled() -> bool {
    unsafe {
        let mut key = HKEY::default();
        if RegOpenKeyExW(HKEY_CURRENT_USER, RUN_KEY, None, KEY_READ, &mut key).is_err() {
            return false;
        }
        let found = RegQueryValueExW(key, RUN_VALUE, None, None, None, None).is_ok();
        let _ = RegCloseKey(key);
        found
    }
}

fn set_autostart(on: bool) {
    unsafe {
        let mut key = HKEY::default();
        if RegOpenKeyExW(HKEY_CURRENT_USER, RUN_KEY, None, KEY_SET_VALUE, &mut key).is_err() {
            return;
        }
        if on {
            let wide: Vec<u16> = exe_command().encode_utf16().chain(std::iter::once(0)).collect();
            let bytes = std::slice::from_raw_parts(wide.as_ptr() as *const u8, wide.len() * 2);
            let _ = RegSetValueExW(key, RUN_VALUE, None, REG_SZ, Some(bytes));
        } else {
            let _ = RegDeleteValueW(key, RUN_VALUE);
        }
        let _ = RegCloseKey(key);
    }
}

// ---- worker ------------------------------------------------------------------------------

struct Worker {
    config: Config,
    t: &'static Texts,
    reader: media::Reader,
    sent: Option<media::Track>,
    sent_at: Instant,
    last: Option<net::SyncStatus>,
    follow_up_until: Instant,
    last_poll: Instant,
}

impl Worker {
    fn publish(&self, line: String, active: bool, pairing: bool) {
        let s = shared();
        let view = View {
            line,
            paired: self.config.token.is_some(),
            active,
            follow: self.config.enabled,
            pairing,
        };
        let changed = {
            let mut current = s.view.lock().unwrap();
            let changed = current.line != view.line || current.paired != view.paired
                || current.active != view.active || current.follow != view.follow
                || current.pairing != view.pairing;
            *current = view;
            changed
        };
        if changed {
            let hwnd = *s.hwnd.lock().unwrap();
            unsafe {
                let _ = PostMessageW(Some(HWND(hwnd as *mut _)), WM_REFRESH, WPARAM(0), LPARAM(0));
            }
        }
    }

    fn pair(&mut self) {
        self.publish(self.t.pairing.to_string(), false, true);
        let server = self.config.server.clone();
        let paired = net::pair(&server, self.t.paired_page, |url| {
            *shared().pair_url.lock().unwrap() = Some(url.to_string());
            open_url(url);
        });
        *shared().pair_url.lock().unwrap() = None;
        match paired {
            Some(paired) => {
                if let Some(old) = self.config.token.take() {
                    net::logout(&server, &old);
                }
                self.config.token = Some(paired.token);
                self.config.user = Some(paired.user);
                self.config.enabled = true;
                self.config.save();
                // a background helper is only useful if it is there after a reboot
                set_autostart(true);
                self.sent = None;
                self.last = None;
                self.publish(self.t.nothing_playing.to_string(), true, false);
            }
            None => self.publish(self.t.pair_failed.to_string(), false, false),
        }
    }

    fn line_for(&self, status: &net::SyncStatus, track: &media::Track) -> String {
        // the bot answers with the previous song until the new one is found and queued
        if status.status == "playing" && !status.title.is_empty() && status.title != track.title {
            return format!("{}{}", self.t.waiting, track.title);
        }
        text::describe(self.t, status, &track.title)
    }

    fn handle(&mut self, result: Result<net::SyncStatus, net::ApiError>, track: &media::Track) {
        match result {
            Ok(status) => {
                let line = self.line_for(&status, track);
                let active = status.status == "playing";
                self.last = Some(status);
                self.publish(line, active, false);
            }
            Err(net::ApiError::Unauthorized) => {
                // disconnected on the web page (or the bot was reset): pair again from the menu
                self.config.token = None;
                self.config.save();
                self.last = None;
                self.publish(self.t.not_connected.to_string(), false, false);
            }
            Err(net::ApiError::RateLimited) => self.publish(self.t.rate_limited.to_string(), false, false),
            Err(_) => {
                self.last = Some(net::SyncStatus { status: "unavailable".into(), ..Default::default() });
                self.publish(self.t.offline.to_string(), false, false);
            }
        }
    }

    fn tick(&mut self) {
        let Some(token) = self.config.token.clone() else {
            self.publish(self.t.not_connected.to_string(), false, false);
            return;
        };
        if !self.config.enabled {
            self.publish(self.t.paused_by_you.to_string(), false, false);
            return;
        }
        let Some(track) = self.reader.read() else {
            self.publish(self.t.nothing_playing.to_string(), false, false);
            return;
        };
        let changed = match &self.sent {
            None => true,
            Some(prev) => !prev.same_song(&track) || prev.playing != track.playing,
        };
        let retry = self.last.as_ref().map(|s| text::retry_later(&s.status)).unwrap_or(false)
            && self.sent_at.elapsed() >= RETRY_EVERY;
        let server = self.config.server.clone();
        if changed || retry {
            let result = net::report(&server, &token, &track);
            self.sent = Some(track.clone());
            self.sent_at = Instant::now();
            self.follow_up_until = Instant::now() + FOLLOW_UP_FOR;
            self.last_poll = Instant::now();
            self.handle(result, &track);
        } else if Instant::now() < self.follow_up_until && self.last_poll.elapsed() >= FOLLOW_UP_EVERY {
            self.last_poll = Instant::now();
            let result = net::status(&server, &token);
            self.handle(result, &track);
        }
    }

    fn run(mut self, commands: Receiver<Command>) {
        unsafe {
            let _ = RoInitialize(RO_INIT_MULTITHREADED);
        }
        if self.config.token.is_none() {
            self.pair();
        }
        loop {
            match commands.recv_timeout(Duration::from_secs(1)) {
                Ok(Command::Pair) => self.pair(),
                Ok(Command::SetFollow(on)) => {
                    self.config.enabled = on;
                    self.config.save();
                    self.sent = None; // report again when switched back on
                }
                Err(RecvTimeoutError::Timeout) => {}
                Err(RecvTimeoutError::Disconnected) => return,
            }
            self.tick();
        }
    }
}

// ---- tray --------------------------------------------------------------------------------

fn wide_fixed<const N: usize>(text: &str) -> [u16; N] {
    let mut out = [0u16; N];
    for (i, c) in text.encode_utf16().take(N - 1).enumerate() {
        out[i] = c;
    }
    out
}

fn tray_data(hwnd: HWND) -> NOTIFYICONDATAW {
    let s = shared();
    let view = s.view.lock().unwrap().clone();
    let size = unsafe { GetSystemMetrics(SM_CXSMICON) }.max(16);
    let t = text::texts();
    let tip = if view.line.is_empty() { t.app.to_string() } else { format!("{}\n{}", t.app, view.line) };
    NOTIFYICONDATAW {
        cbSize: std::mem::size_of::<NOTIFYICONDATAW>() as u32,
        hWnd: hwnd,
        uID: 1,
        uFlags: NIF_ICON | NIF_MESSAGE | NIF_TIP,
        uCallbackMessage: WM_TRAY,
        hIcon: icon::make(size, view.active),
        szTip: wide_fixed::<128>(&tip),
        ..Default::default()
    }
}

fn update_tray(hwnd: HWND, add: bool) {
    let data = tray_data(hwnd);
    unsafe {
        let _ = Shell_NotifyIconW(if add { NIM_ADD } else { NIM_MODIFY }, &data);
        let _ = DestroyIcon(data.hIcon);
    }
}

fn send(command: Command) {
    let _ = shared().commands.lock().unwrap().send(command);
}

/// Start pairing, or bring the pairing page back if it is already waiting for "Allow".
fn connect() {
    let waiting = shared().pair_url.lock().unwrap().clone();
    match waiting {
        Some(url) => open_url(&url),
        None => send(Command::Pair),
    }
}

fn show_menu(hwnd: HWND) {
    let s = shared();
    let view = s.view.lock().unwrap().clone();
    let t = text::texts();
    unsafe {
        let Ok(menu) = CreatePopupMenu() else { return };
        let item = |flags: MENU_ITEM_FLAGS, id: usize, label: &str| {
            let _ = AppendMenuW(menu, flags, id, &HSTRING::from(label));
        };
        if !view.line.is_empty() {
            item(MF_STRING | MF_GRAYED, 0, &view.line);
            let _ = AppendMenuW(menu, MF_SEPARATOR, 0, None);
        }
        if view.paired {
            item(MF_STRING | if view.follow { MF_CHECKED } else { MF_UNCHECKED }, ID_FOLLOW, t.follow);
        }
        item(MF_STRING | if autostart_enabled() { MF_CHECKED } else { MF_UNCHECKED }, ID_AUTOSTART, t.autostart);
        if view.paired {
            item(MF_STRING, ID_MANAGE, t.manage);
        }
        let connect_label = if view.pairing {
            t.reopen
        } else if view.paired {
            t.reconnect
        } else {
            t.connect
        };
        item(MF_STRING, ID_CONNECT, connect_label);
        let _ = AppendMenuW(menu, MF_SEPARATOR, 0, None);
        item(MF_STRING, ID_QUIT, t.quit);

        let mut pt = POINT::default();
        let _ = GetCursorPos(&mut pt);
        // without this the menu doesn't close when you click elsewhere
        let _ = SetForegroundWindow(hwnd);
        let chosen = TrackPopupMenu(menu, TPM_RETURNCMD | TPM_RIGHTBUTTON | TPM_BOTTOMALIGN, pt.x, pt.y, None,
                                    hwnd, None);
        let _ = PostMessageW(Some(hwnd), WM_NULL, WPARAM(0), LPARAM(0));
        let _ = DestroyMenu(menu);
        match chosen.0 as usize {
            ID_FOLLOW => send(Command::SetFollow(!view.follow)),
            ID_AUTOSTART => set_autostart(!autostart_enabled()),
            ID_MANAGE => open_url(&format!("{}/companion", s.server)),
            ID_CONNECT => connect(),
            ID_QUIT => {
                let _ = DestroyWindow(hwnd);
            }
            _ => {}
        }
    }
}

static mut TASKBAR_CREATED: u32 = 0;

extern "system" fn wndproc(hwnd: HWND, msg: u32, wparam: WPARAM, lparam: LPARAM) -> LRESULT {
    unsafe {
        match msg {
            WM_TRAY => {
                let event = (lparam.0 & 0xffff) as u32;
                if event == WM_LBUTTONUP || event == WM_RBUTTONUP {
                    let view = shared().view.lock().unwrap().clone();
                    if event == WM_LBUTTONUP && !view.paired {
                        connect();
                    } else {
                        show_menu(hwnd);
                    }
                }
                LRESULT(0)
            }
            WM_REFRESH => {
                update_tray(hwnd, false);
                LRESULT(0)
            }
            WM_DESTROY => {
                let data = NOTIFYICONDATAW {
                    cbSize: std::mem::size_of::<NOTIFYICONDATAW>() as u32,
                    hWnd: hwnd,
                    uID: 1,
                    ..Default::default()
                };
                let _ = Shell_NotifyIconW(NIM_DELETE, &data);
                PostQuitMessage(0);
                LRESULT(0)
            }
            // Explorer restarted: the tray is new and empty
            m if m != 0 && m == TASKBAR_CREATED => {
                update_tray(hwnd, true);
                LRESULT(0)
            }
            _ => DefWindowProcW(hwnd, msg, wparam, lparam),
        }
    }
}

fn main() {
    unsafe {
        // one copy per user session
        let _guard = CreateMutexW(None, true, w!("Local\\DJBotCompanion"));
        if windows::Win32::Foundation::GetLastError() == windows::Win32::Foundation::ERROR_ALREADY_EXISTS {
            return;
        }
        let _ = SetProcessDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2);

        let config = Config::load();
        let (tx, rx) = channel();
        let t = text::texts();
        SHARED = Some(Arc::new(Shared {
            view: Mutex::new(View {
                line: String::new(),
                paired: config.token.is_some(),
                active: false,
                follow: config.enabled,
                pairing: false,
            }),
            pair_url: Mutex::new(None),
            hwnd: Mutex::new(0),
            server: config.server.clone(),
            commands: Mutex::new(tx),
        }));

        let instance = GetModuleHandleW(None).unwrap_or_default();
        let class = w!("DJBotCompanionWindow");
        let wc = WNDCLASSW {
            lpfnWndProc: Some(wndproc),
            hInstance: instance.into(),
            lpszClassName: class,
            ..Default::default()
        };
        RegisterClassW(&wc);
        TASKBAR_CREATED = RegisterWindowMessageW(w!("TaskbarCreated"));
        // a hidden top-level window (message-only windows don't get TaskbarCreated)
        let Ok(hwnd) = CreateWindowExW(WINDOW_EX_STYLE::default(), class, w!("DJBot"), WINDOW_STYLE::default(),
                                       0, 0, 0, 0, None, None, Some(instance.into()), None) else {
            return;
        };
        *shared().hwnd.lock().unwrap() = hwnd.0 as isize;
        update_tray(hwnd, true);

        let worker = Worker {
            config,
            t,
            reader: media::Reader::new(),
            sent: None,
            sent_at: Instant::now(),
            last: None,
            follow_up_until: Instant::now(),
            last_poll: Instant::now(),
        };
        std::thread::spawn(move || worker.run(rx));

        let mut msg = MSG::default();
        while GetMessageW(&mut msg, None, 0, 0).as_bool() {
            let _ = TranslateMessage(&msg);
            DispatchMessageW(&msg);
        }
    }
}
