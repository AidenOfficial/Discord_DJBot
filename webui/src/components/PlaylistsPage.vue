<script setup lang="ts">
// 歌单:左边自己的和大家公开的,右边是歌单里的歌。手机上一次只显示一边。
import { computed, nextTick, ref, watch } from 'vue'
import {
  addToPlaylist, copyPlaylist, createPlaylist, deletePlaylist, fetchPlaylist, fetchPublicPlaylists,
  movePlaylistItem, playPlaylist, removeFromPlaylist, renamePlaylist, setPlaylistPublic, startImport,
  fetchImportJob, thumbnailUrl, type ImportJob, type PlaylistDetail, type PlaylistEntry, type PlaylistSource,
  type PlaylistSummary,
} from '../api'
import { announce } from '../composables/useAnnounce'
import { useConfirm } from '../composables/useConfirm'
import { useFavorites } from '../composables/useFavorites'
import { useMe } from '../composables/useMe'
import { openMenu, type MenuItem } from '../composables/useMenu'
import { usePolling } from '../composables/usePolling'
import { useSongMenu } from '../composables/useSongMenu'
import { formatTime, useStatus } from '../composables/useStatus'
import { toast } from '../composables/useToast'
import { t, tParts, typeLabel } from '../i18n'
import type { Key } from '../i18n/en'
import { swap } from '../motion/turn'
import SongRow from './SongRow.vue'

const { me, playlists, reloadPlaylists } = useMe()
const { reloadFavorites } = useFavorites()
const { run } = useStatus()
const { confirm } = useConfirm()
const { songItems, addItem } = useSongMenu()

const selectedId = ref<number | null>(null)
const detail = ref<PlaylistDetail | null>(null)
/** 手机上正在看歌单里的歌(不是歌单列表) */
const picked = ref(false)
// 下面默认选中第一个歌单的 watch 马上就会用到这两个,要排在它前面
const renaming = ref(false)
const showAll = ref(false)
const newName = ref('')
const newNameInput = ref<HTMLInputElement>()
const names = ref<HTMLElement>()
const songs = ref<HTMLElement>()
const heading = ref<HTMLElement>()
const itemList = ref<HTMLUListElement>()

const oops = (key: Key) => toast(t(key), { error: true })
const status = (e: unknown) => (e instanceof Error ? e.message.slice(-3) : '')

const signedIn = computed(() => !!me.value?.can_have_playlists)
watch(signedIn, (ok) => { if (ok) reloadPlaylists() }, { immediate: true })

// "我喜欢的音乐"排最前;还没收藏过任何歌时也占个位,告诉用户怎么用
const mine = computed(() => [...playlists.value].sort((a, b) => Number(!!b.favorites) - Number(!!a.favorites)))
const hasFavorites = computed(() => playlists.value.some((p) => p.favorites))
const favHint = ref(false)
const nameOf = (pl: { name: string; favorites?: boolean }) => (pl.favorites ? t('fav.name') : pl.name)

// 别人公开的歌单(访客也能看、能播放)
const shared = ref<PlaylistSummary[]>([])
async function loadShared(background = false) {
  try {
    shared.value = await fetchPublicPlaylists({ background })
  } catch { /* 状态轮询那边会提示连接错误 */ }
}
void loadShared()
usePolling(() => loadShared(true), 60000).start()

// 默认选中:自己的第一个,没有就选大家的第一个
watch([mine, shared], ([own, others]) => {
  if (selectedId.value === null && !favHint.value) {
    const first = own[0] ?? others[0]
    if (first) void select(first.id)
    return
  }
  // 自己的歌单在别处被删了
  if (detail.value?.mine && !own.some((p) => p.id === selectedId.value)) clearSelection()
}, { immediate: true })

function clearSelection() {
  selectedId.value = null
  detail.value = null
  picked.value = false
}

async function select(id: number) {
  if (id !== selectedId.value) showAll.value = false
  selectedId.value = id
  favHint.value = false
  renaming.value = false
  try {
    const pl = await fetchPlaylist(id)
    if (selectedId.value === id) detail.value = pl // 途中又点了别的歌单
  } catch {
    if (selectedId.value !== id) return
    // 别人刚把它改回私人 / 删掉了
    const wasShared = shared.value.some((p) => p.id === id)
    clearSelection()
    if (wasShared) {
      toast(t('pl.noLongerShared'))
      void loadShared()
    }
  }
}

