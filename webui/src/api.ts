// Thin typed client for the bot's JSON API (web_api.py).

import { guildHeaders } from './guild'
import { activityToken, embedded, renew } from './activity'

/** 键和 web_api._item_summary 一一对应(tests/test_song_name_payload_keys.py 钉住):
 *  id, uid, index, type, title, artist, url, duration, has_thumbnail, artwork, album, track, requester,
 *  requester_avatar, autoplay, first_asked_at, same_as;下载中才有 download,当前曲另加 lyrics、skip_segments */
export interface CurrentItem {
  id: string
  /** 队列里这一条的编号:同一首歌排了两次是两个,移动、放完再放回来都不变 */
  uid: string
  index: number
  type: string
  title: string
  artist: string
  url: string
  duration: number
  has_thumbnail: boolean
  /** 高清封面来源:album(专辑封面)/ video(视频封面)/ embedded(文件内嵌)/ ''(还没准备好) */
  artwork: string
  album: string
  /** 这个服务器看到的歌名(认出的正式歌名,或这里改过的名字),和 title 一样时是 '';显示 track || title */
  track: string
  /** 点歌人:网页点的是 Web 昵称(没有就邮箱前缀 / Guest),Discord 点的绑定了是 Web 昵称、否则是 Discord 名。
      Autopilot 挑的歌是这个服务器第一次点它的人,没有记录时是 'AutoPlay' */
  requester: string
  /** 点歌人的 Discord 头像;没绑定 Discord 或没设头像是 null */
  requester_avatar: string | null
  /** Autopilot 自己挑的,不是这次有人点的。只看它,不从名字或 first_asked_at 猜 */
  autoplay: boolean
  /** Autopilot 挑的歌:requester 第一次点它的时间,unix 秒。这次就是他点的、不知道是谁的是 null */
  first_asked_at: number | null
  /** SponsorBlock 会跳过的片段 [开始, 结束](秒),只有当前曲有 */
  skip_segments?: [number, number][]
  /** 后台下载中(预下载 / 边下边播)才有 */
  download?: { progress: number; speed: number; eta: number | null; stage: string }
  /** 歌词状态,只有当前曲有;found / instrumental 时用 fetchLyrics 取内容 */
  lyrics?: LyricsStatus
  /** 这个视频在这个服务器算作曲库里的另一首(放完记到那首上);平时是 null */
  same_as: { id: string; name: string } | null
}

/** off = 没打开 lyrics_lookup;'' = 这种条目没有歌词(电台等);waiting = 还在认歌;pending = 正在查 */
export type LyricsStatus = 'off' | '' | 'waiting' | 'pending' | 'found' | 'none' | 'instrumental'

export interface Lyrics {
  status: LyricsStatus
  source?: string
  title?: string
  artist?: string
  /** [歌词时间(秒), 原文, 翻译(没有是 '')];空数组表示只有不带时间轴的 plain */
  lines?: [number, string, string][]
  plain?: string
  /** 条目时间比歌词时间晚多少秒(MV 片头);播放位置 - offset = 歌词时间 */
  offset?: number
  /** 时间轴对得上才跟着滚动 */
  aligned?: boolean
  /** 有人手动调过偏移 */
  manual?: boolean
}

/** 当前曲还没出声时的准备进度 */
export interface PrepStatus {
  stage: 'pending' | 'fetching_info' | 'starting' | 'downloading' | 'launching' | 'ready' | 'failed'
  elapsed: number
  stage_elapsed: number
  eta: number | null
  eta_estimated: boolean
  speed: number
  downloaded: number
  total: number
  progress: number
  streaming: boolean
  buffered_secs: number
  target_secs: number
}

/** 整张歌单一起入队时的分组(队列里折叠显示) */
export interface QueueGroup {
  key: string
  name: string
  kind: 'playlist' | 'url_playlist' | string
}

export interface QueueItem extends CurrentItem {
  is_current: boolean
  group: QueueGroup | null
}

