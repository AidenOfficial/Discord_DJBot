<script setup lang="ts">
// 曲库:左边歌手,右边这位歌手的歌。手机上一次只显示一边。
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  enqueueLibraryAll, enqueueLibraryItem, fetchLibraryInfo, queryLibrary, queryLibraryArtists, thumbnailUrl,
  type LibraryArtist, type LibraryItem, type SongName,
} from '../api'
import { announce } from '../composables/useAnnounce'
import { openMenu, type MenuItem } from '../composables/useMenu'
import { useSongMenu } from '../composables/useSongMenu'
import { useSongName } from '../composables/useSongName'
import { useStatus } from '../composables/useStatus'
import { toast } from '../composables/useToast'
import { t, typeLabel } from '../i18n'
import { swap } from '../motion/turn'
import CoverArt from './CoverArt.vue'
import SongRow from './SongRow.vue'
import WhoAsked from './WhoAsked.vue'

const { refresh } = useStatus()
const { songItems } = useSongMenu()
const { nameItem } = useSongName()

/** 右边列的是哪一组:一位歌手(key)、未分类(uncategorised)、全部歌曲(两个都没有) */
interface Group { key?: string; uncategorised?: boolean; name: string }
const ALL = (): Group => ({ name: t('lib.allSongs') })
const sameGroup = (a: Group | null, b: Group) =>
  !!a && a.key === b.key && !!a.uncategorised === !!b.uncategorised

const group = ref<Group | null>(null)
/** 手机上正在看歌(不是歌手列表) */
const picked = ref(false)
const keywords = ref('')
const typeFilter = ref('')
const tagFilter = ref('')
const tags = ref<string[]>([])
const guildOnly = ref(false)

const artists = ref<LibraryArtist[]>([])
const uncategorised = ref(0)
const items = ref<LibraryItem[]>([])
const total = ref(0)
const page = ref(0)
const pages = ref(0)
const loading = ref(true)
const loadingSongs = ref(true)
const failed = ref(false)

const names = ref<HTMLElement | null>(null)
const songs = ref<HTMLElement | null>(null)
const heading = ref<HTMLElement | null>(null)

const filter = () => ({ type: typeFilter.value || 'file,url,radio', tags: tagFilter.value })
const words = computed(() => keywords.value.trim())
const songQuery = () => ({
  ...filter(),
  // 搜的词在"全部歌曲"里找歌名;点开一位歌手就是他的全部歌
  keywords: group.value?.key || group.value?.uncategorised ? '' : words.value,
  artist: group.value?.key,
  uncategorised: group.value?.uncategorised,
})

onMounted(async () => {
  void reload()
  try {
    const info = await fetchLibraryInfo()
    tags.value = info.tags ?? []
    guildOnly.value = info.scope === 'guild'
  } catch { /* 没有标签筛选而已 */ }
})

let debounce: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(debounce))
function onInput() {
  clearTimeout(debounce)
  debounce = setTimeout(() => {
    if (words.value) group.value = ALL()
    else group.value = null
    void reload()
  }, 350)
}

let namesSeq = 0
/** 歌手和右边的歌都重新取(打开页面、改了搜索词或筛选) */
async function reload() {
  clearTimeout(debounce)
  const mine = ++namesSeq // 打字快时先发的可能后回来
  loading.value = true
  failed.value = false
  try {
    const rv = await queryLibraryArtists({ ...filter(), keywords: words.value })
    if (mine !== namesSeq) return
    artists.value = rv.artists
    uncategorised.value = rv.uncategorised
    // 没选过:宽屏直接看第一位歌手的歌
    const first = rv.artists[0]
    group.value ??= first ? { key: first.key, name: first.name } : ALL()
    await loadSongs(1)
  } catch {
    if (mine !== namesSeq) return
    failed.value = true
    announce(t('lib.loadFailed'), { assertive: true })
  } finally {
    if (mine === namesSeq) loading.value = false
  }
}