/** 点了左边的一行 */
async function open(id: number | null) {
  let loaded: Promise<void> | undefined
  await swap(names.value?.parentElement, () => {
    picked.value = true
    if (id === null) {
      favHint.value = true
      selectedId.value = null
      detail.value = null
    } else if (id !== selectedId.value) {
      detail.value = null
      loaded = select(id)
    }
  })
  await loaded
  await nextTick()
  songs.value?.scrollTo({ top: 0 })
  // 手机上点的那一行不见了:焦点和屏幕都到歌单的开头
  if (picked.value && !names.value?.checkVisibility()) {
    heading.value?.scrollIntoView({ block: 'center' })
    heading.value?.focus({ preventScroll: true })
  }
}

async function back() {
  await swap(names.value?.parentElement, () => { picked.value = false }, true)
  const row = names.value?.querySelector<HTMLElement>('[aria-current]')
  row?.scrollIntoView({ block: 'center' })
  row?.focus({ preventScroll: true })
}

async function create() {
  const name = newName.value.trim()
  if (!name) return
  try {
    const pl = await createPlaylist(name)
    newName.value = ''
    await reloadPlaylists()
    await open(pl.id)
  } catch {
    oops('pl.createFailed')
  }
}

// ---- 歌单自己的操作 ----
const renameDraft = ref('')
const renameInput = ref<HTMLInputElement>()
const moreBtn = ref<HTMLButtonElement>()

async function startRename() {
  if (!detail.value) return
  renameDraft.value = detail.value.name
  renaming.value = true
  await nextTick()
  renameInput.value?.focus()
  renameInput.value?.select()
}
async function endRename() {
  renaming.value = false
  await nextTick()
  moreBtn.value?.focus()
}
function cancelRename(e: KeyboardEvent) {
  // Esc 先取消输入法的选词;Safari 报的是 keyCode 229、isComposing 为 false
  if (e.isComposing || e.keyCode === 229) return
  e.preventDefault()
  void endRename()
}
async function rename() {
  const name = renameDraft.value.trim()
  if (!detail.value || !name) return
  try {
    detail.value = await renamePlaylist(detail.value.id, name)
    void endRename()
    void reloadPlaylists()
  } catch {
    oops('pl.renameFailed')
  }
}

async function togglePublic() {
  if (!detail.value?.mine) return
  const next = !detail.value.public
  try {
    detail.value = await setPlaylistPublic(detail.value.id, next)
    toast(t(next ? 'pl.nowPublic' : 'pl.nowPrivate'))
    void reloadPlaylists()
  } catch {
    oops('common.saveFailed')
  }
}

async function copyToMine() {
  if (!detail.value || detail.value.mine) return
  try {
    const pl = await copyPlaylist(detail.value.id)
    await reloadPlaylists()
    await select(pl.id)
    toast(t('pl.copied', { name: pl.name }))
  } catch (e) {
    oops(status(e) === '409' ? 'import.too_many_playlists' : 'pl.copyFailed')
  }
}

async function remove() {
  if (!detail.value) return
  const { id, favorites } = detail.value
  const name = nameOf(detail.value)
  const ok = await confirm({ message: t('pl.confirmDelete', { name }), confirmLabel: t('common.delete'), destructive: true })
  if (!ok) return
  try {
    await deletePlaylist(id)
  } catch {
    return oops('common.saveFailed')
  }
  clearSelection()
  if (favorites) void reloadFavorites()
  toast(t('pl.deleted', { name }))
  // 等列表里那一行真的没了,再把焦点放到剩下的第一个歌单(不放进输入框:手机上会弹出键盘)
  await reloadPlaylists()
  await nextTick()
  const next = names.value?.querySelector<HTMLButtonElement>('li button')
  if (next) next.focus()
  else newNameInput.value?.focus()
}

async function saveQueue() {
  if (!detail.value) return
  try {
    const rv = await addToPlaylist(detail.value.id, { source: 'all_queue' })
    detail.value = rv.playlist
    toast(rv.added ? t('pl.savedQueue', { n: rv.added }) : t('pl.queueEmpty'))
    void reloadPlaylists()
    if (rv.playlist.favorites) void reloadFavorites()
  } catch {
    oops('pl.saveQueueFailed')
  }
}