/** 刚刚放不了的歌;reason 是 media/failure.py 里的代码,文案是 i18n 的 notice.<代码> */
export interface SongNotice {
  id: number
  title: string
  reason: string
  params: Record<string, string>
}

export interface BotStatus {
  version: number
  empty: boolean
  play: boolean
  mode: string
  volume: number
  /** bot 所在的语音频道;null = 不在语音里 */
  voice_channel: { id: string; name: string } | null
  playhead: number
  queue_length: number
  current_index: number
  server_time: number
  current: CurrentItem | null
  prep: PrepStatus | null
  /** 这个服务器最近两分钟里的 */
  notices: SongNotice[]
  /** 队列变了它就变;请求时带上手里这份的(X-DJ-Queue),不一样时响应里才有 queue */
  queue_tag: string
  queue?: { items: QueueItem[]; history: QueueItem[] }
  /** 旧版后端没有这一项 */
  autopilot?: Autopilot
}

/** Auto Autopilot 的那一句话。picking = 还在挑、新歌还没排进来;stuck = 挑不出来,原因在 error */
export interface Vibe {
  prompt: string
  by: string
  by_avatar: string | null
  /** unix 秒 */
  since: number
  state: 'picking' | 'playing' | 'stuck'
  error: 'limit' | 'nothing' | 'unavailable' | null
  /** error 是 limit 时:还要等几秒 */
  retry_after?: number | null
}

/** on = 播放模式是 autoplay。ai = off:没配 Claude,只能用不带话的 Autopilot */
export interface Autopilot {
  on: boolean
  ai: 'ready' | 'off'
  vibe: Vibe | null
  /** 这个服务器最近说过的话,新的在前,最多 5 条 */
  recent: string[]
}

/** 带错误代码的失败(后端回的 {"error": ..., "retry_after": ...}) */
export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly retryAfter: number | null
  constructor(status: number, code: string, retryAfter: number | null) {
    super(`${status} ${code}`)
    this.status = status
    this.code = code
    this.retryAfter = retryAfter
  }
}

// The app is mounted at /app/ (dev server included, via Vite `base`), so
// APIs live one level up. Relative paths keep reverse-proxy prefixes working.
const BASE = '..'

/** fetch + 当前标签页选中的服务器(X-DJ-Guild),Activity 里再加 Bearer 令牌。所有 API 请求都走这里。 */
export async function apiFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const send = () => {
    const headers = new Headers(init.headers)
    for (const [k, v] of Object.entries(guildHeaders())) headers.set(k, v)
    const token = activityToken()
    if (token) headers.set('Authorization', `Bearer ${token}`)
    return fetch(input, { ...init, headers })
  }
  const rv = await send()
  // Activity 令牌过期 / 被撤销:重新登录一次再试
  if (embedded && rv.status === 401 && await renew()) return send()
  return rv
}

/**
 * Background refreshes (timed polls nobody is waiting on) pass `background: true`, which
 * sends them at low fetch priority so a click's request is not queued behind them.
 * Browsers without fetch priority ignore the option.
 */
export interface ReadOptions { background?: boolean; headers?: Record<string, string> }

async function getJson<T>(path: string, opts: ReadOptions = {}): Promise<T> {
  const rv = await apiFetch(`${BASE}${path}`, {
    headers: { Accept: 'application/json', ...opts.headers },
    ...(opts.background ? { priority: 'low' as const } : {}),
  })
  if (!rv.ok) throw new Error(`${path} -> ${rv.status}`)
  return rv.json()
}

const queueHeader = (tag: string) => ({ 'X-DJ-Queue': tag })

async function postJson<T>(path: string, body: unknown, headers: Record<string, string> = {}): Promise<T> {
  const rv = await apiFetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...headers },
    body: JSON.stringify(body),
  })
  if (!rv.ok) throw new Error(`${path} -> ${rv.status}`)
  return rv.json()
}

/** queueTag:手里这份队列的 queue_tag('none' = 没有,一定把队列带回来)。下面返回 BotStatus 的都一样 */
export const fetchStatus = (queueTag: string) => getJson<BotStatus>('/api/status', { headers: queueHeader(queueTag) })