let songsSeq = 0
/** 每首歌是第几页取来的:改了名只重取那一页 */
const pageOfSong = new Map<string, number>()
async function loadSongs(to: number) {
  const mine = ++songsSeq
  loadingSongs.value = true
  try {
    const rv = await queryLibrary({ ...songQuery(), page: to })
    if (mine !== songsSeq) return
    if (to === 1) pageOfSong.clear()
    for (const it of rv.items) pageOfSong.set(it.id, to)
    items.value = to === 1 ? rv.items : [...items.value, ...rv.items]
    total.value = rv.total
    page.value = to
    pages.value = rv.total_pages
  } finally {
    if (mine === songsSeq) loadingSongs.value = false
  }
}

async function open(to: Group) {
  const same = sameGroup(group.value, to)
  if (same && picked.value) return
  await swap(names.value?.parentElement, () => {
    picked.value = true
    if (same) return
    group.value = to
    items.value = []
    total.value = 0
    pages.value = 0
    loadSongs(1).catch(() => toast(t('lib.loadFailed'), { error: true }))
  })
  songs.value?.scrollTo({ top: 0 })
  // 手机上点的那一行不见了:焦点和屏幕都到歌的开头
  if (!names.value?.checkVisibility()) {
    heading.value?.scrollIntoView({ block: 'center' })
    heading.value?.focus({ preventScroll: true })
  }
}

/** 手机:回到歌手列表里刚才那一行 */
async function back() {
  await swap(names.value?.parentElement, () => { picked.value = false }, true)
  const row = names.value?.querySelector<HTMLElement>('[aria-current]')
  row?.scrollIntoView({ block: 'center' })
  row?.focus({ preventScroll: true })
}

async function loadMore() {
  const from = items.value.length
  try {
    await loadSongs(page.value + 1)
  } catch {
    return toast(t('lib.loadFailed'), { error: true })
  }
  // 放完最后一页,按钮就没了:焦点接到新出来的第一首
  await nextTick()
  if (document.activeElement === document.body) songs.value?.querySelectorAll<HTMLElement>('.row-add')[from]?.focus()
}

const add = (it: LibraryItem, mode: 'append' | 'next') =>
  enqueueLibraryItem(it.id, mode).then(() => { void refresh() })

const queueing = ref(false)
async function addAll() {
  const g = group.value
  if (!g || queueing.value) return
  queueing.value = true
  try {
    const { queued } = await enqueueLibraryAll({ ...songQuery(), name: g.name })
    toast(t('pl.playResult', { verb: t('pl.verbAppend'), n: queued }))
    void refresh()
  } catch (e) {
    toast(t(e instanceof Error && e.message.endsWith('409') ? 'queue.full' : 'lib.queueFailed'), { error: true })
  } finally {
    queueing.value = false
  }
}

const titleOf = (it: LibraryItem) => it.track || it.title || it.path
// bot 自动打的标签(database.manage_special_tags):行里不显示,筛选菜单里用译名
const RECENT_TAG = 'recent added'
const tagName = (tag: string) => (tag === RECENT_TAG ? t('lib.tagRecentAdded') : tag)
const subtitle = (it: LibraryItem) =>
  [it.artist || typeLabel(it.type), ...it.tags.filter((tag) => tag !== RECENT_TAG).slice(0, 3)]
    .filter(Boolean).join(t('common.comma'))

function onMenu(e: MouseEvent, it: LibraryItem) {
  openMenu(e, [
    {
      label: t('common.playNext'),
      icon: 'arrow-turn-up',
      run: () => {
        void add(it, 'next').then(
          () => toast(t('lib.queuedItem', { verb: t('pl.verbNext'), title: titleOf(it) })),
          () => toast(t('lib.queueFailed'), { error: true }),
        )
      },
    },
    ...songItems(it.id, { source: 'library', item_id: it.id }),
    nameItem(it.id, (n) => renamed(it, n)),
  ])
}

/** 改完这一行原地换字,不重新读整个列表,滚动位置不动。
 *  曲库行的歌手是这个服务器的歌手架(media/song_name.artists_of),"不是这首""让 bot 重新认"之后
 *  由服务器重新判断,只有自己写的才等于 shown.artist:所以再取一次这首歌所在的那一页,照抄这一行 */
