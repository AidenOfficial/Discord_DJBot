//! Talking to the bot: loopback pairing (the one-time code comes back to this PC only),
//! reporting the track, reading the sync result.

use crate::media::Track;
use serde::Deserialize;
use serde_json::json;
use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};
use std::time::{Duration, Instant};

const USER_AGENT: &str = concat!("DJBot-Companion/", env!("CARGO_PKG_VERSION"));
const PAIR_TIMEOUT: Duration = Duration::from_secs(10 * 60);

#[derive(Deserialize, Clone, Debug, Default, PartialEq)]
pub struct SyncStatus {
    pub status: String,
    #[serde(default)]
    pub title: String,
    #[serde(default)]
    pub guild: String,
    #[serde(default)]
    pub channel: String,
}

#[derive(Debug)]
pub enum ApiError {
    /// The token was revoked: pair again.
    Unauthorized,
    RateLimited,
    Offline,
    Other,
}

fn agent() -> ureq::Agent {
    use ureq::tls::{RootCerts, TlsConfig, TlsProvider};
    let tls = TlsConfig::builder()
        .provider(TlsProvider::NativeTls)
        .root_certs(RootCerts::PlatformVerifier)
        .build();
    ureq::Agent::config_builder()
        .tls_config(tls)
        .timeout_global(Some(Duration::from_secs(15)))
        .http_status_as_error(false)
        .user_agent(USER_AGENT)
        .build()
        .into()
}

fn read_status(mut resp: ureq::http::Response<ureq::Body>) -> Result<SyncStatus, ApiError> {
    match resp.status().as_u16() {
        200 => resp.body_mut().read_json::<SyncStatus>().map_err(|_| ApiError::Other),
        401 => Err(ApiError::Unauthorized),
        429 => Err(ApiError::RateLimited),
        _ => Err(ApiError::Other),
    }
}

pub fn report(server: &str, token: &str, track: &Track) -> Result<SyncStatus, ApiError> {
    let body = json!({
        "title": track.title, "artist": track.artist, "album": track.album,
        "duration": track.duration, "position": track.position,
        "playing": track.playing, "app": track.app,
    });
    let resp = agent()
        .post(&format!("{server}/api/companion/now-playing"))
        .header("Authorization", &format!("Bearer {token}"))
        .send_json(&body)
        .map_err(|_| ApiError::Offline)?;
    read_status(resp)
}

pub fn status(server: &str, token: &str) -> Result<SyncStatus, ApiError> {
    let resp = agent()
        .get(&format!("{server}/api/companion/status"))
        .header("Authorization", &format!("Bearer {token}"))
        .call()
        .map_err(|_| ApiError::Offline)?;
    read_status(resp)
}

pub fn logout(server: &str, token: &str) {
    let _ = agent()
        .post(&format!("{server}/api/companion/logout"))
        .header("Authorization", &format!("Bearer {token}"))
        .send_empty();
}

fn random_state() -> String {
    // 32 hex chars from the OS RNG (via the randomly keyed std hasher) mixed with the clock
    use std::collections::hash_map::RandomState;
    use std::hash::{BuildHasher, Hasher};
    let mut out = String::new();
    for i in 0..2u64 {
        let mut h = RandomState::new().build_hasher();
        h.write_u64(i);
        h.write_u128(std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_nanos()).unwrap_or(0));
        out.push_str(&format!("{:016x}", h.finish()));
    }
    out
}

fn percent_encode(text: &str) -> String {
    let mut out = String::new();
    for b in text.bytes() {
        if b.is_ascii_alphanumeric() || b"-_.~".contains(&b) {
            out.push(b as char);
        } else {
            out.push_str(&format!("%{b:02X}"));
        }
    }
    out
}

fn query_value(query: &str, key: &str) -> Option<String> {
    query.split('&').find_map(|pair| {
        let (k, v) = pair.split_once('=')?;
        (k == key).then(|| v.to_string())
    })
}

fn respond(stream: &mut TcpStream, body: &str) {
    let page = format!(
        "<!doctype html><meta charset=utf-8><meta name=viewport content=\"width=device-width\">\
         <title>DJBot</title><body style=\"font:16px system-ui,'Microsoft YaHei',sans-serif;\
         display:grid;place-items:center;min-height:90vh;color-scheme:light dark\"><p>{body}</p>"
    );
    let _ = write!(
        stream,
        "HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: {}\r\n\
         Cache-Control: no-store\r\nConnection: close\r\n\r\n{}",
        page.len(),
        page
    );
}

pub struct Paired {
    pub token: String,
    pub user: String,
}

/// Opens the browser on the bot's pairing page and waits for it to send the browser back here
/// with a one-time code, then trades the code for a token.
pub fn pair(server: &str, done_page: &str, open: impl Fn(&str)) -> Option<Paired> {
    let listener = TcpListener::bind("127.0.0.1:0").ok()?;
    let port = listener.local_addr().ok()?.port();
    listener.set_nonblocking(true).ok()?;
    let state = random_state();
    let device = std::env::var("COMPUTERNAME").unwrap_or_else(|_| "Windows".into());
    open(&format!(
        "{server}/companion?port={port}&state={state}&device={}",
        percent_encode(&device)
    ));

    let started = Instant::now();
    while started.elapsed() < PAIR_TIMEOUT {
        let (mut stream, _) = match listener.accept() {
            Ok(conn) => conn,
            Err(_) => {
                std::thread::sleep(Duration::from_millis(200));
                continue;
            }
        };
        let _ = stream.set_nonblocking(false);
        let _ = stream.set_read_timeout(Some(Duration::from_secs(5)));
        let mut buf = [0u8; 4096];
        let n = stream.read(&mut buf).unwrap_or(0);
        let request = String::from_utf8_lossy(&buf[..n]);
        let target = request.lines().next().and_then(|l| l.split_whitespace().nth(1)).unwrap_or("");
        let Some(query) = target.strip_prefix("/callback?") else {
            let _ = stream.write_all(b"HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n");
            continue;
        };
        if query_value(query, "state").as_deref() != Some(state.as_str()) {
            let _ = stream.write_all(b"HTTP/1.1 400 Bad Request\r\nContent-Length: 0\r\nConnection: close\r\n\r\n");
            continue;
        }
        let code = query_value(query, "code")?;
        let mut resp = agent()
            .post(&format!("{server}/api/companion/token"))
            .send_json(json!({ "code": code }))
            .ok()?;
        if resp.status().as_u16() != 200 {
            return None;
        }
        let data: serde_json::Value = resp.body_mut().read_json().ok()?;
        respond(&mut stream, done_page);
        return Some(Paired {
            token: data["token"].as_str()?.to_string(),
            user: data["user"].as_str().unwrap_or("").to_string(),
        });
    }
    None
}