function openPlaylistMenu(e: MouseEvent) {
  const pl = detail.value
  if (!pl) return
  openMenu(e, pl.mine ? [
    { label: t('pl.saveQueueHere'), icon: 'list-ul', run: () => { void saveQueue() } },
    { label: t(pl.public ? 'pl.makePrivate' : 'pl.makePublic'), icon: pl.public ? 'lock' : 'globe', run: () => { void togglePublic() } },
    // 改了名就不再是收藏歌单了,所以收藏歌单不给改名
    ...(pl.favorites ? [] : [{ label: t('pl.rename'), icon: 'pen', run: () => { void startRename() } }]),
    { label: t('pl.delete'), icon: 'trash-can', danger: true, run: () => { void remove() } },
  ] : [
    { label: t('pl.copy'), icon: 'copy', run: () => { void copyToMine() } },
  ])
}

// ---- 播放 ----
const VERB: Record<'append' | 'next' | 'replace', Key> = { append: 'pl.verbAppend', next: 'pl.verbNext', replace: 'pl.verbReplace' }
type PlayOptions = { shuffle?: boolean; item?: number }
const send = (mode: 'append' | 'next' | 'replace', opts: PlayOptions = {}) => {
  const { id } = detail.value!
  return run((tag) => playPlaylist(id, { mode, ...opts }, tag))
}

const busy = ref(false)
async function play(mode: 'append' | 'next' | 'replace', opts: PlayOptions = {}) {
  if (!detail.value || busy.value) return
  busy.value = true
  try {
    const rv = await send(mode, opts)
    toast(t('pl.playResult', { verb: t(VERB[mode]), n: rv.queued }) +
      (rv.skipped ? t('pl.unavailable', { n: rv.skipped }) : ''))
  } catch (e) {
    oops(status(e) === '409' ? 'queue.full' : 'pl.queueFailed')
  } finally {
    busy.value = false
  }
}
/** 一首歌的"点歌":放不了的(skipped)也算没加成 */
const addOne = async (e: PlaylistEntry) => {
  if (!(await send('append', { item: e.id })).queued) throw new Error('unavailable')
}

// ---- 里面的歌 ----
const PAGE = 100
const visible = computed(() => {
  const items = detail.value?.items ?? []
  return showAll.value ? items : items.slice(0, PAGE)
})
const totalDuration = computed(() => (detail.value?.items ?? []).reduce((sum, e) => sum + (e.duration || 0), 0))
const titleOf = (e: PlaylistEntry) => e.title || e.ref || t('common.untitled')

async function revealAll() {
  showAll.value = true
  await nextTick()
  // "显示全部"按钮没了:焦点接到新出来的第一首
  itemList.value?.children[PAGE]?.querySelector<HTMLButtonElement>('button')?.focus()
}

async function dropItem(e: PlaylistEntry, index: number) {
  if (!detail.value) return
  try {
    detail.value = await removeFromPlaylist(detail.value.id, e.id)
  } catch {
    return oops('common.saveFailed')
  }
  toast(t('pl.removed', { title: titleOf(e) }))
  void reloadPlaylists()
  if (detail.value.favorites) void reloadFavorites()
  await nextTick()
  // 那一行连同按钮一起没了:焦点留在同一个位置
  if (document.activeElement !== document.body) return
  const rows = itemList.value?.querySelectorAll<HTMLButtonElement>('[aria-haspopup]')
  if (rows?.length) rows[Math.min(index, rows.length - 1)]!.focus()
  else heading.value?.focus()
}

const moving = ref(false)
/** 拖拽和"上移 / 下移"共用 */
async function moveEntry(from: number, to: number) {
  const pl = detail.value
  if (!pl?.mine || moving.value || to < 0 || to >= pl.items.length || from === to) return
  const title = titleOf(pl.items[from]!)
  // 移出了只显示前 100 首的范围:全部显示,免得这一行(和焦点)消失
  if (to >= PAGE) showAll.value = true
  // 先在页面上换好位置,再等服务器
  pl.items.splice(to, 0, pl.items.splice(from, 1)[0]!)
  moving.value = true
  try {
    detail.value = await movePlaylistItem(pl.id, from, to)
    announce(t('queue.moved', { title, n: to + 1 }))
  } catch {
    oops('common.saveFailed')
    await select(pl.id)
  } finally {
    moving.value = false
  }
}

