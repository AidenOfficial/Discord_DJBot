<script lang="ts">
import type { Lyrics as CachedLyrics } from '../api'

// 模块级:关掉再打开时,当前这首的歌词直接显示,不用再等一次请求
let lastLyrics: { id: string; data: CachedLyrics } | null = null
</script>

<script setup lang="ts">
// 歌词:占住时间表的位置,一行行跟着唱。点一行跳到那里。
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { fetchLyrics, postLyricsOffset, type CurrentItem, type Lyrics } from '../api'
import { useSeek } from '../composables/useSeek'
import { useStatus } from '../composables/useStatus'
import { t } from '../i18n'

const props = defineProps<{ current: CurrentItem }>()
const emit = defineEmits<{ close: [] }>()
const { clock } = useStatus()
const { dragAt, canSeek, seek } = useSeek()

// ---- 取歌词:状态轮询里的 current.lyrics 变成 found / instrumental 才去取 ----
const lyrics = ref<Lyrics | null>(null)
const loadedFor = ref('')
watch(
  () => [props.current.id, props.current.lyrics] as const,
  async ([id, state]) => {
    if (loadedFor.value !== id) {
      lyrics.value = null
      loadedFor.value = ''
    }
    if ((state !== 'found' && state !== 'instrumental') || loadedFor.value === id) return
    // 先显示缓存的,同时照样去取一次(别人可能调过偏移)
    if (lastLyrics?.id === id) {
      lyrics.value = lastLyrics.data
      loadedFor.value = id
    }
    try {
      const data = await fetchLyrics(id)
      if (props.current.id !== id) return
      lyrics.value = data
      loadedFor.value = id
      lastLyrics = { id, data }
    } catch {
      // 下一次轮询再试
    }
  },
  { immediate: true },
)

const lines = computed(() => lyrics.value?.lines ?? [])
const offset = ref(0)
watch(() => lyrics.value?.offset, (o) => { offset.value = o ?? 0 }, { immediate: true })
const follows = computed(() =>
  lines.value.length > 0 && (!!lyrics.value?.aligned || offset.value !== (lyrics.value?.offset ?? 0)))
// 能点歌词跳转时每行是一个按钮(键盘也能用);否则就是普通文字
const seekable = computed(() => canSeek.value && follows.value)

// 当前行:歌词时间 <= 播放位置 - 偏移 的最后一行(提前 0.2 秒亮起,跟听感一致)
const active = computed(() => {
  if (!follows.value) return -1
  const at = (dragAt.value ?? clock.playhead) - offset.value + 0.2
  const ls = lines.value
  let lo = 0
  let hi = ls.length - 1
  let found = -1
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    if (ls[mid]![0] <= at) { found = mid; lo = mid + 1 } else hi = mid - 1
  }
  return found
})

// ---- 自动滚动:手动滚过的 4 秒内不抢 ----
const box = ref<HTMLElement | null>(null)
let userScrollAt = -Infinity
function onUserScroll() { userScrollAt = performance.now() }
const calm = matchMedia('(prefers-reduced-motion: reduce)')
function scrollToActive(smooth: boolean) {
  const el = box.value?.querySelector<HTMLElement>(`[data-line="${active.value}"]`)
  if (!box.value || !el) return
  box.value.scrollTo({
    top: el.offsetTop - box.value.clientHeight * .42 + el.clientHeight / 2,
    behavior: smooth && !calm.matches ? 'smooth' : 'auto',
  })
}
watch(active, () => {
  // 键盘焦点在某一行上时也不滚:否则聚焦的那行会被滚出框外
  if (performance.now() - userScrollAt < 4000 || box.value?.querySelector(':focus-visible')) return
  void nextTick(() => scrollToActive(true))
})
watch(lyrics, () => nextTick(() => scrollToActive(false)))
onMounted(() => scrollToActive(false))

function onLineClick(time: number) {
  if (seekable.value) void seek(Math.max(0, time + offset.value))
}

// 每行都是按钮,但只有当前行在 Tab 顺序里(否则要按几十下 Tab 才能离开歌词),
// 行与行之间用 ↑ / ↓ / Home / End 移动焦点
const tabLine = computed(() => Math.max(0, active.value))
function onLineKey(e: KeyboardEvent, i: number) {
  const last = lines.value.length - 1
  const next = { ArrowDown: Math.min(last, i + 1), ArrowUp: Math.max(0, i - 1), Home: 0, End: last }[e.key]
  if (next === undefined) return
  e.preventDefault()
  box.value?.querySelector<HTMLElement>(`[data-line="${next}"] > button`)?.focus()
}

// ---- 手动调偏移:立即生效,停手 0.6 秒后存到服务器(大家共用) ----
let saveTimer: ReturnType<typeof setTimeout> | undefined
function setOffset(value: number) {
  offset.value = Math.round(value * 10) / 10
  clearTimeout(saveTimer)
  const id = props.current.id
  const saved = offset.value
  saveTimer = setTimeout(async () => {
    try {
      const data = await postLyricsOffset(id, saved)
      lastLyrics = { id, data }
      if (props.current.id === id) lyrics.value = data
    } catch { /* 保存失败只影响别人,自己这边已经生效 */ }
  }, 600)
}
onBeforeUnmount(() => clearTimeout(saveTimer))

