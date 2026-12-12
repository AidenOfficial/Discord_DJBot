//! What Windows says is playing: the same data as the media card in the quick settings panel
//! (Global System Media Transport Controls). Spotify, Apple Music, foobar2000, browsers... all
//! publish their track here.

use std::time::{SystemTime, UNIX_EPOCH};
use windows::Media::Control::{
    GlobalSystemMediaTransportControlsSession as Session,
    GlobalSystemMediaTransportControlsSessionManager as Manager,
    GlobalSystemMediaTransportControlsSessionPlaybackStatus as Status,
};

#[derive(Clone, Debug, PartialEq)]
pub struct Track {
    pub title: String,
    pub artist: String,
    pub album: String,
    /// Seconds; 0 when the player doesn't say.
    pub duration: f64,
    pub position: f64,
    pub playing: bool,
    pub app: String,
}

impl Track {
    /// Same song (position and pause state aside).
    pub fn same_song(&self, other: &Track) -> bool {
        self.title == other.title && self.artist == other.artist
    }
}

pub struct Reader {
    manager: Option<Manager>,
}

const TICKS_PER_SECOND: f64 = 10_000_000.0;
// WinRT DateTime counts 100 ns ticks from 1601-01-01; Unix time starts 11644473600 s later
const EPOCH_DIFF_SECONDS: f64 = 11_644_473_600.0;

fn now_ticks() -> f64 {
    let unix = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_secs_f64()).unwrap_or(0.0);
    (unix + EPOCH_DIFF_SECONDS) * TICKS_PER_SECOND
}

impl Reader {
    pub fn new() -> Reader {
        Reader { manager: None }
    }

    fn manager(&mut self) -> Option<&Manager> {
        if self.manager.is_none() {
            self.manager = Manager::RequestAsync().ok().and_then(|op| op.get().ok());
        }
        self.manager.as_ref()
    }

    /// The session to follow: the one Windows shows, unless it is paused while another plays.
    fn session(&mut self) -> Option<Session> {
        let manager = self.manager()?;
        let current = manager.GetCurrentSession().ok();
        let is_playing = |s: &Session| {
            s.GetPlaybackInfo()
                .and_then(|info| info.PlaybackStatus())
                .map(|st| st == Status::Playing)
                .unwrap_or(false)
        };
        if let Some(s) = &current {
            if is_playing(s) {
                return current;
            }
        }
        if let Ok(sessions) = manager.GetSessions() {
            let count = sessions.Size().unwrap_or(0);
            for i in 0..count {
                if let Ok(s) = sessions.GetAt(i) {
                    if is_playing(&s) {
                        return Some(s);
                    }
                }
            }
        }
        current
    }

    pub fn read(&mut self) -> Option<Track> {
        let track = self.read_once();
        if track.is_none() {
            // the manager can go stale (e.g. after Explorer restarts); ask for a new one next time
            self.manager = None;
        }
        track
    }

    fn read_once(&mut self) -> Option<Track> {
        let session = self.session()?;
        let props = session.TryGetMediaPropertiesAsync().ok()?.get().ok()?;
        let title = props.Title().ok()?.to_string_lossy().trim().to_string();
        if title.is_empty() {
            return None;
        }
        let artist = props.Artist().map(|s| s.to_string_lossy()).unwrap_or_default();
        let album = props.AlbumTitle().map(|s| s.to_string_lossy()).unwrap_or_default();
        let playing = session
            .GetPlaybackInfo()
            .and_then(|info| info.PlaybackStatus())
            .map(|st| st == Status::Playing)
            .unwrap_or(false);
        let mut duration = 0.0;
        let mut position = 0.0;
        if let Ok(timeline) = session.GetTimelineProperties() {
            let start = timeline.StartTime().map(|t| t.Duration).unwrap_or(0) as f64;
            let end = timeline.EndTime().map(|t| t.Duration).unwrap_or(0) as f64;
            duration = ((end - start) / TICKS_PER_SECOND).max(0.0);
            position = timeline.Position().map(|t| t.Duration).unwrap_or(0) as f64 / TICKS_PER_SECOND;
            if playing {
                // Position is as of LastUpdatedTime; players update it only now and then
                if let Ok(updated) = timeline.LastUpdatedTime() {
                    let since = (now_ticks() - updated.UniversalTime as f64) / TICKS_PER_SECOND;
                    if since > 0.0 && since < 24.0 * 3600.0 {
                        position += since;
                    }
                }
            }
            if duration > 0.0 {
                position = position.min(duration);
            }
        }
        let app = session.SourceAppUserModelId().map(|s| s.to_string_lossy()).unwrap_or_default();
        Some(Track { title, artist: artist.trim().to_string(), album: album.trim().to_string(),
                     duration, position: position.max(0.0), playing, app })
    }
}