export type ControlAction =
  | { action: 'pause' | 'resume' | 'skip' | 'stop' | 'clear' }
  | { action: 'mode'; mode: string }
  | { action: 'volume'; volume: number }
  | { action: 'seek'; position: number }

export const postControls = (body: ControlAction, queueTag: string) =>
  postJson<BotStatus>('/api/controls', body, queueHeader(queueTag))

export type QueueAction =
  | { action: 'remove' | 'top' | 'play'; index: number }
  | { action: 'move'; index: number; to: number }
  | { action: 'remove_group'; group: string }
  | { action: 'clear' | 'previous' }

export const postQueue = (body: QueueAction, queueTag: string) =>
  postJson<BotStatus>('/api/queue', body, queueHeader(queueTag))

/** vibe:一句话 = Auto Autopilot;null = 去掉那句话,留着 Autopilot;不写 = 只开 Autopilot */
export type AutopilotBody = { on: false } | { on: true; vibe?: string | null }

export async function postAutopilot(body: AutopilotBody, queueTag: string): Promise<BotStatus> {
  const rv = await apiFetch(`${BASE}/api/autopilot`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...queueHeader(queueTag) },
    body: JSON.stringify(body),
  })
  const data = await rv.json().catch(() => ({}))
  if (!rv.ok) throw new ApiError(rv.status, data.error ?? String(rv.status), data.retry_after ?? null)
  return data
}

export const fetchLyrics = (id: string) => getJson<Lyrics>(`/api/lyrics/${encodeURIComponent(id)}`)
export const postLyricsOffset = (id: string, offset: number) =>
  postJson<Lyrics>(`/api/lyrics/${encodeURIComponent(id)}/offset`, { offset })

/** 封面地址。small:队列行用的 100px 小图;否则高清图。带上 artwork 来源当版本号(换图后地址变化,缓存失效),
 *  小图也一样:视频封面先到、专辑封面后到时,行里不会一直是缓存着的旧图。 */
export function thumbnailUrl(id: string, opts: { small?: boolean; version?: string } = {}): string {
  const v = `v=${encodeURIComponent(opts.version || 'pending')}`
  const q = opts.small ? (opts.version ? `?size=small&${v}` : '?size=small') : `?${v}`
  return `${BASE}/api/thumbnail/${encodeURIComponent(id)}${q}`
}

// ---- 身份 / 别名 --------------------------------------------------------

export interface Me {
  identity: string | null
  email: string | null
  alias: string
  display_name: string
  source: 'discord' | 'cloudflare' | 'cloudflare-jwt' | 'web-user' | 'anonymous'
  can_have_playlists: boolean
  jwt_verified?: boolean
  discord: { discord_name: string; linked_at: number } | null
  can_view_logs: boolean
  can_manage_cache: boolean
  /** 用 Discord 登录时才有 */
  discord_id?: string | null
  discord_username?: string | null
  discord_avatar?: string | null
  /** 服务器配置了 Discord 登录(可以显示"用 Discord 登录") */
  discord_login_available?: boolean
}

export const fetchMe = () => getJson<Me>('/api/me')

/** Discord 登录入口(站内相对地址,和 API 一样在上一级) */
export const DISCORD_LOGIN_URL = `${BASE}/auth/discord/login`

export async function logout(): Promise<void> {
  const rv = await apiFetch(`${BASE}/auth/logout`, { method: 'POST', headers: { Accept: 'application/json' } })
  if (!rv.ok) throw new Error(String(rv.status))
}

// ---- 服务器(多服务器) ---------------------------------------------------

export interface GuildInfo {
  id: string
  name: string
  /** 图标地址;没有图标是 null */
  icon: string | null
  /** 能改这个服务器的设置(公告频道、最大音量、封禁、频道设置) */
  can_manage: boolean
  /** 后端这次请求实际用的服务器 */
  selected: boolean
}