const offsetLabel = computed(() =>
  t('lyrics.offset', { s: `${offset.value > 0 ? '+' : ''}${offset.value.toFixed(1)}` }))
const source = computed(() => {
  const s = lyrics.value?.source
  return s === 'netease' ? t('lyrics.netease') : s === 'lrclib' ? 'LRCLIB' : s || ''
})
const note = computed(() => {
  switch (props.current.lyrics) {
    case 'waiting': return t('lyrics.waiting')
    case 'pending': return t('lyrics.pending')
    case 'none': return t('lyrics.none')
    case 'instrumental': return t('lyrics.instrumental')
    default: return lyrics.value ? '' : t('lyrics.pending')
  }
})
</script>

<template>
  <section class="lyr" :aria-label="t('lyrics.title')">
    <header>
      <h1>{{ t('lyrics.title') }}</h1>
      <span v-if="source" class="hint">{{ t('lyrics.source', { source }) }}</span>
      <div v-if="lines.length" class="nudge">
        <span v-if="offset" class="hint">{{ offsetLabel }}</span>
        <!-- name starts with the visible text (label in name, for voice control) and explains it -->
        <button type="button" class="btn" :title="t('lyrics.earlier')" :aria-label="t('common.itemAction', { action: '−0.5s', title: t('lyrics.earlier') })" @click="setOffset(offset - .5)">−0.5s</button>
        <button type="button" class="btn" :title="t('lyrics.later')" :aria-label="t('common.itemAction', { action: '+0.5s', title: t('lyrics.later') })" @click="setOffset(offset + .5)">+0.5s</button>
        <button v-if="offset" type="button" class="btn" @click="setOffset(0)">{{ t('lyrics.reset') }}</button>
      </div>
      <button type="button" class="row-ic" :title="t('lyrics.close')" :aria-label="t('lyrics.close')" @click="emit('close')"><Icon icon="xmark" /></button>
    </header>
    <p v-if="note" class="lead">{{ note }}</p>
    <template v-else-if="lyrics">
      <p v-if="lines.length && !follows" class="hint unaligned">{{ t('lyrics.unaligned') }}</p>
      <div
        ref="box"
        class="box"
        :class="{ follow: follows }"
        :tabindex="seekable ? undefined : 0"
        @wheel.passive="onUserScroll"
        @touchmove.passive="onUserScroll"
        @keydown="onUserScroll"
      >
        <template v-if="lines.length">
          <p v-for="(line, i) in lines" :key="i" :data-line="i" :class="{ on: i === active }">
            <component
              :is="seekable ? 'button' : 'span'"
              :type="seekable ? 'button' : undefined"
              :tabindex="seekable ? (i === tabLine ? 0 : -1) : undefined"
              @click="onLineClick(line[0])"
              @keydown="onLineKey($event, i)"
            >
              <span v-if="line[1]">{{ line[1] }}</span>
              <span v-else aria-hidden="true">♪</span>
              <small v-if="line[2]">{{ line[2] }}</small>
            </component>
          </p>
        </template>
        <p v-else class="plain">{{ lyrics.plain }}</p>
      </div>
    </template>
  </section>
</template>

<style scoped>
.lyr { display: flex; flex-direction: column; height: 100%; padding: 18px var(--pad) 0; }
header { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; padding-bottom: 12px; }
h1 { font-size: 1.0625rem; font-weight: 700; }
.nudge { display: flex; align-items: center; gap: 6px; margin-inline-start: auto; }
.nudge .btn { min-height: 36px; padding: 0 10px; font-variant-numeric: tabular-nums; }
header > .row-ic { margin-inline-end: -10px; }
header > .row-ic:nth-child(-n + 3) { margin-inline-start: auto; }
.unaligned { padding-bottom: 12px; }
.box { position: relative; flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: var(--soft) transparent; }
.box p { max-width: 34em; font-size: 1.375rem; font-weight: 600; line-height: 1.35; text-wrap: balance; }
.follow::before, .follow::after { content: ""; display: block; height: 40%; }
.follow::before { height: 12%; }
.follow p { color: var(--soft); transition: color .25s; }
.follow p.on { color: var(--ink); }
.follow p:hover { color: var(--ink); }
.box :is(button, p > span) { display: block; width: 100%; padding: 7px 0; text-align: start; }
.box button:focus-visible { outline-offset: -2px; }
small { display: block; margin-top: 2px; font-size: .9375rem; font-weight: 400; color: var(--soft); }
.box .plain { padding-bottom: 32px; font-size: 1.0625rem; font-weight: 400; line-height: 1.8; white-space: pre-line; }
@media (max-width: 719px) {
  .lyr { padding-top: 10px; }
  .box p { font-size: 1.1875rem; }
  .box button { min-height: 44px; }
  .nudge .btn { min-height: 44px; }
}
@media (prefers-reduced-motion: reduce) { .follow p { transition: none; } }
</style>
