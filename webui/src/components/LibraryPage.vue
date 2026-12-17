<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import {
  enqueueLibraryItem, fetchLibraryInfo, queryLibrary, queryLibraryArtists,
  type LibraryArtist, type LibraryItem,
} from '../api'
import { useStatus } from '../composables/useStatus'
import { announce } from '../composables/useAnnounce'
import AddToPlaylist from './AddToPlaylist.vue'
import FavButton from './FavButton.vue'
import { t, typeLabel } from '../i18n'

const { refresh } = useStatus()

/** 打开的是哪一组:某位歌手,或者"未分类"(key 为空)。 */
interface Group { key: string; name: string }

const view = ref<'artists' | 'songs'>('artists')
const group = ref<Group | null>(null)
const keywords = ref('')
const typeFilter = ref<'file' | 'url' | 'radio' | ''>('')
const tagFilter = ref('')
const allTags = ref<string[]>([])
const guildOnly = ref(false)
const artists = ref<LibraryArtist[]>([])
const uncategorised = ref(0)
const items = ref<LibraryItem[]>([])
const total = ref(0)
const totalPages = ref(0)
const page = ref(1)
const loading = ref(true)
const failed = ref(false)
const feedback = ref<Record<string, string>>({})

const top = ref<HTMLElement | null>(null)
const heading = ref<HTMLElement | null>(null)
const artistList = ref<HTMLElement | null>(null)

const searching = computed(() => keywords.value.trim() !== '')
const showArtists = computed(() => view.value === 'artists' && !group.value)
/** 歌手列表里搜索时,歌名对得上的歌列在歌手下面 */
const showSongs = computed(() => !showArtists.value || searching.value)
const empty = computed(() => !loading.value && !failed.value
  && !(showSongs.value && items.value.length)
  && !(showArtists.value && (artists.value.length || (!searching.value && uncategorised.value))))

onMounted(async () => {
  query()
  try {
    const info = await fetchLibraryInfo()
    allTags.value = info.tags ?? []
    guildOnly.value = info.scope === 'guild'
  } catch { /* non-fatal */ }
})

let debounce: ReturnType<typeof setTimeout> | undefined
function onInput() {
  clearTimeout(debounce)
  debounce = setTimeout(() => query(1), 400)
}

let latest = 0
async function query(toPage = 1) {
  clearTimeout(debounce)
  const mine = ++latest // 打字快时先发的可能后回来
  const filter = { type: typeFilter.value || 'file,url,radio', tags: tagFilter.value, keywords: keywords.value.trim() }
  loading.value = true
  failed.value = false
  page.value = toPage
  try {
    const [byArtist, songs] = await Promise.all([
      showArtists.value ? queryLibraryArtists(filter) : null,
      showSongs.value
        ? queryLibrary({ ...filter, page: toPage, artist: group.value?.key, uncategorised: group.value?.key === '' })
        : null,
    ])
    if (mine !== latest) return
    if (byArtist) {
      artists.value = byArtist.artists
      uncategorised.value = byArtist.uncategorised
    }
    items.value = songs?.items ?? []
    total.value = songs?.total ?? 0
    totalPages.value = songs?.total_pages ?? 0
  } catch {
    if (mine !== latest) return
    items.value = []
    total.value = 0
    totalPages.value = 0
    failed.value = true
    announce(t('lib.loadFailed'), { assertive: true })
  } finally {
    if (mine === latest) loading.value = false
  }
}

function setView(to: 'artists' | 'songs') {
  view.value = to
  group.value = null
  query()
}

/** 点的那一行会被换掉:焦点移到新一屏的标题 */
async function open(to: Group) {
  group.value = to
  items.value = []
  total.value = 0
  totalPages.value = 0
  query()
  await nextTick()
  // 网页滚的是窗口,Activity 滚的是外壳里的 <main>:scrollIntoView 两边都对
  top.value?.scrollIntoView({ block: 'start' })
  heading.value?.focus({ preventScroll: true })
}

/** 回到歌手列表里刚才那一行 */
async function back() {
  const key = group.value?.key ?? ''
  group.value = null
  await query()
  await nextTick()
  const rows = artistList.value?.querySelectorAll<HTMLElement>('[data-key]') ?? []
  const row = [...rows].find((el) => el.dataset.key === key)
  row?.scrollIntoView({ block: 'center' })
  row?.focus({ preventScroll: true })
}