export interface GuildList {
  guilds: GuildInfo[]
  /** bot 主人:统计页可以看全部服务器 */
  owner: boolean
  /** false = 旧的单服务器模式 */
  multi: boolean
}

export const fetchGuilds = () => getJson<GuildList>('/api/guilds')

export interface GuildSettings {
  guild_id: string
  announce_channel: string | null
  /** 可选的文字频道;后端拿不到时是空数组(只能填 ID) */
  text_channels: { id: string; name: string }[]
  /** 0-100 */
  max_volume: number
  default_max_volume: number
  library_scope: LibraryScope
}

/** all = 整个曲库(所有服务器共用),guild = 只看本服务器加过的 */
export type LibraryScope = 'all' | 'guild'

export interface BanRule {
  value: string
  note: string
  created_by: string
  created_at: number
}

export type BanKind = 'user_ban' | 'url_ban'
export type GuildBans = Record<BanKind, BanRule[]>

export const fetchGuildSettings = () => getJson<GuildSettings>('/api/guild/settings')
export const saveGuildSettings = (body: Partial<{
  announce_channel: string | null; max_volume: number; library_scope: LibraryScope
}>) =>
  send<GuildSettings>('POST', '/api/guild/settings', body)
export const fetchGuildBans = () => getJson<GuildBans>('/api/guild/bans')
export const addGuildBan = (kind: BanKind, value: string, note = '') =>
  send<GuildBans>('POST', '/api/guild/bans', { kind, value, note })
export const removeGuildBan = (kind: BanKind, value: string) =>
  send<GuildBans>('DELETE', '/api/guild/bans', { kind, value })

/** 409 = 别名已被占用,400 = 含非法字符/过长 */
export async function saveAlias(alias: string): Promise<Me> {
  const rv = await apiFetch(`${BASE}/api/me`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ alias }),
  })
  if (rv.status === 409) throw new Error('taken')
  if (rv.status === 400) throw new Error('invalid')
  if (!rv.ok) throw new Error(String(rv.status))
  return rv.json()
}

// ---- 个人歌单 -----------------------------------------------------------

export interface PlaylistSummary {
  id: number
  name: string
  /** 收藏歌单("我喜欢的音乐",和聊天里的 !fav 同一张);只有自己的歌单才有 */
  favorites?: boolean
  count: number
  total_duration: number
  updated_at: number
  public: boolean
  /** 只有别人的公开歌单才有 */
  owner_name?: string
}

export interface PlaylistEntry {
  id: number
  item_id: string
  type: string
  title: string
  ref: string
  duration: number
}

export interface PlaylistDetail {
  id: number
  name: string
  items: PlaylistEntry[]
  public: boolean
  /** false = 别人的公开歌单(只读) */
  mine: boolean
  /** 收藏歌单("我喜欢的音乐") */
  favorites?: boolean
  owner_name?: string
}

/** 往歌单里加什么:当前曲 / 队列第 i 首 / 整个队列 / 曲库条目 / 搜索结果链接 */
export type PlaylistSource =
  | { source: 'current' }
  | { source: 'all_queue' }
  | { source: 'queue'; index: number }
  | { source: 'library'; item_id: string }
  | { source: 'playlist_entry'; playlist_id: number; entry: number }
  | { source: 'url'; url: string; title?: string; duration?: number; provider?: string; id?: string }

async function send<T>(method: string, path: string, body?: unknown, headers: Record<string, string> = {}): Promise<T> {
  const rv = await apiFetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!rv.ok) throw new Error(`${path} -> ${rv.status}`)
  return rv.json()
}

export const fetchPlaylists = () =>
  getJson<{ playlists: PlaylistSummary[] }>('/api/playlists').then((r) => r.playlists)
export const fetchPublicPlaylists = (opts?: ReadOptions) =>
  getJson<{ playlists: PlaylistSummary[] }>('/api/playlists/public', opts).then((r) => r.playlists)
