<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { enqueueLibraryItem, fetchLibraryInfo, queryLibrary, type LibraryItem } from '../api'
import { useStatus } from '../composables/useStatus'
import { announce } from '../composables/useAnnounce'
import AddToPlaylist from './AddToPlaylist.vue'
import FavButton from './FavButton.vue'
import { t, typeLabel } from '../i18n'

const { refresh } = useStatus()

const keywords = ref('')
const typeFilter = ref<'file' | 'url' | 'radio' | ''>('')
const tagFilter = ref('')
const allTags = ref<string[]>([])
const guildOnly = ref(false)
const items = ref<LibraryItem[]>([])
const totalPages = ref(0)
const page = ref(1)
const loading = ref(false)
const feedback = ref<Record<string, string>>({})

onMounted(async () => {
  try {
    const info = await fetchLibraryInfo()
    allTags.value = info.tags ?? []
    guildOnly.value = info.scope === 'guild'
  } catch { /* non-fatal */ }
  query()
})

let debounce: ReturnType<typeof setTimeout> | undefined
function onInput() {
  clearTimeout(debounce)
  debounce = setTimeout(() => query(1), 400)
}

async function query(toPage = 1) {
  loading.value = true
  page.value = toPage
  try {
    const data = await queryLibrary({
      type: typeFilter.value || 'file,url,radio',
      tags: tagFilter.value,
      keywords: keywords.value,
      page: toPage,
    })
    items.value = data.items ?? []
    totalPages.value = data.total_pages ?? 0
  } catch {
    items.value = []
    totalPages.value = 0
  } finally {
    loading.value = false
  }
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

const TYPES = ['', 'file', 'url', 'radio'] as const
</script>

<template>
  <section class="mx-auto w-full max-w-3xl px-4 py-8">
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
        <div role="group" :aria-label="t('lib.typeFilter')" class="flex gap-1 rounded-full p-1" :style="{ background: 'var(--c-surface-2)' }">
          <button
            v-for="k in TYPES"
            :key="k"
            type="button"
            class="cursor-pointer rounded-full border-0 px-3 py-1 text-xs font-medium"
            :style="typeFilter === k
              ? { background: 'var(--c-accent)', color: 'var(--c-on-accent)' }
              : { background: 'transparent', color: 'var(--c-text-muted)' }"
            :aria-pressed="typeFilter === k"
            @click="typeFilter = k; query(1)"
          >{{ k ? typeLabel(k) : t('common.all') }}</button>
        </div>
        <select
          v-if="allTags.length"
          v-model="tagFilter"
          :aria-label="t('lib.tagFilter')"
          class="rounded-full border px-3 py-1.5 text-xs"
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

    <!-- results -->
    <ul v-if="items.length" role="list" class="mt-4 flex flex-col gap-1.5">
      <li
        v-for="item in items"
        :key="item.id"
        class="flex items-center gap-3 rounded-xl px-3 py-2"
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
          <p class="flex items-center gap-1.5 truncate text-xs" :style="{ color: 'var(--c-text-muted)' }">
            <span v-if="item.artist">{{ item.artist }}</span>
            <span v-for="tag in item.tags.slice(0, 3)" :key="tag" class="rounded-full px-1.5 py-0.5 text-[10px]" :style="{ background: 'var(--c-accent-soft)', color: 'var(--c-accent)' }">{{ tag }}</span>
          </p>
        </div>
        <div class="flex shrink-0 items-center gap-1">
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
            class="cursor-pointer rounded-md border-0 px-2 py-1 text-xs aria-disabled:opacity-60"
            :style="{ background: 'var(--c-surface-2)', color: 'var(--c-text)' }"
            :title="t('common.playNext')"
            :aria-label="t('common.itemAction', { action: t('lib.next'), title: item.title || item.path })"
            :aria-disabled="feedback[item.id] === '...' || undefined"
            @click="add(item, true)"
          ><Icon icon="arrow-turn-up" class="mr-1" aria-hidden="true" />{{ t('lib.next') }}</button>
          <button
            type="button"
            class="cursor-pointer rounded-md border-0 px-2.5 py-1 text-xs font-semibold aria-disabled:opacity-60"
            :style="{ background: 'var(--c-accent)', color: 'var(--c-on-accent)' }"
            :title="t('common.addToQueue')"
            :aria-label="t('common.itemAction', { action: t('common.queue'), title: item.title || item.path })"
            :aria-disabled="feedback[item.id] === '...' || undefined"
            @click="add(item, false)"
          ><Icon icon="plus" class="mr-1" aria-hidden="true" />{{ t('common.queue') }}</button>
        </div>
      </li>
    </ul>
    <p v-else-if="!loading" class="mt-8 text-center text-sm" :style="{ color: 'var(--c-text-muted)' }">
      {{ t('lib.empty') }}
    </p>

    <!-- pagination -->
    <div v-if="totalPages > 1" class="mt-4 flex items-center justify-center gap-2 text-xs">
      <!-- aria-disabled, not disabled: reaching the last page must not drop focus from the button -->
      <button
        class="cursor-pointer rounded-full border-0 px-3 py-1.5 aria-disabled:cursor-default aria-disabled:opacity-50"
        :style="{ background: 'var(--c-surface-2)', color: 'var(--c-text)' }"
        :aria-disabled="page <= 1 || undefined"
        @click="goPage(page - 1)"
      ><Icon icon="angle-left" class="mr-1" />{{ t('lib.prev') }}</button>
      <span class="tabular-nums" :style="{ color: 'var(--c-text-muted)' }">{{ page }} / {{ totalPages }}</span>
      <button
        class="cursor-pointer rounded-full border-0 px-3 py-1.5 aria-disabled:cursor-default aria-disabled:opacity-50"
        :style="{ background: 'var(--c-surface-2)', color: 'var(--c-text)' }"
        :aria-disabled="page >= totalPages || undefined"
        @click="goPage(page + 1)"
      >{{ t('lib.nextPage') }}<Icon icon="angle-right" class="ml-1" /></button>
    </div>
  </section>
</template>
