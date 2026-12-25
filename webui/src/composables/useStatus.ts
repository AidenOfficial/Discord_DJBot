import { computed, reactive, ref, shallowRef, watch } from 'vue'
import { fetchStatus, postControls, postQueue, type BotStatus, type ControlAction, type QueueAction, type QueueItem } from '../api'
import { selectedGuild } from '../guild'

const POLL_MS = 3000

// 模块级单例:所有组件看同一份状态、队列和播放头。
// 状态和队列来自同一次响应(见 api.ts 的 X-DJ-Queue),在同一刻写进来,页面上"正在放的"和
// 时间表总是一起换,不会先换一半。
export const status = shallowRef<BotStatus | null>(null)
export const queue = shallowRef<QueueItem[]>([])
/** "上一首"会放回来的歌,最近放完的在最后 */
const history = shallowRef<QueueItem[]>([])
const error = ref<string | null>(null)
const clock = reactive({ playhead: 0 })

let started = false
let lastSync = 0 // performance.now() at the time of the last poll
const syncedAt = ref(0) // 同上,给需要本地推算的组件(准备面板)用
let queueTag = 'none'

function publish(s: BotStatus) {
  if (s.queue) {
    queue.value = s.queue.items
    history.value = s.queue.history
    queueTag = s.queue_tag
  }
  status.value = s
  lastSync = performance.now()
  syncedAt.value = lastSync
  clock.playhead = quantize(s.playhead)
  error.value = null
}

/** 换过服务器,这个回答是旧服务器的。没指定服务器时问到的就是后端选的默认那个,随后选中的也是它 */
const otherGuild = (asked: string) => !!asked && asked !== selectedGuild.value

// ---- 先后 ----
// 连着点的几个操作可能乱序返回,只认最后发出的那个;操作还在路上、或者比它早发出的轮询带回来的是旧状态,丢掉。
let sent = 0
let applied = 0
let waiting = 0

/** 发一个会改变播放或队列的请求,用返回的状态更新页面。失败时抛错,页面回到服务器上的样子。 */
async function run<T extends BotStatus>(request: (tag: string) => Promise<T>): Promise<T> {
  const guild = selectedGuild.value
  const ticket = ++sent
  waiting++
  try {
    const s = await request(queueTag)
    if (!otherGuild(guild) && ticket > applied) {
      applied = ticket
      publish(s)
    }
    return s
  } catch (e) {
    queueTag = 'none' // 页面可能已经先改了顺序:下一次要回整个队列
    throw e
  } finally {
    waiting--
    // 正在路上的那次轮询是旧的,等它回来再问一次
    if (!waiting && applied !== sent) void (polling ?? Promise.resolve()).then(poll)
  }
}

let polling: Promise<void> | null = null
function poll(): Promise<void> {
  return (polling ??= (async () => {
    const guild = selectedGuild.value
    const ticket = sent
    try {
      const s = await fetchStatus(refreshQueue() ? 'none' : queueTag)
      if (!otherGuild(guild) && !waiting && ticket === sent) {
        applied = sent
        publish(s)
      }
    } catch (e) {
      if (!otherGuild(guild)) error.value = e instanceof Error ? e.message : String(e)
    } finally {
      polling = null
    }
  })())
}

/** 排着的歌正在下载:下载进度不算队列变化,要主动多要一次 */
function refreshQueue() {
  return queue.value.some((it) => it.download)
}

// 换服务器:旧服务器的状态立刻清掉,马上拉新的(不等下一轮)。
// 第一次打开时从"没指定"变成默认服务器不算换,不然刚显示出来的内容会闪没一次
watch(selectedGuild, (_, was) => {
  if (!was) return
  status.value = null
  queue.value = []
  history.value = []
  queueTag = 'none'
  error.value = null
  clock.playhead = 0
  polling = null
  if (started) void poll()
})

// 播放头按 0.25 秒一档写进响应式状态:进度条和歌词够用了,
// 而不是每一帧(120Hz 屏上每秒 120 次)让正在播放页重渲染。
const PLAYHEAD_STEP = 0.25
let raf = 0
function quantize(seconds: number) {
  return Math.floor(seconds / PLAYHEAD_STEP) * PLAYHEAD_STEP
}

function isAdvancing() {
  const s = status.value
  return !!s && s.play && !s.empty && !s.prep  // 还在准备(没出声)时进度不走
}

function tick() {
  raf = 0
  const s = status.value
  if (!s || !isAdvancing()) return  // 暂停 / 没歌:停掉循环,状态变了 ensureTicking() 再开
  const elapsed = (performance.now() - lastSync) / 1000
  const duration = s.current?.duration || 0
  const pos = s.playhead + elapsed
  const next = quantize(duration > 0 ? Math.min(pos, duration) : pos)
  if (next !== clock.playhead) clock.playhead = next
  raf = requestAnimationFrame(tick)
}

function ensureTicking() {
  if (!raf && isAdvancing()) raf = requestAnimationFrame(tick)
}

watch(() => isAdvancing(), ensureTicking)

// 等待开播 / 后台下载时每秒刷新,平时 3 秒一次;这首快放完时在它结束那一刻就问,换歌不用等下一轮
function nextDelay() {
  const s = status.value
  if (s?.prep || s?.current?.download) return 1000
  const left = isAdvancing() && s?.current?.duration
    ? (s.current.duration - s.playhead) * 1000 - (performance.now() - lastSync) : Infinity
  return Math.min(POLL_MS, Math.max(400, left + 250))
}

// 页面隐藏(切走标签页、Discord 最小化;Electron 常常不节流后台定时器)时不轮询,
// 回到前台立刻拉一次,让进度马上对齐。
let pollTimer: ReturnType<typeof setTimeout> | undefined

async function pollLoop() {
  clearTimeout(pollTimer)
  await poll()
  clearTimeout(pollTimer)
  if (document.visibilityState !== 'hidden') pollTimer = setTimeout(pollLoop, nextDelay())
}

function onVisibility() {
  if (document.visibilityState === 'hidden') clearTimeout(pollTimer)
  else void pollLoop()
}

function ensureStarted() {
  if (started) return
  started = true
  document.addEventListener('visibilitychange', onVisibility)
  void pollLoop()
}

/** 播放控制。失败时在页面上提示连不上,不抛错。 */
export async function control(body: ControlAction): Promise<boolean> {
  try {
    await run((tag) => postControls(body, tag))
    return true
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
    return false
  }
}

/** 改队列(移动、移除、插到下一首……) */
export async function editQueue(body: QueueAction): Promise<boolean> {
  try {
    await run((tag) => postQueue(body, tag))
    return true
  } catch {
    return false
  }
}

/** 拖动、上下移:先在页面上换好位置,再告诉服务器 */
export function moveInQueue(from: number, to: number): Promise<boolean> {
  const items = queue.value.slice()
  items.splice(to, 0, ...items.splice(from, 1))
  queue.value = items
  queueTag = 'none'
  return editQueue({ action: 'move', index: from, to })
}

export function useStatus() {
  ensureStarted()
  const progress = computed(() => {
    const duration = status.value?.current?.duration || 0
    if (!duration) return 0
    return Math.min(1, clock.playhead / duration)
  })
  return { status, queue, history, error, clock, progress, syncedAt, refresh: poll, run, control, editQueue }
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) seconds = 0
  const s = Math.floor(seconds)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m)
  const ss = String(sec).padStart(2, '0')
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}
