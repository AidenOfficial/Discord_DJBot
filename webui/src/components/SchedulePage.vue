<script lang="ts">
import { computed, ref, watch, type Ref } from 'vue'

// 切到别的页面再回来,展开着的歌单还展开着
const expanded = ref<Set<string>>(new Set())
const showAll = ref<Set<string>>(new Set())
</script>

<script setup lang="ts">
// 播放队列:按时间排的一张表,每首歌写明几点开始。第一行(黄色)是正在放的。
import type { QueueGroup, QueueItem } from '../api'
import { AUTOPLAY, firstBy, songArtist, songTitle } from '../composables/useNow'
import { ordered, place, useQueueMenus, type Entry } from '../composables/useQueue'
import { formatTime, useStatus } from '../composables/useStatus'
import { selectedGuild } from '../guild'
import { t } from '../i18n'
import { vProgress } from '../progress'
import CoverArt from './CoverArt.vue'
import WhoAsked from './WhoAsked.vue'

const emit = defineEmits<{ search: [] }>()
const { status } = useStatus()
const { openEntryMenu, openGroupMenu, openQueueMenu } = useQueueMenus()

watch(selectedGuild, () => {
  expanded.value = new Set()
  showAll.value = new Set()
})

// ---- 几点 ----
/** 这首是几点开始的(毫秒)。每次轮询都会算出差几百毫秒的值,差得多(跳转、暂停着)才更新,免得钟点来回跳 */
const base = ref(0)
watch(status, (s) => {
  if (!s?.current) return
  const at = Date.now() - s.playhead * 1000
  if (Math.abs(at - base.value) > 2000) base.value = at
}, { immediate: true })

const clockFormat = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const clock = (ms: number | null) => (ms === null ? '' : clockFormat.format(ms))

/** 每一条几点开始;不知道前面有多长(电台、直播、单曲循环)的就是 null。最后一个是全部放完的时间 */
const times = computed<(number | null)[]>(() => {
  const list = ordered.value
  const s = status.value
  const out: (number | null)[] = []
  let at: number | null = base.value
  list.forEach(({ item, index }, i) => {
    // 随机:放完一轮会重新洗牌,绕回去的那些没有准点
    if (i && index < list[0]!.index && s?.mode !== 'repeat') at = null
    out.push(at)
    if (at === null) return
    const skipped = i ? 0 : (s?.current?.skip_segments ?? [])
      .reduce((sum, [from, to]) => (from >= s!.playhead ? sum + to - from : sum), 0)
    at = item.duration && s?.mode !== 'single' ? at + (item.duration - skipped) * 1000 : null
  })
  out.push(at)
  return out
})

// ---- 表里的一行行。整张歌单一起排进来的折成一行,点开再列出里面的 ----
interface Cell extends Entry { at: number | null }
type Line =
  | { kind: 'song'; key: string; cell: Cell; cur: boolean; child: boolean }
  | { kind: 'group'; key: string; group: QueueGroup; first: Cell; n: number; duration: number }
  | { kind: 'rest'; key: string; of: string; n: number }

/** 一次最多画这么多行,上千首的队列不会卡住页面 */
const PAGE = 100

const lines = computed<Line[]>(() => {
  const cells = ordered.value.map((e, i): Cell => ({ ...e, at: times.value[i]! }))
  const out: Line[] = []
  let top = 0
  for (let i = 0; i < cells.length; top++) {
    if (top === PAGE && !showAll.value.has('')) {
      out.push({ kind: 'rest', key: 'rest', of: '', n: cells.length })
      break
    }
    const group = cells[i]!.item.group
    let j = i + 1
    // 正在放的总是单独一行
    if (group && i) while (j < cells.length && cells[j]!.item.group?.key === group.key) j++
    const run = cells.slice(i, j)
    if (group && run.length > 1) {
      // 歌单是从前面一首一首放掉的,用最后一首认它,放的过程中一直是同一行
      const key = `g${run.at(-1)!.item.uid}`
      out.push({
        kind: 'group', key, group, first: run[0]!, n: run.length,
        duration: run.reduce((sum, c) => sum + (c.item.duration || 0), 0),
      })
      if (expanded.value.has(group.key)) {
        const shown = showAll.value.has(group.key) ? run : run.slice(0, PAGE)
        for (const cell of shown) out.push({ kind: 'song', key: `m${cell.item.uid}`, cell, cur: false, child: true })
        if (shown.length < run.length) out.push({ kind: 'rest', key: `r${key}`, of: group.key, n: run.length })
      }
    } else {
      out.push({ kind: 'song', key: run[0]!.item.uid, cell: run[0]!, cur: i === 0, child: false })
    }
    i = j
  }
  return out
})