export const fetchPlaylist = (id: number) => getJson<PlaylistDetail>(`/api/playlists/${id}`)
export const setPlaylistPublic = (id: number, isPublic: boolean) =>
  send<PlaylistDetail>('POST', `/api/playlists/${id}/visibility`, { public: isPublic })
export const copyPlaylist = (id: number) => send<PlaylistDetail>('POST', `/api/playlists/${id}/copy`, {})
export const createPlaylist = (name: string) => send<PlaylistDetail>('POST', '/api/playlists', { name })
export const renamePlaylist = (id: number, name: string) =>
  send<PlaylistDetail>('POST', `/api/playlists/${id}/rename`, { name })
export const deletePlaylist = (id: number) => send<{ ok: boolean }>('DELETE', `/api/playlists/${id}`)
export const addToPlaylist = (id: number, src: PlaylistSource) =>
  send<{ added: number; playlist: PlaylistDetail }>('POST', `/api/playlists/${id}/items`, src)
export const removeFromPlaylist = (id: number, rowId: number) =>
  send<PlaylistDetail>('DELETE', `/api/playlists/${id}/items/${rowId}`)
export const movePlaylistItem = (id: number, index: number, to: number) =>
  send<PlaylistDetail>('POST', `/api/playlists/${id}/move`, { index, to })
export const playPlaylist = (
  id: number,
  body: { mode: 'append' | 'next' | 'replace'; shuffle?: boolean; item?: number },
  queueTag: string,
) => send<BotStatus & { queued: number; skipped: number }>('POST', `/api/playlists/${id}/play`, body, queueHeader(queueTag))

// ---- 收藏(我喜欢的音乐) ------------------------------------------------

export interface FavoritesState {
  playlist_id: number | null
  item_ids: string[]
}

export const fetchFavorites = () => getJson<FavoritesState>('/api/favorites')
export const setFavorite = (src: PlaylistSource, favorite: boolean) =>
  send<FavoritesState>('POST', '/api/favorites', { ...src, favorite })

// ---- 曲库 --------------------------------------------------------------

/** 键和 web_library._item_payload 一一对应(tests/test_song_name_payload_keys.py 钉住):
 *  id, title, type, track, artist, duration, path, thumb, tags, requester, requester_avatar, asked_at, merged */
export interface LibraryItem {
  id: string
  title: string
  /** 显示名用 typeLabel() */
  type: string
  artist: string
  /** 秒;还不知道是 0 */
  duration: number
  /** 本地文件是相对路径,其余是 URL */
  path: string
  /** data: URI;没有封面时为空串 */
  thumb: string
  tags: string[]
  /** 在这个服务器第一次点它的人,名字和头像同 QueueItem;没有记录是 null(别的服务器有人点过也是) */
  requester: string | null
  requester_avatar: string | null
  /** 那次是什么时候点的,unix 秒;和 requester 一起有、一起没有 */
  asked_at: number | null
  /** 这个服务器看到的歌名,和 title(视频原标题)一样时是 '';规则同 CurrentItem.track */
  track: string
  /** 有几个别的视频认成了这首、合并进来 */
  merged: number
}

// ---- 歌名不对:认出来的、原标题、这个服务器里改过的 ----
// 键和 web_song_name.name_payload 一一对应,tests/test_song_name_payload_keys.py 钉住:
//   GET  {id, shown{title, artist}, raw_title, recognised{title, artist, by, level}|null,
//         fix{kind, title, artist, by, at}|null, same_as{id, name}|null, merged[{id, raw_title, since}],
//         can_edit, limits{title, artist}}
//   POST {name, status}
//   曲库一行 LibraryItem、队列一条 CurrentItem 的键也在那个测试里

