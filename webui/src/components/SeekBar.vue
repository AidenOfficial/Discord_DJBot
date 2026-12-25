<script setup lang="ts">
// 进度条:点击 / 拖动跳转,键盘 ←/→/↑/↓ 5 秒、PgUp/PgDn 30 秒、Home/End。
// 外层 div 处理指针(iOS 上原生 range 只能按住滑块拖),盖在上面的透明原生 range 只给键盘和读屏用。
import { computed, ref } from 'vue'
import { formatBytes } from '../api'
import { formatTime, useStatus } from '../composables/useStatus'
import { useSeek } from '../composables/useSeek'
import { t } from '../i18n'

const { status, clock } = useStatus()
const { dragAt, duration, canSeek, shownPlayhead, shownProgress, clampSeek, seek, scheduleSeek } = useSeek()
const current = computed(() => status.value?.current ?? null)

const bar = ref<HTMLElement | null>(null)
let dragging = false
function secondsAt(e: PointerEvent) {
  const r = bar.value!.getBoundingClientRect()
  return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * duration.value
}
function onPointerDown(e: PointerEvent) {
  if (!canSeek.value || e.button !== 0) return
  bar.value!.setPointerCapture(e.pointerId)
  dragging = true
  dragAt.value = secondsAt(e)
  e.preventDefault()
}
function onPointerMove(e: PointerEvent) {
  if (dragging && bar.value!.hasPointerCapture(e.pointerId)) dragAt.value = secondsAt(e)
}
function onPointerUp(e: PointerEvent) {
  if (!dragging || !bar.value!.hasPointerCapture(e.pointerId)) return
  dragging = false
  if (dragAt.value !== null) void seek(dragAt.value)
}
function onPointerCancel() {
  dragging = false
  dragAt.value = null
}

function onKey(e: KeyboardEvent) {
  if (!canSeek.value) return
  const step = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -30, PageUp: 30 }[e.key]
  let target: number
  if (e.key === 'Home') target = 0
  else if (e.key === 'End') target = duration.value - 1
  else if (step !== undefined) target = (dragAt.value ?? clock.playhead) + step
  else return
  e.preventDefault()
  scheduleSeek(clampSeek(target))
}

// 聚焦期间原生 range 的值不跟着播放头每秒变,否则读屏会一直播报
const focused = ref(false)
const frozenAt = ref(0)
const sliderValue = computed(() => Math.round(dragAt.value ?? (focused.value ? frozenAt.value : clock.playhead)))
function onFocus() {
  frozenAt.value = clock.playhead
  focused.value = true
}
function onInput(e: Event) {
  const el = e.target as HTMLInputElement
  const delta = Number(el.value) - sliderValue.value
  if (!delta) return
  const base = dragAt.value ?? clock.playhead
  const target = clampSeek(base + (Math.abs(delta) < 5 ? Math.sign(delta) * 5 : delta))
  scheduleSeek(target)
  el.value = String(Math.round(target))
}

const skipBlocks = computed(() => {
  const d = duration.value
  if (!d) return []
  return (current.value?.skip_segments ?? []).map(([start, end]) => ({
    start, end, left: (start / d) * 100, width: (Math.min(end, d) - start) / d * 100,
  }))
})
</script>

<template>
  <div v-if="current">
    <div
      ref="bar"
      class="hit"
      :class="{ seekable: canSeek }"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerCancel"
    >
      <div class="track">
        <div v-if="current.download" class="buffer" :style="{ transform: `scaleX(${current.download.progress})` }" />
        <div class="fill" :style="{ transform: `scaleX(${shownProgress})` }" />
        <div
          v-for="(b, i) in skipBlocks"
          :key="i"
          class="skip"
          :style="{ left: `${b.left}%`, width: `${b.width}%` }"
          :title="t('np.skipped', { from: formatTime(b.start), to: formatTime(b.end) })"
        />
      </div>
      <div v-if="canSeek" class="knob" :style="{ left: `${shownProgress * 100}%` }" />
      <input
        v-if="canSeek"
        type="range"
        min="0"
        :max="Math.max(1, Math.round(duration))"
        step="1"
        :value="sliderValue"
        :aria-label="t('np.seek')"
        :aria-valuetext="t('np.seekValue', { at: formatTime(sliderValue), total: formatTime(duration) })"
        @focus="onFocus"
        @blur="focused = false"
        @keydown="onKey"
        @input="onInput"
      >
    </div>
    <!-- 时间只给眼睛看(读屏从进度条的 aria-valuetext 读) -->
    <div class="prog-t">
      <span aria-hidden="true">{{ formatTime(shownPlayhead) }}</span>
      <span aria-hidden="true">{{ duration ? formatTime(duration) : '--:--' }}</span>
    </div>
    <p v-if="current.download" class="note">
      {{ t('np.bgDownload', { pct: Math.round(current.download.progress * 100) })
      }}<template v-if="current.download.speed">{{ t('common.comma') }}{{ formatBytes(current.download.speed) }}/s</template><template
        v-if="current.download.eta">{{ t('common.comma') }}{{ t('np.bgDone', { eta: formatTime(current.download.eta) }) }}</template>
    </p>
    <p v-if="skipBlocks.length" class="note">{{ t('np.skipping', { n: skipBlocks.length }) }}</p>
  </div>
</template>

<style scoped>
.hit { position: relative; display: flex; align-items: center; height: 24px; }
.seekable { cursor: pointer; touch-action: pan-y; }
.track { position: relative; width: 100%; height: 4px; overflow: hidden; border-radius: 2px; background: var(--track); }
.buffer, .fill { position: absolute; inset: 0; transform-origin: 0 0; }
.buffer { background: color-mix(in oklab, var(--ink) 30%, var(--track)); transition: transform .8s linear; }
.fill { background: var(--ink); }
.skip { position: absolute; inset-block: 0; background: repeating-linear-gradient(135deg, var(--ink) 0 2px, var(--track) 2px 5px); }
.knob { position: absolute; pointer-events: none; }
.knob::before { content: ""; position: absolute; top: -7px; left: -7px; width: 14px; height: 14px; border-radius: 50%; background: var(--ink); }
input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; padding: 0; border: 0; appearance: none; background: transparent; pointer-events: none; }
input::-webkit-slider-runnable-track { border: 0; background: transparent; }
input::-webkit-slider-thumb { width: 0; height: 0; border: 0; appearance: none; }
input::-moz-range-track { border: 0; background: transparent; }
input::-moz-range-thumb { width: 0; height: 0; border: 0; background: transparent; }
.note { color: var(--soft); font-size: .8125rem; }
@media (pointer: coarse) { .hit { height: 44px; margin-block: -8px; } }
@media (prefers-reduced-motion: reduce) { .buffer { transition: none; } }
@media (forced-colors: active) {
  /* 背景色会被系统色替换:进度本身是信息,用系统色画出来 */
  .track { border: 1px solid CanvasText; }
  .fill, .knob::before { forced-color-adjust: none; background: Highlight; }
}
</style>
