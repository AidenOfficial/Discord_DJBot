<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { apiFetch, fetchLogs, logsDownloadUrl, setDebugLogging, type LogEntry, type LogLevel, type LogState } from '../api'
import { embedded } from '../activity'
import { announce } from '../composables/useAnnounce'
import { usePolling } from '../composables/usePolling'
import { toast } from '../composables/useToast'
import { locale, t } from '../i18n'
import type { Key } from '../i18n/en'

/** 一行日志,加上显示用的时间:到的时候格式化一次,不在每次渲染时重算 */
type Row = LogEntry & { stamp: string }

const MAX_ENTRIES = 2000
const POLL_MS = 2000

const entries = ref<Row[]>([])
const state = ref<LogState | null>(null)
const level = ref<LogLevel>('INFO')
const query = ref('')
const live = ref(true)
const error = ref('')
const busy = ref(false)
const scroller = ref<HTMLElement | null>(null)
const expanded = ref<Record<number, boolean>>({})
let lastSeq = 0
let knownRun = '' // 当前 bot 进程的 run id;变了说明 bot 重启过,序号重新编过
let generation = 0 // 筛选条件一变就作废还在路上的请求

const LEVELS: { key: LogLevel; label: Key }[] = [
  { key: 'DEBUG', label: 'logs.lvAll' },
  { key: 'INFO', label: 'logs.lvInfo' },
  { key: 'WARNING', label: 'logs.lvWarn' },
  { key: 'ERROR', label: 'logs.lvError' },
]

function nearBottom() {
  const el = scroller.value
  return !el || el.scrollHeight - el.scrollTop - el.clientHeight < 40
}

function scrollToEnd() {
  const el = scroller.value
  if (!el) return
  el.scrollTo({ top: el.scrollHeight })
  // 新的行这时还在屏幕外,content-visibility 按一行的高度占位;下一帧排好、长的行变高之后
  // 再滚一次,否则离底部超过 40px,就不再跟着新日志走了
  requestAnimationFrame(() => requestAnimationFrame(() => el.scrollTo({ top: el.scrollHeight })))
}

function setError(msg: string) {
  // 每 2 秒轮询一次:话变了才念
  if (msg !== error.value) announce(msg, { assertive: true })
  error.value = msg
}

async function poll() {
  const gen = generation
  try {
    const rv = await fetchLogs(lastSeq, level.value, query.value.trim())
    if (gen !== generation) return
    state.value = rv.state
    error.value = ''
    if (knownRun && rv.state.run !== knownRun) {
      // bot 重启了,序号从头编过:整体重拉
      knownRun = rv.state.run
      lastSeq = 0
      entries.value = []
      return poll()
    }
    knownRun = rv.state.run
    lastSeq = rv.last_seq
    if (rv.entries.length) {
      const stick = nearBottom()
      entries.value = [...entries.value, ...rv.entries.map(withStamp)].slice(-MAX_ENTRIES)
      if (stick) {
        await nextTick()
        scrollToEnd()
      }
    }
  } catch (e) {
    if (gen === generation) setError(e instanceof Error && e.message.endsWith('403') ? t('logs.forbidden') : t('logs.loadFailed'))
  }
}

// 页面隐藏时停,切回来马上补上
const poller = usePolling(poll, POLL_MS)

async function restart() {
  generation++
  lastSeq = 0
  entries.value = []
  expanded.value = {}
  await poll()
  if (live.value) poller.start()
}

let debounce: ReturnType<typeof setTimeout> | undefined
watch(level, restart)
watch(query, () => { clearTimeout(debounce); debounce = setTimeout(restart, 350) })
watch(live, (on) => (on ? poller.start(true) : poller.stop()))

onMounted(restart)
onBeforeUnmount(() => { clearTimeout(debounce); generation++ })

// 保存时开关不禁用(禁用会丢焦点),这期间再拨的就退回去
async function toggleDebug(e: Event) {
  const box = e.target as HTMLInputElement
  if (!state.value || busy.value) {
    box.checked = !!state.value?.debug_until
    return
  }
  busy.value = true
  try {
    state.value = await setDebugLogging(!state.value.debug_until)
    await poll()
  } catch {
    box.checked = !!state.value?.debug_until
    toast(t('common.saveFailed'), { error: true })
  } finally {
    busy.value = false
  }
}

// ---- 显示 ----
const today = new Date().toDateString()
const TIME_OPTS: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: false }
let timeFmt = new Intl.DateTimeFormat(locale.value, TIME_OPTS)
function stamp(ts: number) {
  const d = new Date(ts * 1000)
  const time = timeFmt.format(d)
  return d.toDateString() === today ? time : `${d.getMonth() + 1}/${d.getDate()} ${time}`
}
function withStamp(e: LogEntry): Row {
  return { ...e, stamp: stamp(e.ts) }
}
watch(locale, (loc) => {
  timeFmt = new Intl.DateTimeFormat(loc, TIME_OPTS)
  entries.value = entries.value.map(withStamp)
})