export interface SongName {
  id: string
  /** 这个服务器里显示的 */
  shown: { title: string; artist: string }
  raw_title: string
  /** 认歌认出来的;level guess 不会拿来显示。by 是哪家认的,老数据可能没有 */
  recognised: { title: string; artist: string; by: string | null; level: 'sure' | 'likely' | 'guess' } | null
  /** raw:说了"不是这首",显示原标题;manual:自己写的。by 是改的人当时的名字,at 是 unix 秒 */
  fix: { kind: 'raw' | 'manual'; title: string; artist: string; by: string | null; at: number } | null
  /** 这个视频在这个服务器被认成了曲库里的另一首(合并进去了) */
  same_as: { id: string; name: string } | null
  /** 认成这首、合并进来的视频 */
  merged: { id: string; raw_title: string; since: number }[]
  can_edit: boolean
  limits: { title: number; artist: number }
}

export type SongNameAction =
  | { action: 'raw' | 'undo' }
  | { action: 'manual'; title: string; artist: string }
  | { action: 'split'; other?: string }

/** 服务器说不行的时候:error 是它给的代码,其余字段看是哪一种 */
export interface SongNameProblem {
  error?: string
  field?: 'title' | 'artist'
  reason?: 'empty' | 'too_long' | 'not_text'
  /** 秒 */
  retry_after?: number
}
export class SongNameError extends Error {
  readonly status: number
  readonly problem: SongNameProblem
  constructor(status: number, problem: SongNameProblem) {
    super(`song name -> ${status} ${problem.error ?? ''}`)
    this.status = status
    this.problem = problem
  }
}

async function nameCall<T>(id: string, body?: SongNameAction, headers: Record<string, string> = {}): Promise<T> {
  const rv = await apiFetch(`${BASE}/api/library/${encodeURIComponent(id)}/name`, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...headers },
    body: body && JSON.stringify(body),
  })
  if (rv.ok) return rv.json()
  const problem: SongNameProblem = await rv.json().catch(() => ({}))
  problem.retry_after ??= Number(rv.headers.get('Retry-After')) || undefined
  throw new SongNameError(rv.status, problem)
}

export const fetchSongName = (id: string) => nameCall<SongName>(id)
/** 改完 status 是整个播放状态(和 POST /api/controls 一样,按 X-DJ-Queue 带不带队列) */
export const postSongName = (id: string, body: SongNameAction, queueTag: string) =>
  nameCall<{ name: SongName; status: BotStatus }>(id, body, queueHeader(queueTag))

export interface LibraryInfo {
  dirs: string[]
  tags: string[]
  /** guild = 这个服务器只看自己加过的歌 */
  scope?: LibraryScope
}

export interface LibraryFilter {
  /** 逗号分隔的 file / url / radio */
  type: string
  /** 逗号分隔,全部命中 */
  tags: string
  /** 空格分隔,全部命中 */
  keywords: string
}

export interface LibraryQuery extends LibraryFilter {
  page: number
  /** LibraryArtist.key:只要这位歌手的 */
  artist?: string
  /** 只要没有歌手的 */
  uncategorised?: boolean
}

export interface LibraryPage {
  items: LibraryItem[]
  total: number
  total_pages: number
  active_page: number
}

export interface LibraryArtist {
  key: string
  name: string
  count: number
  /** 拿哪首歌的封面当这位歌手的图;都没有封面是 null */
  cover: string | null
}

/** keywords 在这里找的是歌手名(任意一种写法) */
export interface LibraryArtists {
  artists: LibraryArtist[]
  uncategorised: number
}

export const fetchLibraryInfo = () => getJson<LibraryInfo>('/api/library/info')
export const queryLibrary = (q: LibraryQuery) => postJson<LibraryPage>('/api/library/query', q)
export const queryLibraryArtists = (q: LibraryFilter) => postJson<LibraryArtists>('/api/library/artists', q)
export const enqueueLibraryItem = (id: string, mode: 'append' | 'next') =>
  postJson<{ ok: boolean }>('/api/library/enqueue', { id, mode })
/** 一位歌手(或未分类)的歌全部加入队列;name 是队列里这一组显示的名字 */
export const enqueueLibraryAll = (q: Omit<LibraryQuery, 'page'> & { name: string }) =>
  postJson<{ queued: number }>('/api/library/enqueue_all', q)