const feedbackTimers = new Map<string, ReturnType<typeof setTimeout>>()

// The Queue / Next buttons stay mounted (and focused) while this runs; the result
// shows beside them. A failure stays until the next attempt on that row.
async function add(item: LibraryItem, next: boolean) {
  if (feedback.value[item.id] === '...') return
  clearTimeout(feedbackTimers.get(item.id))
  feedback.value[item.id] = '...'
  try {
    await enqueueLibraryItem(item.id, next ? 'next' : 'append')
    feedback.value[item.id] = 'ok'
    announce(t('lib.queuedItem', {
      verb: t(next ? 'pl.verbNext' : 'pl.verbAppend'),
      title: item.title || item.path,
    }))
    refresh()
    feedbackTimers.set(item.id, setTimeout(() => delete feedback.value[item.id], 2000))
  } catch {
    feedback.value[item.id] = 'err'
    announce(t('lib.queueFailed'), { assertive: true })
  }
}

function goPage(to: number) {
  if (to < 1 || to > totalPages.value) return
  query(to)
}

const VIEWS = ['artists', 'songs'] as const
const TYPES = ['', 'file', 'url', 'radio'] as const
const chosen = { background: 'var(--c-accent)', color: 'var(--c-on-accent)' }
const unchosen = { background: 'transparent', color: 'var(--c-text-muted)' }
</script>