const LEVEL_NAME: Record<string, Key> = { DEBUG: 'logs.lvDebug', INFO: 'logs.lvInfo', WARNING: 'logs.lvWarn', ERROR: 'logs.lvError', CRITICAL: 'logs.lvError' }

/** 日志条目之间插入"重启"分隔线 */
const rows = computed(() => {
  const out: ({ kind: 'entry'; e: Row } | { kind: 'restart'; key: string })[] = []
  let run: string | null = null
  for (const e of entries.value) {
    if (run !== null && e.run !== run) out.push({ kind: 'restart', key: `r${e.seq}` })
    run = e.run
    out.push({ kind: 'entry', e })
  }
  return out
})

const errorCount = computed(() =>
  entries.value.filter((e) => (e.level === 'ERROR' || e.level === 'CRITICAL') && e.run === state.value?.run).length)

const debugUntil = computed(() =>
  state.value?.debug_until
    ? new Date(state.value.debug_until * 1000).toLocaleTimeString(locale.value, { hour: '2-digit', minute: '2-digit', hour12: false })
    : '')

function asText(e: LogEntry) {
  const name = e.name === 'bot' ? '' : ` ${e.name}`
  return `${new Date(e.ts * 1000).toISOString()} ${e.level}${name} ${e.msg}${e.exc ? `\n${e.exc}` : ''}`
}

async function copyAll() {
  try {
    await navigator.clipboard.writeText(entries.value.map(asText).join('\n'))
    toast(t('me.copied'))
  } catch {
    toast(t('logs.copyFailed'), { error: true })
  }
}

const downloadHref = computed(() => logsDownloadUrl(level.value, query.value.trim()))

// Activity 里令牌只在请求头里,普通链接会把 iframe 带到登录页:取回来再存成文件
async function downloadEmbedded() {
  try {
    const rv = await apiFetch(downloadHref.value)
    if (!rv.ok) throw new Error(String(rv.status))
    const name = /filename="([^"]+)"/.exec(rv.headers.get('Content-Disposition') ?? '')?.[1] ?? 'djbot-logs.txt'
    const url = URL.createObjectURL(await rv.blob())
    Object.assign(document.createElement('a'), { href: url, download: name }).click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  } catch {
    toast(t('logs.downloadFailed'), { error: true })
  }
}

// 调用栈:名字不变,展开没展开由 aria-expanded 说
const uid = useId()
const traceId = (seq: number) => `${uid}-trace-${seq}`
function toggleTrace(seq: number) {
  expanded.value[seq] = !expanded.value[seq]
}
function onRowClick(e: Row) {
  // 选中一段文字是要复制,不是要展开
  if (e.exc && !window.getSelection()?.toString()) toggleTrace(e.seq)
}

