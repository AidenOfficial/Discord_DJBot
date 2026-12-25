<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import {
  cleanupCache, deleteCache, fetchCache, formatBytes, pinCache, saveCacheToLibrary, thumbnailUrl,
  type CacheEntry, type CacheSummary,
} from '../api'
import { useConfirm } from '../composables/useConfirm'
import { openMenu, type MenuItem } from '../composables/useMenu'
import { toast } from '../composables/useToast'
import { t, timeAgo } from '../i18n'
import type { Key } from '../i18n/en'
import CoverArt from './CoverArt.vue'

const { confirm } = useConfirm()

const summary = ref<CacheSummary | null>(null)
const entries = ref<CacheEntry[]>([])
const loading = ref(true)
const failed = ref(false)
const rowBusy = ref<Record<string, boolean>>({})
const filter = ref<'all' | 'pinned' | 'frequent' | 'cold'>('all')
const sortBy = ref<'last_used' | 'size' | 'plays'>('last_used')
const oops = (key: Key) => toast(t(key), { error: true })

async function reload() {
  loading.value = true
  try {
    const data = await fetchCache()
    summary.value = data.summary
    entries.value = data.entries
    failed.value = false
  } catch {
    failed.value = !summary.value
    oops('cache.loadFailed')
  } finally {
    loading.value = false
  }
}
onMounted(reload)

const shown = computed(() => {
  const list = entries.value.filter((e) => ({
    all: true, pinned: e.pinned, frequent: e.frequent, cold: !e.pinned && !e.frequent && !e.in_queue,
  }[filter.value]))
  const key = sortBy.value
  return list.sort((a, b) => b[key] - a[key])
})

/** 条上的三段:固定的、常听的、可以清掉的。没有上限时整条就是全部缓存 */
const parts = computed(() => {
  const s = summary.value
  if (!s) return []
  const kept = entries.value.reduce((n, e) => n + (e.frequent && !e.pinned ? e.size : 0), 0)
  const whole = Math.max(s.limit_bytes ?? 0, s.total_bytes, 1)
  return ([
    ['m-pin', 'cache.fPinned', s.pinned_bytes],
    ['m-keep', 'cache.fFrequent', kept],
    ['m-free', 'cache.fCold', Math.max(0, s.total_bytes - s.pinned_bytes - kept)],
  ] as [string, Key, number][]).map(([cls, label, size]) => ({ cls, label, size, width: `${(size / whole) * 100}%` }))
})
const usedPct = computed(() => {
  const s = summary.value
  return s?.limit_bytes ? Math.min(100, Math.round((s.total_bytes / s.limit_bytes) * 100)) : 0
})

async function onRow(e: CacheEntry, work: () => Promise<void>) {
  if (rowBusy.value[e.id]) return
  rowBusy.value[e.id] = true
  try {
    await work()
  } finally {
    rowBusy.value[e.id] = false
  }
}

const togglePin = (e: CacheEntry) => onRow(e, async () => {
  try {
    await pinCache(e.id, !e.pinned)
  } catch {
    return oops('cache.pinFailed')
  }
  e.pinned = !e.pinned
  toast(t(e.pinned ? 'cache.pinned' : 'cache.unpinned'))
  void reload()
})

async function remove(e: CacheEntry) {
  const force = e.in_queue
  if (force && !(await confirm({ message: t('cache.confirmQueued'), confirmLabel: t('common.delete'), destructive: true }))) return
  await onRow(e, async () => {
    try {
      toast(t('cache.freed', { size: formatBytes(await deleteCache(e.id, force)) }))
      void reload()
    } catch (err) {
      oops(err instanceof Error && err.message === 'busy' ? 'cache.busy' : 'cache.deleteFailed')
    }
  })
}

const saveToLibrary = (e: CacheEntry) => onRow(e, async () => {
  try {
    toast(t('cache.savedTo', { path: (await saveCacheToLibrary(e.id)).path }))
  } catch {
    oops('cache.saveFailed')
  }
})

async function cleanup(mode: 'limit' | 'expired' | 'unpinned') {
  if (mode === 'unpinned' && !(await confirm({ message: t('cache.confirmUnpinned'), confirmLabel: t('common.delete'), destructive: true }))) return
  loading.value = true
  try {
    const { freed } = await cleanupCache(mode)
    toast(freed ? t('cache.freed', { size: formatBytes(freed) }) : t('cache.nothing'))
  } catch {
    oops('cache.cleanupFailed')
  }
  await reload()
}

const nameOf = (e: CacheEntry) => e.title || e.url || t('cache.unknown', { id: e.id.slice(0, 8) })
const facts = (e: CacheEntry) => [
  e.in_queue && t('cache.inQueue'),
  e.downloading && t('cache.downloading'),
  e.frequent && t('cache.fFrequent'),
  t('common.plays', { n: e.plays }),
  t('cache.used', { ago: timeAgo(e.last_used) }),
].filter(Boolean).join(t('common.comma'))