<template>
  <!-- scroll-mt:给顶上固定的导航栏留位置 -->
  <section ref="top" class="mx-auto w-full max-w-3xl scroll-mt-40 px-4 py-8">
    <!-- filters -->
    <div class="flex flex-col gap-3">
      <input
        v-model="keywords"
        type="search"
        :placeholder="t('lib.filter')"
        :aria-label="t('lib.filter')"
        class="w-full rounded-full border px-5 py-2.5 text-sm"
        :style="{ background: 'var(--c-surface)', borderColor: 'var(--c-border)', color: 'var(--c-text)' }"
        @input="onInput"
      />
      <div class="flex flex-wrap items-center gap-2">
        <div role="group" :aria-label="t('lib.view')" class="flex gap-1 rounded-full p-1" :style="{ background: 'var(--c-surface-2)' }">
          <button
            v-for="v in VIEWS"
            :key="v"
            type="button"
            class="cursor-pointer rounded-full border-0 px-3 py-1 text-xs font-medium pointer-coarse:min-h-11"
            :style="view === v ? chosen : unchosen"
            :aria-pressed="view === v"
            @click="setView(v)"
          >{{ t(v === 'artists' ? 'lib.artists' : 'lib.songs') }}</button>
        </div>
        <div role="group" :aria-label="t('lib.typeFilter')" class="flex gap-1 rounded-full p-1" :style="{ background: 'var(--c-surface-2)' }">
          <button
            v-for="k in TYPES"
            :key="k"
            type="button"
            class="cursor-pointer rounded-full border-0 px-3 py-1 text-xs font-medium pointer-coarse:min-h-11"
            :style="typeFilter === k ? chosen : unchosen"
            :aria-pressed="typeFilter === k"
            @click="typeFilter = k; query(1)"
          >{{ k ? typeLabel(k) : t('common.all') }}</button>
        </div>
        <select
          v-if="allTags.length"
          v-model="tagFilter"
          :aria-label="t('lib.tagFilter')"
          class="max-w-full rounded-full border px-3 py-1.5 text-xs pointer-coarse:min-h-11"
          :style="{ background: 'var(--c-surface)', borderColor: 'var(--c-border)', color: 'var(--c-text)' }"
          @change="query(1)"
        >
          <option value="">{{ t('lib.allTags') }}</option>
          <option v-for="tag in allTags" :key="tag" :value="tag">{{ tag }}</option>
        </select>
      </div>
      <p v-if="guildOnly" class="text-xs" :style="{ color: 'var(--c-text-muted)' }">
        <Icon icon="server" class="mr-1" aria-hidden="true" />{{ t('lib.guildOnly') }}
      </p>
    </div>

    <!-- one artist -->
    <div v-if="group" class="mt-5">
      <button
        type="button"
        class="cursor-pointer border-0 bg-transparent py-1 text-xs pointer-coarse:min-h-11"
        :style="{ color: 'var(--c-text-muted)' }"
        @click="back"
      ><Icon icon="angle-left" class="mr-1" aria-hidden="true" />{{ t('lib.allArtists') }}</button>
      <div class="flex items-baseline gap-3">
        <h2 ref="heading" tabindex="-1" class="min-w-0 text-xl font-semibold break-words outline-none">{{ group.name }}</h2>
        <span v-if="total" class="shrink-0 text-sm tabular-nums" :style="{ color: 'var(--c-text-muted)' }">{{ t('common.songs', { n: total }) }}</span>
      </div>
    </div>

    <p v-if="loading && !items.length && !(showArtists && artists.length)" class="mt-8 text-center text-sm" :style="{ color: 'var(--c-text-muted)' }">
      {{ t('common.loading') }}
    </p>
    <div v-else-if="failed" class="mt-8 flex flex-col items-center gap-3 text-sm">
      <p>{{ t('lib.loadFailed') }}</p>
      <button
        type="button"
        class="cursor-pointer rounded-full border-0 px-4 py-2 text-xs font-medium pointer-coarse:min-h-11"
        :style="{ background: 'var(--c-surface-2)', color: 'var(--c-text)' }"
        @click="query(page)"
      >{{ t('common.retry') }}</button>
    </div>
    <p v-else-if="empty" class="mt-8 text-center text-sm" :style="{ color: 'var(--c-text-muted)' }">
      {{ t('lib.empty') }}
    </p>

    <!-- artists -->
    <ul
      v-if="showArtists && !failed && (artists.length || (uncategorised && !searching))"
      ref="artistList" role="list" class="mt-4 grid grid-cols-1 gap-1.5 sm:grid-cols-2"
    >
      <li v-if="uncategorised && !searching" class="sm:col-span-2">
        <button
          type="button" data-key="" class="artist-row"
          :aria-label="`${t('lib.uncategorised')}, ${t('common.songs', { n: uncategorised })}`"
          @click="open({ key: '', name: t('lib.uncategorised') })"
        >
          <span class="min-w-0 flex-1 truncate">{{ t('lib.uncategorised') }}</span>
          <span class="count">{{ uncategorised }}</span>
        </button>
      </li>
      <!-- 首屏以外的行等滚到附近再排版:曲库有几百上千位歌手 -->
      <li v-for="(a, i) in artists" :key="a.key" :class="{ deferred: i >= 40 }">
        <button
          type="button" :data-key="a.key" class="artist-row"
          :title="a.name"
          :aria-label="`${a.name}, ${t('common.songs', { n: a.count })}`"
          @click="open(a)"
        >
          <span class="min-w-0 flex-1 truncate font-medium">{{ a.name }}</span>
          <span class="count">{{ a.count }}</span>
        </button>
      </li>
    </ul>

    <!-- songs -->
    <ul v-if="showSongs && items.length" role="list" class="mt-4 flex flex-col gap-1.5">
      <li
        v-for="item in items"
        :key="item.id"
        class="flex items-center gap-3 rounded-xl px-3 py-2 max-sm:flex-wrap"
        :style="{ background: 'var(--c-surface)', boxShadow: 'var(--shadow-1)' }"
      >
        <div class="h-10 w-10 shrink-0 overflow-hidden rounded-lg" :style="{ background: 'var(--c-surface-2)' }">
          <img v-if="item.thumb && item.thumb.startsWith('data:')" :src="item.thumb" alt="" class="h-full w-full object-cover" />
          <div v-else class="flex h-full w-full items-center justify-center opacity-40">
            <Icon icon="music" />
          </div>
        </div>
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-medium" :title="item.title">{{ item.title || item.path }}</p>
          <p class="flex items-center gap-1.5 text-xs" :style="{ color: 'var(--c-text-muted)' }">
            <span v-if="item.artist" class="truncate" :title="item.artist">{{ item.artist }}</span>
            <span v-for="tag in item.tags.slice(0, 3)" :key="tag" class="shrink-0 rounded-full px-1.5 py-0.5 text-[10px]" :style="{ background: 'var(--c-accent-soft)', color: 'var(--c-accent)' }">{{ tag }}</span>
          </p>
        </div>
        <!-- 手机上按钮另起一行,不然歌名只剩几个字 -->
        <div class="row-actions flex shrink-0 items-center gap-1 max-sm:w-full max-sm:justify-end">
          <!-- result is announced; the icon is the visual echo -->
          <span v-if="feedback[item.id]" class="px-1 text-xs" aria-hidden="true"
                :style="{ color: feedback[item.id] === 'err' ? 'var(--c-danger)' : 'var(--c-accent)' }">
            <Icon v-if="feedback[item.id] === 'ok'" icon="check" />
            <Icon v-else-if="feedback[item.id] === 'err'" icon="xmark" />
            <template v-else>...</template>
          </span>
          <FavButton :item-id="item.id" :item-title="item.title || item.path" :source="{ source: 'library', item_id: item.id }" />
          <AddToPlaylist :source="{ source: 'library', item_id: item.id }" :item-title="item.title || item.path" />
          <!-- names start with the visible word and add the title (label in name) -->
          <button
            type="button"
            class="cursor-pointer rounded-md border-0 px-2 py-1 text-xs aria-disabled:opacity-60 pointer-coarse:px-3"
            :style="{ background: 'var(--c-surface-2)', color: 'var(--c-text)' }"
            :title="t('common.playNext')"
            :aria-label="t('common.itemAction', { action: t('lib.next'), title: item.title || item.path })"
            :aria-disabled="feedback[item.id] === '...' || undefined"
            @click="add(item, true)"
          ><Icon icon="arrow-turn-up" class="mr-1" aria-hidden="true" />{{ t('lib.next') }}</button>
          <button
            type="button"
            class="cursor-pointer rounded-md border-0 px-2.5 py-1 text-xs font-semibold aria-disabled:opacity-60 pointer-coarse:px-3"
            :style="{ background: 'var(--c-accent)', color: 'var(--c-on-accent)' }"
            :title="t('common.addToQueue')"
            :aria-label="t('common.itemAction', { action: t('common.queue'), title: item.title || item.path })"
            :aria-disabled="feedback[item.id] === '...' || undefined"
            @click="add(item, false)"
          ><Icon icon="plus" class="mr-1" aria-hidden="true" />{{ t('common.queue') }}</button>
        </div>
      </li>
    </ul>

    <!-- pagination -->
    <div v-if="showSongs && totalPages > 1" class="mt-4 flex items-center justify-center gap-2 text-xs">
      <!-- aria-disabled, not disabled: reaching the last page must not drop focus from the button -->
      <button
        class="cursor-pointer rounded-full border-0 px-3 py-1.5 aria-disabled:cursor-default aria-disabled:opacity-50 pointer-coarse:px-4 pointer-coarse:min-h-11"
        :style="{ background: 'var(--c-surface-2)', color: 'var(--c-text)' }"
        :aria-disabled="page <= 1 || undefined"
        @click="goPage(page - 1)"
      ><Icon icon="angle-left" class="mr-1" />{{ t('lib.prev') }}</button>
      <span class="tabular-nums" :style="{ color: 'var(--c-text-muted)' }">{{ page }} / {{ totalPages }}</span>
      <button
        class="cursor-pointer rounded-full border-0 px-3 py-1.5 aria-disabled:cursor-default aria-disabled:opacity-50 pointer-coarse:px-4 pointer-coarse:min-h-11"
        :style="{ background: 'var(--c-surface-2)', color: 'var(--c-text)' }"
        :aria-disabled="page >= totalPages || undefined"
        @click="goPage(page + 1)"
      >{{ t('lib.nextPage') }}<Icon icon="angle-right" class="ml-1" /></button>
    </div>
  </section>
</template>

<style scoped>
.artist-row {
  display: flex;
  width: 100%;
  min-height: 2.75rem;
  align-items: center;
  gap: 0.75rem;
  border: 0;
  border-radius: 0.75rem;
  padding: 0.5rem 0.875rem;
  background: var(--c-surface);
  color: var(--c-text);
  box-shadow: var(--shadow-1);
  font-size: 0.875rem;
  text-align: start;
  cursor: pointer;
  /* content-visibility 会裁掉画在行外面的焦点框 */
  outline-offset: -2px;
}

.artist-row:hover {
  background: var(--c-surface-2);
}

.count {
  flex-shrink: 0;
  color: var(--c-text-muted);
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
}

/* 一行里的四个按钮(两个在子组件里)在触屏上一样大 */
@media (pointer: coarse) {
  .row-actions > :deep(button),
  .row-actions > :deep(div > button) {
    min-width: 2.75rem;
    min-height: 2.75rem;
    justify-content: center;
  }
}

.deferred {
  content-visibility: auto;
  contain-intrinsic-size: auto none auto 2.75rem;
}
</style>