// 级别:一个 Tab 停靠点,方向键换选项
function onLevelKey(e: KeyboardEvent) {
  const cur = LEVELS.findIndex((l) => l.key === level.value)
  const n = LEVELS.length
  const next = {
    ArrowRight: (cur + 1) % n, ArrowDown: (cur + 1) % n,
    ArrowLeft: (cur - 1 + n) % n, ArrowUp: (cur - 1 + n) % n, Home: 0, End: n - 1,
  }[e.key]
  if (next === undefined) return
  e.preventDefault()
  level.value = LEVELS[next]!.key
  ;(e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus()
}
</script>

<template>
  <section class="page p-logs">
    <h1>{{ t('nav.logs') }}</h1>
    <div class="bar-row">
      <div class="seg" role="radiogroup" :aria-label="t('logs.level')" @keydown="onLevelKey">
        <button
          v-for="l in LEVELS"
          :key="l.key"
          type="button"
          role="radio"
          :aria-checked="level === l.key"
          :tabindex="level === l.key ? 0 : -1"
          @click="level = l.key"
        >{{ t(l.label) }}</button>
      </div>
      <input
        v-model="query"
        type="search"
        class="inp find"
        :placeholder="t('logs.search')"
        :aria-label="t('logs.searchLabel')"
        autocomplete="off"
        autocorrect="off"
        autocapitalize="none"
        spellcheck="false"
        enterkeyhint="search"
      >
      <div class="do">
        <button type="button" class="btn" :title="t(live ? 'logs.pauseHint' : 'logs.resumeHint')" @click="live = !live">
          <Icon :icon="live ? 'pause' : 'play'" />{{ t(live ? 'logs.pause' : 'logs.resume') }}
        </button>
        <button type="button" class="btn" :disabled="!entries.length" @click="copyAll"><Icon icon="copy" />{{ t('logs.copy') }}</button>
        <button v-if="embedded" type="button" class="btn" :title="t('logs.downloadHint')" @click="downloadEmbedded"><Icon icon="download" />{{ t('logs.download') }}</button>
        <a v-else class="btn" :href="downloadHref" download :title="t('logs.downloadHint')"><Icon icon="download" />{{ t('logs.download') }}</a>
      </div>
    </div>
    <p class="hint about">
      {{ t('logs.runStarted', { time: state ? stamp(state.started_at) : '…' }) }}<template v-if="errorCount">{{ t('common.comma') }}<b class="oops">{{ t('logs.errorCount', { n: errorCount }) }}</b></template>
    </p>
    <p v-if="error" class="oops about">{{ error }}</p>

    <div ref="scroller" class="log" tabindex="0" role="region" :aria-label="t('nav.logs')">
      <p v-if="!entries.length" class="hint">{{ query.trim() ? t('logs.noMatch') : t('logs.empty') }}</p>
      <ol v-else role="list">
        <!-- v-memo:每次轮询只多出几行,前面的行不重新渲染 -->
        <li
          v-for="row in rows"
          :key="row.kind === 'entry' ? row.e.seq : row.key"
          v-memo="row.kind === 'entry' ? [row.e, !!expanded[row.e.seq], locale] : [row.key, locale]"
          :class="row.kind === 'entry' ? [`lv-${row.e.level}`, { trace: row.e.exc }] : 'again'"
          :title="row.kind === 'entry' ? `${row.e.src}, ${row.e.thread}` : undefined"
          @click="row.kind === 'entry' && onRowClick(row.e)"
        >
          <template v-if="row.kind === 'restart'">{{ t('logs.restarted') }}</template>
          <template v-else>
            <time>{{ row.e.stamp }}</time>
            <b>{{ t(LEVEL_NAME[row.e.level] ?? 'logs.lvInfo') }}</b>
            <span>{{ row.e.name === 'bot' ? '' : row.e.name }}</span>
            <div>
              <p>{{ row.e.msg }}</p>
              <template v-if="row.e.exc">
                <button
                  type="button"
                  :aria-expanded="!!expanded[row.e.seq]"
                  :aria-controls="expanded[row.e.seq] ? traceId(row.e.seq) : undefined"
                  @click.stop="toggleTrace(row.e.seq)"
                ><Icon :icon="expanded[row.e.seq] ? 'angle-down' : 'angle-right'" /> {{ t('logs.showTrace') }}</button>
                <pre v-if="expanded[row.e.seq]" :id="traceId(row.e.seq)">{{ row.e.exc }}</pre>
              </template>
            </div>
          </template>
        </li>
      </ol>
    </div>

    <label class="set">
      <span>{{ t('logs.debug') }}<small class="hint">{{ state?.debug_until ? t('logs.debugOn', { time: debugUntil }) : t('logs.debugHint') }}</small></span>
      <input type="checkbox" role="switch" class="switch" :checked="!!state?.debug_until" :disabled="!state" @change="toggleDebug">
    </label>
    <p class="hint">{{ t(state?.persistent ? 'logs.persistent' : 'logs.memoryOnly') }}</p>
  </section>
</template>

<style scoped>
/* 日志自己滚动:工具栏一直在,新的一行总在最底下 */
.p-logs { display: flex; flex-direction: column; min-height: 100%; }
.bar-row { margin-top: 0; justify-content: flex-start; }
.find { flex: 1 1 180px; min-width: 0; max-width: 320px; }
.do { display: flex; flex-wrap: wrap; gap: 8px; margin-inline-start: auto; }
.about { margin-top: 12px; }
.log { flex: 1 1 360px; height: 360px; padding-inline: 12px; overflow-y: auto; overscroll-behavior: contain; }
.log li { content-visibility: auto; contain-intrinsic-block-size: auto calc(1lh + 18px); }
.log p { white-space: pre-wrap; }
.trace { cursor: pointer; }
.log button { margin-top: 2px; color: var(--soft); }
.log button:hover { color: var(--ink); }
.log pre { margin-top: 6px; overflow-wrap: anywhere; font-size: .8125rem; white-space: pre-wrap; }
.log .again { display: flex; align-items: center; gap: 14px; color: var(--soft); }
.again::before, .again::after { content: ""; flex: 1; height: 1px; background: var(--line); }
.set { flex: none; margin-top: 10px; }
.set small { display: block; }
@media (max-width: 719px) {
  .do { margin-inline-start: 0; }
  .find { max-width: none; }
  .log li > div { grid-column: 1 / -1; }
  .log button { min-height: 44px; min-width: 100%; text-align: start; }
}
</style>