async function renamed(it: LibraryItem, n: SongName) {
  it.track = n.shown.title === it.title ? '' : n.shown.title
  it.merged = n.merged.length
  // 歌名改了,这首可能换了歌手:左边的歌手架也要跟着变
  void refreshArtists()
  if (n.fix?.kind === 'manual') {
    it.artist = n.shown.artist
    return
  }
  const at = pageOfSong.get(it.id)
  if (!at) return
  const mine = songsSeq
  try {
    const rv = await queryLibrary({ ...songQuery(), page: at })
    const fresh = rv.items.find((x) => x.id === it.id)
    if (fresh && mine === songsSeq) Object.assign(it, { track: fresh.track, artist: fresh.artist, merged: fresh.merged, thumb: fresh.thumb })
  } catch { /* 下次打开曲库就是新的 */ }
}

/** 只重取歌手列表(行按 key 复用,滚动不动),右边的歌不重取。
 *  正在看的那一组还在就留着;没歌了(最后一首改去了别的歌手)就和清空搜索一样:第一位歌手或全部歌曲 */
async function refreshArtists() {
  const mine = namesSeq
  let rv: Awaited<ReturnType<typeof queryLibraryArtists>>
  try {
    rv = await queryLibraryArtists({ ...filter(), keywords: words.value })
  } catch {
    return // 下次打开曲库就是新的
  }
  if (mine !== namesSeq) return // 这期间换了搜索词或筛选,那边的结果更新
  artists.value = rv.artists
  uncategorised.value = rv.uncategorised
  const g = group.value
  if (!g || (!g.key && !g.uncategorised)) return
  const still = g.key ? rv.artists.find((a) => a.key === g.key) : rv.uncategorised ? g : undefined
  if (still) {
    if (still.name !== g.name) group.value = { ...g, name: still.name }
    return
  }
  const first = rv.artists[0]
  group.value = first ? { key: first.key, name: first.name } : ALL()
  items.value = []
  total.value = 0
  pages.value = 0
  songs.value?.scrollTo({ top: 0 })
  loadSongs(1).catch(() => toast(t('lib.loadFailed'), { error: true }))
}

// ---- 筛选:类型、标签 ----
function setFilter(type: string, tag: string) {
  typeFilter.value = type
  tagFilter.value = tag
  void reload()
}
const typeName = (k: string) => (k ? typeLabel(k) : t('lib.allTypes'))
function openFilter(e: MouseEvent) {
  const tagItems = (): MenuItem[] => ['', ...tags.value].map((tag) => ({
    label: tag ? tagName(tag) : t('lib.allTags'), checked: tagFilter.value === tag, run: () => setFilter(typeFilter.value, tag),
  }))
  openMenu(e, [
    ...['', 'file', 'url', 'radio'].map((k): MenuItem => ({
      label: typeName(k), checked: typeFilter.value === k, run: () => setFilter(k, tagFilter.value),
    })),
    ...(tags.value.length ? [{ label: t('lib.tagFilter'), icon: 'tag', note: tagFilter.value && tagName(tagFilter.value), run: tagItems }] : []),
  ])
}
const filtered = computed(() => [typeFilter.value && typeLabel(typeFilter.value), tagFilter.value && tagName(tagFilter.value)]
  .filter(Boolean).join(t('common.comma')))
</script>