function toggle(set: Ref<Set<string>>, key: string) {
  const next = new Set(set.value)
  if (!next.delete(key)) next.add(key)
  set.value = next
}
const toggleGroup = (key: string) => toggle(expanded, key)
const toggleAll = (key: string) => toggle(showAll, key)

/** 一行的高度跟着时长走:普通歌一样高,长视频明显占一大段 */
const high = (seconds: number) => Math.round(Math.min(170, Math.max(62, 62 + (seconds / 60 - 8) * 1.6)))
const hgt = (seconds: number) => ({ '--hgt': `${high(seconds)}px` })

function subtitle(it: QueueItem) {
  if (!it.download || it.is_current) return songArtist(it)
  return songArtist(it) + t('common.comma') + (it.download.stage === 'downloading'
    ? t('queue.downloading', { pct: Math.round(it.download.progress * 100) })
    : t('queue.preparing'))
}
const askedBy = (name: string) => (name === AUTOPLAY ? t('common.comma') + t('queue.auto') : t('queue.by', { name }))
const groupName = (g: QueueGroup) => g.name || t('common.untitled')
const moreOf = (title: string) => t('common.itemAction', { action: t('common.more'), title })

const endText = computed(() => {
  switch (status.value?.mode) {
    case 'repeat': return t('queue.endRepeat')
    case 'single': return t('queue.endSingle')
    case 'random': return t('queue.endRandom')
    case 'autoplay': return t('queue.endAutoplay')
    default: return t('queue.end')
  }
})
/** [颜文字, 后面的话]:颜文字读屏会逐个念符号,只给眼睛看 */
const endParts = computed(() => /^(\(.+?\)) (.+)$/.exec(endText.value)?.slice(1) ?? ['', endText.value])

// ---- 拖着换位置(鼠标);键盘和触屏用菜单里的上移、下移 ----
const dragged = ref<string | null>(null)
const over = ref<string | null>(null)
function onDragStart(e: DragEvent, uid: string) {
  dragged.value = uid
  e.dataTransfer!.effectAllowed = 'move'
  e.dataTransfer!.setData('text/plain', uid)
}
function onDragOver(e: DragEvent, uid: string) {
  if (!dragged.value) return
  e.preventDefault()
  over.value = uid
}
function onDragEnd() {
  dragged.value = null
  over.value = null
}
function onDrop(uid: string) {
  const from = dragged.value
  onDragEnd()
  if (!from || from === uid) return
  const at = (u: string) => ordered.value.findIndex((e) => e.item.uid === u)
  void place(from, uid, at(from) < at(uid) ? 'after' : 'before')
}
</script>