const dragFrom = ref<number | null>(null)
const dragOver = ref<number | null>(null)
function onDrop(i: number) {
  const from = dragFrom.value
  dragFrom.value = dragOver.value = null
  if (from !== null) void moveEntry(from, i)
}

function onMenu(ev: MouseEvent, e: PlaylistEntry, i: number) {
  const pl = detail.value!
  const source: PlaylistSource = { source: 'playlist_entry', playlist_id: pl.id, entry: e.id }
  openMenu(ev, [
    { label: t('common.playNext'), icon: 'arrow-turn-up', run: () => { void play('next', { item: e.id }) } },
    // 收藏歌单里的歌本来就是喜欢的,从这里移除就是取消
    ...(pl.favorites ? addItem(source) : songItems(e.item_id, source)),
    ...(pl.mine ? [
      ...(i > 0 ? [{ label: t('queue.moveUp'), icon: 'angle-up', run: () => { void moveEntry(i, i - 1) } }] : []),
      ...(i < pl.items.length - 1 ? [{ label: t('queue.moveDown'), icon: 'angle-down', run: () => { void moveEntry(i, i + 1) } }] : []),
      { label: t('pl.removeItem'), icon: 'xmark', danger: true, run: () => { void dropItem(e, i) } },
    ] : []) as MenuItem[],
  ])
}

// ---- 导入 YouTube / 网易云 / QQ 音乐 / Spotify 歌单 ----
const importOpen = ref(false)
const importUrl = ref('')
const importInto = ref<'new' | 'current'>('new')
const importJob = ref<ImportJob | null>(null)
const importError = ref('')
const importBusy = ref(false)
const IMPORT_ERRORS = ['unsupported_source', 'spotify_not_configured', 'list_failed', 'no_entries', 'too_many_playlists']

function failImport(code: string) {
  importError.value = IMPORT_ERRORS.includes(code) ? t(`import.${code}` as Key) : t('pl.importFailed')
  announce(importError.value, { assertive: true })
}

async function runImport() {
  if (importBusy.value) return
  importBusy.value = true
  importError.value = ''
  importJob.value = null
  try {
    const id = await startImport(importUrl.value.trim(),
      importInto.value === 'current' && detail.value ? detail.value.id : undefined)
    let job: ImportJob
    for (;;) {
      job = importJob.value = await fetchImportJob(id)
      if (job.status === 'done' || job.status === 'error') break
      await new Promise((r) => setTimeout(r, 1500))
    }
    if (job.status === 'error') return failImport(job.error ?? '')
    importUrl.value = ''
    await reloadPlaylists()
    if (job.playlist_id) await select(job.playlist_id)
    toast(t('pl.imported', { n: job.added ?? 0 }) +
      (job.unmatched?.length ? t('pl.importedUnmatched', { n: job.unmatched.length }) : '') +
      (job.note === 'spotify_truncated' ? t('pl.importedTruncated') : ''))
  } catch (e) {
    failImport(e instanceof Error ? e.message : '')
  } finally {
    importBusy.value = false
  }
}

const importProgress = computed(() => {
  const j = importJob.value
  if (j?.status === 'listing') return t('pl.reading')
  if (j?.status !== 'matching') return ''
  return j.source === 'youtube' ? t('pl.addingVideos', { n: j.total }) : t('pl.matching', { done: j.processed, total: j.total })
})
</script>