// ---- 搜索 ---------------------------------------------------------------

export interface SearchResult {
  source: 'youtube' | 'bilibili'
  id: string
  url: string
  title: string
  uploader: string
  duration: number
  thumbnail: string
  /** 入队后的条目 id(看有没有收藏过) */
  item_id?: string
}

/** failed:这次没搜成的来源 */
export const searchSongs = (q: string) =>
  getJson<{ results: SearchResult[]; failed: string[] }>(`/api/search?q=${encodeURIComponent(q)}`)
export const searchAdd = ({ source, id, url }: SearchResult, queueTag: string) =>
  postJson<BotStatus>('/api/search/add', { source, id, url }, queueHeader(queueTag))

// ---- 统计 ---------------------------------------------------------------

interface SongCount { item_id: string; title: string; count: number }
export interface Stats {
  total_plays: number
  total_seconds: number
  unique_tracks: number
  by_type: { type: string; count: number }[]
  top_tracks: SongCount[]
  top_users: { user: string; count: number; avatar: string | null }[]
  /** 24 个数,0 点到 23 点 */
  hours: number[]
  most_skipped: SongCount[]
  busiest_day: { date: string; count: number } | null
}

/** guild:服务器 id,'all' = 全部(bot 主人),空 = 现在选的 */
export const fetchStats = (guild: string) =>
  getJson<Stats>(`/api/stats${guild ? `?guild=${encodeURIComponent(guild)}` : ''}`)

// ---- 缓存管理 -----------------------------------------------------------

export interface CacheEntry {
  id: string
  title: string
  url: string
  duration: number
  size: number
  files: number
  complete: boolean
  last_played: number
  last_used: number
  plays: number
  pinned: boolean
  frequent: boolean
  in_queue: boolean
  downloading: boolean
}

export interface CacheSummary {
  folder: string
  persistent: boolean
  total_bytes: number
  count: number
  pinned_bytes: number
  limit_bytes: number | null
  disk_total: number
  disk_free: number
  auto_keep_plays: number
  keep_days: number
}

export const fetchCache = () => getJson<{ summary: CacheSummary; entries: CacheEntry[] }>('/api/cache')
export const pinCache = (id: string, pinned: boolean) =>
  send<{ id: string; pinned: boolean }>('POST', '/api/cache/pin', { id, pinned })
