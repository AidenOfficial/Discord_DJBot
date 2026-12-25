//! Settings kept in %APPDATA%\DJBot\companion.json.

use serde::{Deserialize, Serialize};
use std::path::PathBuf;

pub const DEFAULT_SERVER: &str = "https://discord.aidenw.org";

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct Config {
    #[serde(default = "default_server")]
    pub server: String,
    #[serde(default)]
    pub token: Option<String>,
    #[serde(default)]
    pub user: Option<String>,
    /// Following can be paused from the tray menu without disconnecting.
    #[serde(default = "yes")]
    pub enabled: bool,
}

fn default_server() -> String {
    DEFAULT_SERVER.to_string()
}

fn yes() -> bool {
    true
}

impl Default for Config {
    fn default() -> Self {
        Config { server: default_server(), token: None, user: None, enabled: true }
    }
}

fn path() -> Option<PathBuf> {
    let base = std::env::var_os("APPDATA")?;
    Some(PathBuf::from(base).join("DJBot").join("companion.json"))
}

impl Config {
    pub fn load() -> Config {
        let mut config: Config = path()
            .and_then(|p| std::fs::read_to_string(p).ok())
            .and_then(|text| serde_json::from_str(&text).ok())
            .unwrap_or_default();
        // `djbot-companion.exe --server https://example.org` points the app at another bot
        let args: Vec<String> = std::env::args().collect();
        if let Some(i) = args.iter().position(|a| a == "--server") {
            if let Some(server) = args.get(i + 1) {
                if server.trim_end_matches('/') != config.server {
                    config.server = server.trim_end_matches('/').to_string();
                    config.token = None;
                    config.user = None;
                }
            }
        }
        config.server = config.server.trim_end_matches('/').to_string();
        config
    }

    pub fn save(&self) {
        let Some(p) = path() else { return };
        if let Some(dir) = p.parent() {
            let _ = std::fs::create_dir_all(dir);
        }
        if let Ok(text) = serde_json::to_string_pretty(self) {
            let _ = std::fs::write(p, text);
        }
    }
}