<template>
  <section class="page p-a" :class="{ picked }">
    <div ref="names" class="names">
      <h1 class="visually-hidden">{{ t('nav.lists') }}</h1>
      <template v-if="signedIn">
        <form class="field" @submit.prevent="create">
          <input ref="newNameInput" v-model="newName" maxlength="60" autocomplete="off" :placeholder="t('pl.newPlaceholder')" :aria-label="t('pl.newPlaceholder')">
          <button type="submit" class="row-ic" :title="t('pl.create')" :aria-label="t('pl.create')"><Icon icon="plus" /></button>
        </form>
        <button type="button" class="btn imp-btn" :aria-expanded="importOpen" aria-controls="pl-import" @click="importOpen = !importOpen">
          <Icon icon="file-import" />{{ t('pl.importToggle') }}
        </button>
        <div v-show="importOpen" id="pl-import" class="imp">
          <form @submit.prevent="runImport">
            <!-- 导入时是 readonly 不是 disabled:在输入框里按回车开始导入,焦点要留在原处 -->
            <input
              v-model="importUrl"
              type="url"
              class="inp"
              required
              autocapitalize="none"
              autocorrect="off"
              spellcheck="false"
              :placeholder="t('pl.importLink')"
              :aria-label="t('pl.importLink')"
              aria-describedby="pl-import-hint"
              :readonly="importBusy"
            >
            <select v-if="detail?.mine" v-model="importInto" class="inp" :aria-label="t('pl.importTarget')" :disabled="importBusy">
              <option value="new">{{ t('pl.importNew') }}</option>
              <option value="current">{{ t('pl.importInto', { name: nameOf(detail) }) }}</option>
            </select>
            <button type="submit" class="btn btn-main" :aria-disabled="importBusy || undefined">{{ t('pl.import') }}</button>
          </form>
          <template v-if="importProgress">
            <p id="pl-import-progress">{{ importProgress }}</p>
            <progress v-if="importJob?.total" :value="importJob.processed" :max="importJob.total" aria-labelledby="pl-import-progress" />
          </template>
          <p v-if="importError" class="oops">{{ importError }}</p>
          <details v-if="importJob?.status === 'done' && importJob.unmatched?.length">
            <summary>{{ t('pl.notFound', { n: importJob.unmatched.length }) }}</summary>
            <ul><li v-for="u in importJob.unmatched" :key="u">{{ u }}</li></ul>
          </details>
          <p id="pl-import-hint" class="hint">{{ t('pl.importHint') }}</p>
        </div>

        <h2>{{ t('pl.mine') }}</h2>
        <ul role="list">
          <li v-if="!hasFavorites">
            <button type="button" :aria-current="favHint || undefined" @click="open(null)">
              <span class="cv"><Icon icon="heart" /></span><span>{{ t('fav.name') }}</span><i>0</i>
            </button>
          </li>
          <li v-for="pl in mine" :key="pl.id">
            <button type="button" :aria-current="pl.id === selectedId || undefined" @click="open(pl.id)">
              <span class="cv"><Icon :icon="pl.favorites ? 'heart' : 'list-ul'" /></span>
              <span>{{ nameOf(pl) }}<small v-if="pl.public">{{ t('pl.publicBadge') }}</small></span>
              <i>{{ pl.count }}</i>
            </button>
          </li>
        </ul>
      </template>
      <div v-else-if="me" class="guest">
        <p><b>{{ t('pl.needSignIn') }}</b></p>
        <p class="hint">{{ t(shared.length ? 'pl.guestShared' : 'pl.needSignInHint') }}</p>
      </div>

      <template v-if="shared.length">
        <h2>{{ t('pl.shared') }}</h2>
        <ul role="list">
          <li v-for="pl in shared" :key="pl.id">
            <button type="button" :aria-current="pl.id === selectedId || undefined" @click="open(pl.id)">
              <span class="cv"><Icon icon="list-ul" /></span>
              <span>{{ pl.name }}<small>{{ pl.owner_name }}</small></span>
              <i>{{ pl.count }}</i>
            </button>
          </li>
        </ul>
      </template>
      <p v-else-if="signedIn" class="hint none-shared">{{ t('pl.sharedNone') }}</p>
    </div>

    <div v-if="detail || favHint" ref="songs" class="songs">
      <button type="button" class="back" @click="back"><Icon icon="angle-left" />{{ t('nav.lists') }}</button>
      <header>
        <form v-if="detail && renaming" class="rename" @submit.prevent="rename">
          <input ref="renameInput" v-model="renameDraft" class="inp" maxlength="60" :aria-label="t('pl.nameLabel')" @keydown.esc="cancelRename">
          <button type="submit" class="btn btn-main">{{ t('common.save') }}</button>
        </form>
        <h2 v-else ref="heading" tabindex="-1">{{ detail ? nameOf(detail) : t('fav.name') }}</h2>
        <div v-if="detail" class="do">
          <template v-if="detail.items.length">
            <button type="button" class="btn btn-main" :title="t('pl.playNowHint')" :aria-disabled="busy || undefined" @click="play('replace')"><Icon icon="play" />{{ t('pl.playNow') }}</button>
            <button type="button" class="btn" :aria-disabled="busy || undefined" @click="play('replace', { shuffle: true })"><Icon icon="shuffle" />{{ t('pl.shuffle') }}</button>
            <button type="button" class="btn" :aria-disabled="busy || undefined" @click="play('append')"><Icon icon="plus" />{{ t('pl.queueAll') }}</button>
          </template>
          <button
            v-if="detail.mine || signedIn"
            ref="moreBtn"
            type="button"
            class="row-ic"
            :title="t('common.more')"
            :aria-label="t('common.itemAction', { action: t('common.more'), title: nameOf(detail) })"
            aria-haspopup="menu"
            @click="openPlaylistMenu"
          ><Icon icon="ellipsis" /></button>
        </div>
      </header>

      <template v-if="detail">
        <p class="hint facts">
          {{ [
            detail.mine ? '' : t('pl.by', { name: detail.owner_name ?? '?' }),
            t('common.songs', { n: detail.items.length }),
            totalDuration ? formatTime(totalDuration) : '',
            detail.mine ? t(detail.public ? 'pl.public' : 'pl.private') : '',
          ].filter(Boolean).join(t('common.comma')) }}
        </p>
        <ul v-if="detail.items.length" ref="itemList" role="list">
          <SongRow
            v-for="(e, i) in visible"
            :key="e.id"
            :title="titleOf(e)"
            :sub="typeLabel(e.type)"
            :duration="e.duration"
            :cover="thumbnailUrl(e.item_id, { small: true })"
            :add="() => addOne(e)"
            :draggable="detail.mine"
            :class="{ dragging: dragFrom === i, over: dragOver === i && dragFrom !== null && dragFrom !== i }"
            @menu="onMenu($event, e, i)"
            @dragstart="dragFrom = i"
            @dragover.prevent="dragOver = i"
            @drop.prevent="onDrop(i)"
            @dragend="dragFrom = dragOver = null"
          />
        </ul>
        <button v-if="detail.items.length > visible.length" type="button" class="btn more" @click="revealAll">{{ t('queue.showAll', { n: detail.items.length }) }}</button>
        <p v-else-if="!detail.items.length">{{ t('pl.empty') }}</p>
      </template>
      <p v-if="favHint || (detail?.mine && !detail.items.length)" class="hint">
        <template v-for="(p, k) in tParts(favHint || detail?.favorites ? 'fav.hint' : 'pl.emptyHint', { heart: 'heart' })" :key="k"><template v-if="p.param"><Icon icon="heart" /><span class="visually-hidden">{{ t('fav.heartWord') }}</span></template><template v-else>{{ p.text }}</template></template>
      </p>
      <button v-if="detail?.mine && !detail.items.length" type="button" class="btn more" @click="saveQueue">{{ t('pl.saveQueueHere') }}</button>
    </div>
  </section>