function onMenu(ev: MouseEvent, e: CacheEntry) {
  openMenu(ev, [
    ...(e.url ? [{ label: t('cache.open'), icon: 'arrow-up-right-from-square', run: () => { window.open(e.url, '_blank', 'noopener,noreferrer') } }] : []),
    // 没下完的存不了,正在下载的删不了
    ...(e.complete ? [{ label: t('cache.copy'), icon: 'floppy-disk', run: () => { void saveToLibrary(e) } }] : []),
    ...(e.downloading ? [] : [{ label: t('cache.delete'), icon: 'trash-can', danger: true, run: () => { void remove(e) } }]),
  ] as MenuItem[])
}

const FILTERS = [
  { key: 'all', label: 'common.all' },
  { key: 'pinned', label: 'cache.fPinned' },
  { key: 'frequent', label: 'cache.fFrequent' },
  { key: 'cold', label: 'cache.fCold' },
] as const
</script>

<template>
  <section class="page p-cache">
    <h1>{{ t('nav.cache') }}</h1>
    <p v-if="failed"><button type="button" class="btn" @click="reload">{{ t('common.retry') }}</button></p>
    <p v-else-if="!summary" class="hint">{{ t('common.loading') }}</p>
    <template v-else>
      <div>
        <p class="lead"><b>{{ formatBytes(summary.total_bytes) }}</b>{{ summary.limit_bytes === null ? t('cache.noLimit') : t('cache.ofLimit', { size: formatBytes(summary.limit_bytes) }) }}</p>
        <div
          class="meter"
          role="meter"
          :aria-label="t('cache.usage')"
          :aria-valuenow="usedPct"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-valuetext="summary.limit_bytes === null ? formatBytes(summary.total_bytes) : t('cache.usageText', { used: formatBytes(summary.total_bytes), limit: formatBytes(summary.limit_bytes), pct: usedPct })"
        ><i v-for="p in parts" :key="p.cls" :class="p.cls" :style="{ width: p.width }" /></div>
        <ul class="legend" role="list"><li v-for="p in parts" :key="p.cls" :class="p.cls">{{ t(p.label) }} {{ formatBytes(p.size) }}</li></ul>
        <p class="hint gap">{{ t('cache.count', { n: summary.count }) }}{{ t('common.comma') }}{{ t('cache.diskFree', { size: formatBytes(summary.disk_free) }) }}</p>
        <p class="hint gap">{{ t('cache.policy', { plays: summary.auto_keep_plays, days: summary.keep_days }) }}</p>
        <p v-if="!summary.persistent" class="oops gap">{{ t('cache.ephemeral', { folder: summary.folder }) }}</p>
        <div class="acts">
          <button type="button" class="btn btn-main" :disabled="loading" @click="cleanup('limit')">{{ t('cache.trim') }}</button>
          <button type="button" class="btn" :disabled="loading" @click="cleanup('expired')">{{ t('cache.expired') }}</button>
          <button type="button" class="btn btn-danger" :disabled="loading" @click="cleanup('unpinned')">{{ t('cache.clearUnpinned') }}</button>
        </div>
      </div>

      <div class="c-list">
        <div class="bar-row">
          <div class="seg" role="group" :aria-label="t('cache.filter')">
            <button v-for="f in FILTERS" :key="f.key" type="button" :aria-pressed="filter === f.key" @click="filter = f.key">{{ t(f.label) }}</button>
          </div>
          <select v-model="sortBy" class="inp" :aria-label="t('cache.sortBy')">
            <option value="last_used">{{ t('cache.sortRecent') }}</option>
            <option value="size">{{ t('cache.sortSize') }}</option>
            <option value="plays">{{ t('cache.sortPlays') }}</option>
          </select>
        </div>
        <ul v-if="shown.length" role="list" class="rows">
          <li v-for="e in shown" :key="e.id" class="row row-c">
            <CoverArt class="cv-s" :title="nameOf(e)" :src="thumbnailUrl(e.id, { small: true })" lazy />
            <span class="row-main">
              <span class="row-t" :title="nameOf(e)">{{ nameOf(e) }}</span>
              <span class="row-s">{{ facts(e) }}</span>
            </span>
            <span class="row-d">{{ formatBytes(e.size) }}</span>
            <button
              type="button"
              class="row-ic"
              :class="{ off: !e.pinned }"
              :title="t(e.pinned ? 'cache.unpin' : 'cache.pin')"
              :aria-label="t('common.itemAction', { action: t('cache.pin'), title: nameOf(e) })"
              :aria-pressed="e.pinned"
              @click="togglePin(e)"
            ><Icon icon="thumbtack" /></button>
            <button
              type="button"
              class="row-ic"
              :title="t('common.more')"
              :aria-label="t('common.itemAction', { action: t('common.more'), title: nameOf(e) })"
              aria-haspopup="menu"
              @click="onMenu($event, e)"
            ><Icon icon="ellipsis" /></button>
          </li>
        </ul>
        <p v-else class="hint gap">{{ t(entries.length ? 'cache.noMatch' : 'cache.empty') }}</p>
      </div>
    </template>
  </section>
</template>

<style scoped>
.gap { margin-top: 12px; }
.rows { margin-top: 10px; }
/* 没固定的图钉斜着、淡一点:不只靠颜色区分 */
.off svg { rotate: 40deg; opacity: .7; }
</style>
