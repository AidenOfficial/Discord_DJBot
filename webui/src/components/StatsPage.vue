<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { fetchStats, type Stats } from '../api'
import { useGuilds } from '../composables/useGuilds'
import { t, tParts, typeLabel } from '../i18n'
import WhoAsked from './WhoAsked.vue'

const stats = ref<Stats | null>(null)
const failed = ref(false)

// 统计哪个服务器:默认跟着现在选的;bot 主人还能选"全部服务器"(all)
const { guilds, owner, multi, selectedGuild } = useGuilds()
const scope = ref<string>(selectedGuild.value)
watch(selectedGuild, (id) => { if (scope.value !== 'all') scope.value = id })
const showScope = computed(() => multi.value && (owner.value || guilds.value.length > 1))

let seq = 0
async function load() {
  const mySeq = ++seq
  failed.value = false
  try {
    const data = await fetchStats(scope.value)
    if (mySeq === seq) stats.value = data
  } catch {
    if (mySeq !== seq) return
    stats.value = null
    failed.value = true
  }
}
onMounted(load)
watch(scope, load)

/** 播放记录里只有名字:这一行是 Autopilot 放的,不是人 */
const AUTOPLAY = 'AutoPlay'
/** person 的 name 空着就是 Autopilot */
interface Bar { key: string; name: string; n: number; person?: boolean; avatar?: string | null }
const songs = (list: Stats['top_tracks']) => list.map((s): Bar => ({ key: s.item_id, name: s.title || s.item_id, n: s.count }))

const blocks = computed(() => {
  const s = stats.value
  if (!s) return []
  return [
    { title: t('stats.mostPlayed'), bars: songs(s.top_tracks.slice(0, 8)) },
    { title: t('stats.topUsers'), bars: s.top_users.slice(0, 5).map((u): Bar => ({ key: u.user, name: u.user === AUTOPLAY ? '' : u.user, n: u.count, person: true, avatar: u.avatar })) },
    { title: t('stats.sources'), bars: s.by_type.map((x): Bar => ({ key: x.type, name: typeLabel(x.type), n: x.count })), whole: true },
    { title: t('stats.mostSkipped'), bars: songs(s.most_skipped.slice(0, 3)) },
  ].filter((b) => b.bars.length)
})
/** 条有多长:排行榜和第一名比,"从哪来"和总数比 */
const share = (b: { bars: Bar[]; whole?: boolean }, n: number) =>
  `${(n / (b.whole ? b.bars.reduce((sum, x) => sum + x.n, 0) : Math.max(...b.bars.map((x) => x.n)))) * 100}%`

const lead = computed(() => tParts('stats.lead', {
  plays: stats.value?.total_plays ?? 0,
  hours: ((stats.value?.total_seconds ?? 0) / 3600).toFixed(1),
  unique: stats.value?.unique_tracks ?? 0,
}))
const maxHour = computed(() => Math.max(1, ...(stats.value?.hours ?? [])))
const pad = (h: number) => `${String(h).padStart(2, '0')}:00`
</script>

<template>
  <section class="page p-stats" tabindex="0" :aria-label="t('nav.stats')">
    <!-- 页面自己能停焦点:里面只有下拉框能停,它自己要用翻页键,键盘就滚不动这一页 -->
    <h1>{{ t('nav.stats') }}</h1>
    <label v-if="showScope" class="scope">
      <span class="visually-hidden">{{ t('stats.scope') }}</span>
      <select v-model="scope" class="inp">
        <option v-if="owner" value="all">{{ t('stats.allServers') }}</option>
        <option v-for="g in guilds" :key="g.id" :value="g.id">{{ g.name }}</option>
      </select>
    </label>

    <p v-if="failed" class="oops">{{ t('stats.unavailable') }}</p>
    <p v-else-if="!stats" class="hint">{{ t('common.loading') }}</p>
    <p v-else-if="!stats.total_plays" class="lead">{{ t('stats.noPlays') }}</p>
    <template v-else>
      <p class="lead">
        <template v-for="(p, i) in lead" :key="i"><b v-if="p.param">{{ p.text }}</b><template v-else>{{ p.text }}</template></template>
      </p>
      <p v-if="stats.busiest_day" class="hint busiest">{{ t('stats.busiestDay', { date: stats.busiest_day.date, n: stats.busiest_day.count }) }}</p>

      <div class="block">
        <h2 id="stats-hours">{{ t('stats.whenListens') }}</h2>
        <div class="hist" aria-hidden="true">
          <i v-for="(n, h) in stats.hours" :key="h" :style="{ height: `max(2px, ${(n / maxHour) * 100}%)` }" :title="t('stats.hourTip', { h: String(h).padStart(2, '0'), n })" />
        </div>
        <div class="hist-x" aria-hidden="true"><span v-for="h in [0, 6, 12, 18, 23]" :key="h">{{ pad(h) }}</span></div>
        <!-- 上面的柱子读屏读不到,同样的数字在这张表里 -->
        <table class="visually-hidden" aria-labelledby="stats-hours">
          <thead><tr><th scope="col">{{ t('stats.hour') }}</th><th scope="col">{{ t('stats.playsCol') }}</th></tr></thead>
          <tbody><tr v-for="(n, h) in stats.hours" :key="h"><th scope="row">{{ pad(h) }}</th><td>{{ n }}</td></tr></tbody>
        </table>
      </div>

      <div class="two">
        <div v-for="b in blocks" :key="b.title" class="block">
          <h2>{{ b.title }}</h2>
          <ol class="bars" role="list">
            <li v-for="x in b.bars" :key="x.key">
              <WhoAsked v-if="x.person" :name="x.name" :avatar="x.avatar" :auto="!x.name" />
              <span v-else :title="x.name">{{ x.name }}</span>
              <b>{{ x.n }}</b>
              <i :style="{ width: share(b, x.n) }" />
            </li>
          </ol>
        </div>
      </div>
    </template>
  </section>
</template>

<style scoped>
.p-stats { --focus-at: -2px; }
.scope { display: block; margin-bottom: 18px; }
.busiest { margin-top: 4px; }
</style>
