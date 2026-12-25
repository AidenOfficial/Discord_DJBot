<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { searchAdd, searchSongs, type PlaylistSource, type SearchResult } from '../api'
import { announce } from '../composables/useAnnounce'
import { openMenu } from '../composables/useMenu'
import { useSongMenu } from '../composables/useSongMenu'
import { useStatus } from '../composables/useStatus'
import { t } from '../i18n'
import SongRow from './SongRow.vue'

const { run } = useStatus()
const { me, songItems } = useSongMenu()

const query = ref('')
const results = ref<SearchResult[]>([])
const failed = ref<string[]>([])
const loading = ref(false)
/** 现在的结果是搜哪个词得来的;空的 = 还没搜 */
const searched = ref('')

let debounce: ReturnType<typeof setTimeout> | undefined
let seq = 0
onBeforeUnmount(() => clearTimeout(debounce))

function onInput() {
  clearTimeout(debounce)
  debounce = setTimeout(search, 400)
}

async function search() {
  clearTimeout(debounce)
  const q = query.value.trim()
  const mySeq = ++seq
  if (q.length < 2) {
    results.value = []
    searched.value = ''
    loading.value = false
    return
  }
  loading.value = true
  try {
    const data = await searchSongs(q)
    if (mySeq !== seq) return // 打字快时先发的可能后回来
    results.value = data.results
    failed.value = data.failed
    announce(results.value.length ? t('search.count', { n: results.value.length }) : t('search.none', { q }))
  } catch {
    if (mySeq !== seq) return
    results.value = []
    failed.value = ['youtube', 'bilibili']
    announce(t('search.failed'), { assertive: true })
  }
  searched.value = q
  loading.value = false
}

const SOURCE: Record<string, string> = { youtube: 'YouTube', bilibili: 'Bilibili' }
const nameOf = (source: string) => SOURCE[source] ?? source
const subtitle = (r: SearchResult) => [r.uploader, nameOf(r.source)].filter(Boolean).join(t('common.comma'))

function onMenu(e: MouseEvent, r: SearchResult) {
  const source: PlaylistSource = { source: 'url', url: r.url, title: r.title, duration: r.duration, provider: r.source, id: r.id }
  openMenu(e, songItems(r.item_id ?? '', source))
}
</script>

<template>
  <section class="page">
    <h1>{{ t('nav.search') }}</h1>
    <!-- 真正的表单:回车直接搜,输入法选词的回车不算 -->
    <form role="search" class="field" @submit.prevent="search">
      <Icon icon="magnifying-glass" />
      <input
        v-model="query"
        type="search"
        name="q"
        :placeholder="t('search.placeholder')"
        :aria-label="t('search.label')"
        autocomplete="off"
        autocorrect="off"
        autocapitalize="none"
        spellcheck="false"
        enterkeyhint="search"
        @input="onInput"
      />
    </form>
    <p v-if="searched && failed.length" class="note hint">
      {{ results.length || failed.length < 2 ? t('search.partial', { sources: failed.map(nameOf).join(t('search.sourceJoin')) }) : t('search.failed') }}
    </p>
    <ul v-if="results.length" role="list" class="rows" :class="{ stale: loading }">
      <SongRow
        v-for="r in results"
        :key="`${r.source}:${r.id}`"
        :title="r.title"
        :sub="subtitle(r)"
        :duration="r.duration"
        :cover="r.thumbnail"
        :add="() => run((tag) => searchAdd(r, tag))"
        once
        v-on="me?.can_have_playlists ? { menu: (e: MouseEvent) => onMenu(e, r) } : {}"
      />
    </ul>
    <p v-else-if="loading" class="note hint">{{ t('common.loading') }}</p>
    <p v-else-if="!searched" class="note hint">{{ t('search.hint') }}</p>
    <p v-else-if="failed.length < 2" class="note hint">{{ t('search.none', { q: searched }) }}</p>
  </section>
</template>

<style scoped>
.note { margin-top: 16px; }
.rows { margin-top: 12px; transition: opacity .15s; }
.stale { opacity: .5; }
</style>