<template>
  <section class="page p-a" :class="{ picked, searching: words }">
    <div ref="names" class="names">
      <h1 class="visually-hidden">{{ t('nav.library') }}</h1>
      <div class="field">
        <Icon icon="magnifying-glass" />
        <input
          v-model="keywords"
          type="search"
          :placeholder="t('lib.filter')"
          :aria-label="t('lib.filter')"
          autocomplete="off"
          autocorrect="off"
          autocapitalize="none"
          spellcheck="false"
          enterkeyhint="search"
          @input="onInput"
          @keydown.enter="($event.target as HTMLElement).blur()"
        />
        <button
          type="button"
          class="row-ic"
          :aria-pressed="!!filtered"
          :title="t('lib.typeFilter')"
          :aria-label="filtered ? `${t('lib.typeFilter')}: ${filtered}` : t('lib.typeFilter')"
          aria-haspopup="menu"
          @click="openFilter"
        ><Icon icon="sliders" /></button>
      </div>
      <p v-if="guildOnly" class="hint under">{{ t('lib.guildOnly') }}</p>
      <p v-if="filtered" class="hint under">{{ filtered }}</p>
      <p v-if="failed" class="under">
        <span class="oops">{{ t('lib.loadFailed') }}</span><br>
        <button type="button" class="btn" @click="reload">{{ t('common.retry') }}</button>
      </p>
      <ul v-else role="list">
        <li class="all">
          <button type="button" :aria-current="sameGroup(group, ALL()) || undefined" @click="open(ALL())">
            <span class="cv"><Icon icon="music" /></span><span>{{ t('lib.allSongs') }}</span>
          </button>
        </li>
        <!-- 几百上千位歌手:离屏幕远的行等滚到附近再排版 -->
        <li v-for="(a, i) in artists" :key="a.key" :class="{ far: i >= 40 }">
          <button
            type="button"
            :title="a.name"
            :aria-label="`${a.name}, ${t('common.songs', { n: a.count })}`"
            :aria-current="sameGroup(group, a) || undefined"
            @click="open({ key: a.key, name: a.name })"
          >
            <CoverArt :title="a.name" :src="a.cover ? thumbnailUrl(a.cover, { small: true }) : ''" lazy />
            <span>{{ a.name }}</span><i>{{ a.count }}</i>
          </button>
        </li>
        <li v-if="uncategorised && !words" class="un">
          <button
            type="button"
            :aria-label="`${t('lib.uncategorised')}, ${t('common.songs', { n: uncategorised })}`"
            :aria-current="group?.uncategorised || undefined"
            @click="open({ uncategorised: true, name: t('lib.uncategorised') })"
          >
            <span class="cv"><Icon icon="circle-question" /></span><span>{{ t('lib.uncategorised') }}</span><i>{{ uncategorised }}</i>
          </button>
        </li>
      </ul>
    </div>

    <div v-if="group && !failed" ref="songs" class="songs">
      <header>
        <button type="button" class="back" @click="back"><Icon icon="angle-left" />{{ t('lib.artists') }}</button>
        <h2 ref="heading" tabindex="-1">{{ group.name }}</h2>
        <button v-if="(group.key || group.uncategorised) && items.length" type="button" class="btn btn-main" :aria-disabled="queueing || undefined" @click="addAll">
          <Icon icon="plus" />{{ t('pl.queueAll') }}
        </button>
      </header>
      <ul v-if="items.length" role="list">
        <SongRow
          v-for="it in items"
          :key="it.id"
          :title="titleOf(it)"
          :sub="subtitle(it)"
          :duration="it.duration"
          :cover="it.thumb"
          :add="() => add(it, 'append')"
          @menu="onMenu($event, it)"
        >
          <template v-if="it.requester" #default>
            <WhoAsked :name="it.requester" :avatar="it.requester_avatar" :first-at="it.asked_at" />
          </template>
        </SongRow>
      </ul>
      <p v-else class="hint">{{ t(loading || loadingSongs ? 'common.loading' : 'lib.empty') }}</p>
      <button v-if="items.length && page < pages" type="button" class="btn more" :disabled="loadingSongs" @click="loadMore">
        {{ t('lib.more', { n: total - items.length }) }}
      </button>
    </div>
  </section>
</template>

<style scoped>
.names .row-ic { margin-inline-end: -12px; }
.under { margin: 0 12px 10px; }
.under .btn { margin-top: 10px; }
.more { margin-top: 14px; }
.far { content-visibility: auto; contain-intrinsic-size: auto none auto 52px; }
/* 手机上搜索:歌手下面接着列对得上的歌 */
@media (max-width: 719px) {
  .searching:not(.picked) .songs { display: block; }
  .searching:not(.picked) :is(.back, .all) { display: none; }
}
</style>
