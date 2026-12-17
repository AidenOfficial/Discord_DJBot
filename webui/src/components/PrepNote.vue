<script setup lang="ts">
// 这首还没出声时占着进度条的位置:还要多久、已经等了多久、走到哪一步、在等什么。
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { formatBytes, type PrepStatus } from '../api'
import { announce } from '../composables/useAnnounce'
import { t } from '../i18n'

const props = defineProps<{ prep: PrepStatus; syncedAt: number }>()

// 两次轮询之间本地推算:已等待秒数往上走,预计剩余往下走。
// 不到 10 秒时显示一位小数,每 0.25 秒刷新;之后只显示整秒,每秒刷新一次就够了。
const now = ref(performance.now())
let timer: ReturnType<typeof setTimeout> | undefined
function refresh() {
  now.value = performance.now()
  timer = setTimeout(refresh, elapsed.value < 10 ? 250 : 1000)
}
onMounted(refresh)
onBeforeUnmount(() => clearTimeout(timer))
const sinceSync = computed(() => Math.max(0, (now.value - props.syncedAt) / 1000))
const elapsed = computed(() => props.prep.elapsed + sinceSync.value)
const eta = computed(() => (props.prep.eta === null ? null : Math.max(0, props.prep.eta - sinceSync.value)))

const STEPS = ['prep.info', 'prep.connect', 'prep.buffer', 'prep.play'] as const
const step = computed(() => {
  switch (props.prep.stage) {
    case 'pending':
    case 'fetching_info': return 0
    case 'starting': return 1
    case 'downloading': return 2
    default: return 3
  }
})
// 只播报阶段变化;秒数和速度一直在变,放进 live region 会被不停地念
watch(step, (i) => announce(t(STEPS[i]!)))

// 边下边播时只要攒够 target_secs 就开播,否则要等整个文件
const buffered = computed(() => {
  const p = props.prep
  if (p.stage !== 'downloading') return 0
  return Math.min(100, (p.streaming && p.target_secs > 0 ? p.buffered_secs / p.target_secs : p.progress) * 100)
})

function secs(n: number) {
  if (n < 10) return t('prep.secs', { n: n.toFixed(1) })
  if (n < 90) return t('prep.secs', { n: Math.round(n) })
  return t('prep.minSecs', { m: Math.floor(n / 60), s: Math.round(n % 60) })
}

const etaText = computed(() => {
  if (props.prep.stage === 'launching' || props.prep.stage === 'ready') return t('prep.startingNow')
  if (eta.value === null) return t('prep.estimating')
  if (eta.value < 0.5) return t('prep.anyMoment')
  return t('prep.startsIn', { eta: `${props.prep.eta_estimated ? '~' : ''}${secs(eta.value)}` })
})

const detail = computed(() => {
  const p = props.prep
  if (step.value === 0) return t('prep.infoHint')
  if (step.value === 1) return t('prep.connectHint')
  if (step.value === 3) return ''
  const have = p.streaming
    ? t('prep.buffered', { have: Math.floor(p.buffered_secs), need: Math.ceil(p.target_secs) })
    : t('prep.downloaded', { pct: Math.round(p.progress * 100) })
  return p.speed ? `${have}${t('common.comma')}${formatBytes(p.speed)}/s` : have
})
const why = computed(() => {
  const p = props.prep
  if (p.streaming && step.value >= 1) return t('prep.streamingHint', { n: Math.ceil(p.target_secs) })
  return step.value === 2 ? t('prep.wholeFileHint') : ''
})
</script>

<template>
  <div>
    <div class="bar" role="progressbar" :aria-label="t(STEPS[step]!)" :aria-valuenow="step === 2 ? Math.round(buffered) : undefined">
      <span v-for="(s, i) in STEPS" :key="s" :class="{ done: i < step, on: i === step }">
        <i v-if="i === 2 && step === 2" :style="{ transform: `scaleX(${Math.max(.06, buffered / 100)})` }" />
      </span>
    </div>
    <div class="prog-t">
      <b>{{ etaText }}</b>
      <span>{{ t('prep.waiting', { t: secs(elapsed) }) }}</span>
    </div>
    <p v-if="detail" class="note">{{ detail }}</p>
    <p v-if="why" class="note">{{ why }}</p>
  </div>
</template>

<style scoped>
.bar { display: grid; grid-template-columns: 1fr 1fr 2fr 1fr; gap: 3px; height: 4px; margin-block: 10px; }
.bar span { overflow: hidden; border-radius: 2px; background: var(--track); }
.bar .done { background: var(--ink); }
.bar i { display: block; height: 100%; background: var(--ink); transform-origin: 0 0; transition: transform .4s; }
.bar .on:not(:has(i)) { background: var(--ink); animation: wait 1.2s ease-in-out infinite alternate; }
.prog-t { margin-top: 0; }
.prog-t b { color: var(--ink); font-weight: 600; }
.note { color: var(--soft); font-size: .8125rem; }
.note:last-child { margin-bottom: 8px; }
@keyframes wait { to { opacity: .35; } }
@media (prefers-reduced-motion: reduce) {
  .bar i { transition: none; }
  .bar .on:not(:has(i)) { animation: none; opacity: .6; }
}
@media (forced-colors: active) { .bar .done, .bar .on:not(:has(i)), .bar i { forced-color-adjust: none; background: Highlight; } }
</style>