export async function deleteCache(id: string, force = false): Promise<number> {
  const rv = await apiFetch(`${BASE}/api/cache/delete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, force }),
  })
  if (rv.status === 409) throw new Error('busy')
  if (!rv.ok) throw new Error(String(rv.status))
  return (await rv.json()).freed
}
export const cleanupCache = (mode: 'limit' | 'expired' | 'unpinned') =>
  send<{ freed: number }>('POST', '/api/cache/cleanup', { mode })
export const saveCacheToLibrary = (id: string) => send<{ path: string }>('POST', '/api/cache/save', { id })

export function formatBytes(n: number): string {
  if (!n) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.min(units.length - 1, Math.floor(Math.log(n) / Math.log(1024)))
  const v = n / 1024 ** i
  return `${v >= 100 || i === 0 ? v.toFixed(0) : v.toFixed(1)} ${units[i]}`
}

// ---- 频道 / 跟随 ---------------------------------------------------------

// Discord 的 ID 超过 JS 安全整数范围,API 里都是字符串

export interface ChannelUser {
  session: string
  name: string
  /** 头像地址;没有是 null */
  avatar: string | null
  is_me: boolean
  is_bot: boolean
  is_bot_account?: boolean
  muted: boolean
  deafened: boolean
}

export type ChannelKind = 'guild' | 'category' | 'voice' | 'stage'

export interface ChannelNode {
  id: string
  name: string
  path: string[]
  temporary: boolean
  kind: ChannelKind
  joinable: boolean
  afk: boolean
  users: ChannelUser[]
  children: ChannelNode[]
}

export type FollowMode = 'off' | 'auto' | 'user'

export interface ChannelOverview {
  tree: ChannelNode | null
  server_name: string
  current_channel_id: string | null
  settings: {
    default_path: string[]
    default_channel_id: string | null
    follow: FollowMode
    follow_user: string
    return_home: boolean
    idle_pause_minutes: number
    idle_resume: boolean
    idle_leave_minutes: number
    auto_rejoin: boolean
  }
  online_users: string[]
  /** false = 只能移动 / 离开,不能改设置(要能管理这个服务器) */
  can_edit_settings?: boolean
}

export const fetchChannels = (opts?: ReadOptions) => getJson<ChannelOverview>('/api/channels', opts)
export const saveChannelSettings = (body: Partial<{
  default_channel_id: string | null; follow: FollowMode; follow_user: string; return_home: boolean
  idle_pause_minutes: number; idle_resume: boolean; idle_leave_minutes: number; auto_rejoin: boolean
}>) => send<ChannelOverview>('POST', '/api/channels/settings', body)
export const joinChannel = (channel_id: string) =>
  send<ChannelOverview>('POST', '/api/channels/join', { channel_id })
export const leaveChannel = () => send<ChannelOverview>('POST', '/api/channels/leave')

// ---- Discord 绑定 --------------------------------------------------------

export const createBindCode = () =>
  send<{ code: string; expires_at: number; command: string }>('POST', '/api/me/bind')
export const unbindDiscord = () => send<Me>('DELETE', '/api/me/bind')

// ---- 导入歌单 -----------------------------------------------------------

export interface ImportJob {
  id: string
  status: 'listing' | 'matching' | 'done' | 'error'
  source: 'youtube' | 'netease' | 'qqmusic' | 'spotify'
  total: number
  processed: number
  matched: number
  added?: number
  playlist_id?: number
  source_title?: string
  unmatched?: string[]
  error?: string
  note?: 'spotify_truncated'
}

export async function startImport(url: string, playlistId?: number): Promise<string> {
  const rv = await apiFetch(`${BASE}/api/playlists/import`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(playlistId ? { url, playlist_id: playlistId } : { url }),
  })
  const body = await rv.json().catch(() => ({}))
  if (!rv.ok) throw new Error(body.error ?? String(rv.status))
  return body.job_id
}
export const fetchImportJob = (id: string) => getJson<ImportJob>(`/api/playlists/import/${id}`)

// ---- 日志 ---------------------------------------------------------------

export type LogLevel = 'DEBUG' | 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL'

export interface LogEntry {
  seq: number
  ts: number
  level: LogLevel
  name: string
  msg: string
  exc: string | null
  src: string
  thread: string
  /** 每次启动不同;用来在列表里画"重启"分隔线 */
  run: string
}

export interface LogState {
  level: LogLevel
  debug_until: number | null
  run: string
  started_at: number
  persistent: boolean
}

export const fetchLogs = (after: number, level: LogLevel, q: string) =>
  getJson<{ entries: LogEntry[]; last_seq: number; truncated: boolean; state: LogState }>(
    `/api/logs?after=${after}&level=${level}&q=${encodeURIComponent(q)}&limit=1000`)
export const setDebugLogging = (enabled: boolean) => send<LogState>('POST', '/api/logs/debug', { enabled })
export const logsDownloadUrl = (level: LogLevel, q: string) =>
  `${BASE}/api/logs/download?level=${level}&q=${encodeURIComponent(q)}`

let lastReport = { key: '', at: 0 }
/** 前端未捕获的错误报给后端,出现在日志面板里(bot.webui)。同一条 10 秒内只报一次。 */
export function reportClientError(message: string, stack?: string) {
  const key = message.slice(0, 200)
  const now = Date.now()
  if (key === lastReport.key && now - lastReport.at < 10000) return
  lastReport = { key, at: now }
  apiFetch(`${BASE}/api/logs/client`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, stack: stack ?? '', url: location.href }),
    priority: 'low', // telemetry: never ahead of the user's own requests
  }).catch(() => { /* 报错本身失败就算了 */ })
}