<template>
  <div v-if="status && !ordered.length" class="none">
    <h1>{{ t('queue.empty') }}</h1>
    <p>{{ t('queue.emptyHint') }}</p>
    <button type="button" class="btn btn-main" @click="emit('search')">{{ t('queue.goSearch') }}</button>
  </div>
  <template v-else-if="status">
    <h1 class="visually-hidden">{{ t('nav.now') }}</h1>
    <ol class="sched" role="list">
      <template v-for="l in lines" :key="l.key">
        <li
          v-if="l.kind === 'song'"
          v-progress="l.cur"
          class="slot"
          :class="{
            cur: l.cur, child: l.child, long: !l.cur && high(l.cell.item.duration) > 90,
            drag: dragged === l.cell.item.uid, over: over === l.cell.item.uid && dragged !== over,
          }"
          :data-uid="l.cell.item.uid"
          :style="hgt(l.cell.item.duration)"
          :aria-current="l.cur || undefined"
          :draggable="!l.cur"
          @dragstart="onDragStart($event, l.cell.item.uid)"
          @dragover="!l.cur && onDragOver($event, l.cell.item.uid)"
          @drop.prevent="onDrop(l.cell.item.uid)"
          @dragend="onDragEnd"
        >
          <time>{{ clock(l.cell.at) }}</time>
          <CoverArt :item="l.cell.item" :title="songTitle(l.cell.item)" :lazy="!l.cur" />
          <div class="mid">
            <p class="slot-t">{{ songTitle(l.cell.item) }}</p>
            <p class="slot-s">{{ subtitle(l.cell.item) }}<span v-if="l.cell.item.requester" class="only-s"><span :aria-hidden="l.cell.item.first_asked_at ? true : undefined">{{ askedBy(l.cell.item.requester) }}</span><span v-if="l.cell.item.first_asked_at" class="visually-hidden">{{ t('common.comma') + firstBy(l.cell.item.requester, l.cell.item.first_asked_at) }}</span></span></p>
          </div>
          <WhoAsked :name="l.cell.item.requester" :avatar="l.cell.item.requester_avatar" :first-at="l.cell.item.first_asked_at" />
          <span class="len">{{ l.cell.item.duration ? formatTime(l.cell.item.duration) : '' }}</span>
          <button type="button" class="dots" :title="t('common.more')" :aria-label="moreOf(songTitle(l.cell.item))" aria-haspopup="menu" @click="openEntryMenu($event, l.cell.item.uid)">
            <Icon icon="ellipsis" />
          </button>
        </li>
        <li v-else-if="l.kind === 'group'" class="slot" :data-uid="l.key" :data-head="l.first.item.uid" :style="hgt(0)">
          <time>{{ clock(l.first.at) }}</time>
          <CoverArt :item="l.first.item" :title="songTitle(l.first.item)" lazy />
          <button type="button" class="grp" :aria-expanded="expanded.has(l.group.key)" @click="toggleGroup(l.group.key)">
            <span class="slot-t"><Icon icon="angle-right" />{{ groupName(l.group) }}</span>
            <span class="slot-s">{{ t('common.songs', { n: l.n }) }}</span>
          </button>
          <WhoAsked :name="l.first.item.requester" :avatar="l.first.item.requester_avatar" :first-at="l.first.item.first_asked_at" />
          <span class="len">{{ l.duration ? formatTime(l.duration) : '' }}</span>
          <button type="button" class="dots" :title="t('common.more')" :aria-label="moreOf(groupName(l.group))" aria-haspopup="menu" @click="openGroupMenu($event, l.group, l.first.item.uid)">
            <Icon icon="ellipsis" />
          </button>
        </li>
        <li v-else class="slot rest">
          <button type="button" class="btn" @click="toggleAll(l.of)">{{ t('queue.showAll', { n: l.n }) }}</button>
        </li>
      </template>
      <li class="slot end">
        <time>{{ clock(times.at(-1) ?? null) }}</time>
        <p><span v-if="endParts[0]" class="face" aria-hidden="true">{{ endParts[0] }}</span> {{ endParts[1] }}</p>
        <div class="end-acts">
          <button type="button" class="btn" @click="emit('search')"><Icon icon="plus" />{{ t('common.queue') }}</button>
          <button type="button" class="dots" :title="t('queue.actions')" :aria-label="t('queue.actions')" aria-haspopup="menu" @click="openQueueMenu">
            <Icon icon="ellipsis" />
          </button>
        </div>
      </li>
    </ol>
  </template>
</template>