</template>

<style scoped>
.names .field .row-ic { margin-inline-end: -12px; }
.imp-btn { width: calc(100% - 12px); margin-inline-start: 12px; }
.imp, .guest, .none-shared { margin: 12px 0 0 12px; font-size: .875rem; }
.imp form { display: grid; gap: 8px; }
.imp :is(p, details, progress) { margin-top: 10px; }
.imp summary { cursor: pointer; }
.imp li { overflow: hidden; color: var(--soft); text-overflow: ellipsis; white-space: nowrap; }
progress { display: block; width: 100%; height: 6px; overflow: hidden; border: 0; border-radius: 3px; appearance: none; background: var(--track); }
progress::-webkit-progress-bar { background: var(--track); }
progress::-webkit-progress-value { background: var(--mark); }
progress::-moz-progress-bar { background: var(--mark); }
.rename { display: flex; flex: 1; gap: 8px; min-width: 0; }
.rename .inp { flex: 1; min-width: 0; }
.do { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.facts { margin-bottom: 8px; }
.more { margin-top: 14px; }
.row[draggable="true"] { cursor: grab; }
.dragging { opacity: .4; }
.over { outline: 2px solid var(--ink); outline-offset: -2px; border-radius: 6px; }
@media (max-width: 719px) {
  .imp-btn { width: calc(100% - 24px); }
  .imp, .guest, .none-shared { margin-inline: 12px; }
}
</style>
