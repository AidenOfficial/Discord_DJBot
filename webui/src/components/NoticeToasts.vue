<script lang="ts">
// 已经弹过的编号。放在模块里:进出画中画会重新挂载组件,关掉的提示不再弹第二次
const seen = new Set<number>()
</script>

<script setup lang="ts">
// 点的歌放不了时弹出的提示(状态轮询里的 notices),网页版和 Activity 共用。
// 放在顶栏里占自己的位置,不盖住播放控件。
// 看得见的文字在这里,读屏由 announce() 念一次,所以这里不加 role="alert"。
import { onBeforeUnmount, ref, watch } from 'vue'
import type { SongNotice } from '../api'
import { announce } from '../composables/useAnnounce'
import { useStatus } from '../composables/useStatus'
import { selectedGuild } from '../guild'
import { t } from '../i18n'
import { en, type Key } from '../i18n/en'

const props = defineProps<{ square?: boolean }>()

const SHOW_MS = 20_000
const MAX_SHOWN = 3

const { status } = useStatus()
const shown = ref<SongNotice[]>([])
const timers = new Map<number, ReturnType<typeof setTimeout>>()

function reasonOf(n: SongNotice) {
  const key = `notice.${n.reason}`
  return t((key in en ? key : 'notice.error') as Key, n.params)
}

function dismiss(id: number) {
  clearTimeout(timers.get(id))
  timers.delete(id)
  shown.value = shown.value.filter((n) => n.id !== id)
}

// 正在看(指针停在上面、焦点在里面)的时候不收起来
function hold() {
  for (const timer of timers.values()) clearTimeout(timer)
  timers.clear()
}
function release() {
  hold()
  for (const n of shown.value) timers.set(n.id, setTimeout(() => dismiss(n.id), SHOW_MS))
}

function clear() {
  hold()
  shown.value = []
}

watch(() => status.value?.notices, (notices) => {
  const fresh = (notices ?? []).filter((n) => !seen.has(n.id))
  if (!fresh.length) return
  for (const n of fresh) seen.add(n.id)
  shown.value = [...shown.value, ...fresh].slice(-MAX_SHOWN)
  release()
  announce(fresh.map((n) => `${t('notice.heading')}: ${n.title}. ${reasonOf(n)}`).join(' '), { assertive: true })
}, { immediate: true })

// 换了服务器:别的服务器的提示不留在屏幕上
watch(selectedGuild, clear)
onBeforeUnmount(hold)
</script>

<template>
  <ul
    v-if="shown.length"
    class="notices"
    :class="{ 'notices--square': props.square }"
    :aria-label="t('notice.label')"
    @pointerenter="hold"
    @pointerleave="release"
    @focusin="hold"
    @focusout="release"
  >
    <li v-for="n in shown" :key="n.id" class="notice">
      <Icon icon="triangle-exclamation" class="notice-icon" aria-hidden="true" />
      <div class="notice-text">
        <!-- 歌名可能很长:单独一行截断,"放不了"和原因始终看得全 -->
        <p class="notice-heading">{{ t('notice.heading') }}</p>
        <p class="notice-song" :title="n.title">{{ n.title }}</p>
        <p class="notice-reason">{{ reasonOf(n) }}</p>
      </div>
      <button type="button" class="notice-close" :aria-label="`${t('common.dismiss')}: ${n.title}`" @click="dismiss(n.id)">
        <Icon icon="xmark" aria-hidden="true" />
      </button>
    </li>
  </ul>
</template>

<style scoped>
.notices {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  /* 同时坏了好几首、窗口又矮:在自己里面滚动,不把页面挤没 */
  max-block-size: 40vh;
  overflow-y: auto;
  padding: 0;
  list-style: none;
}
.notice {
  display: flex;
  flex: none;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.625rem 0.75rem;
  border: 1px solid var(--c-border);
  border-radius: var(--radius-m);
  background: var(--c-surface);
  color: var(--c-text);
}
.notices--square .notice { border-radius: 0; }
.notice-icon {
  flex: none;
  margin-block-start: 0.1875rem;
  color: var(--c-danger);
}
.notice-text { flex: 1; min-inline-size: 0; }
.notice-text > p { margin: 0; }
.notice-heading {
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.4;
}
.notice-song {
  overflow: hidden;
  font-size: 0.8125rem;
  line-height: 1.45;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.notice-reason {
  color: var(--c-text-muted);
  font-size: 0.8125rem;
  line-height: 1.45;
}
.notice-close {
  display: grid;
  flex: none;
  place-items: center;
  block-size: 2rem;
  inline-size: 2rem;
  margin: -0.25rem -0.25rem 0 0;
  border: 0;
  border-radius: inherit;
  background: transparent;
  color: var(--c-text-muted);
  cursor: pointer;
}
.notice-close:hover { color: var(--c-text); }
@media (pointer: coarse) {
  .notice-close { block-size: 2.75rem; inline-size: 2.75rem; margin: -0.5rem -0.5rem 0 0; }
}
@media (prefers-reduced-motion: no-preference) {
  .notice { animation: notice-in 240ms cubic-bezier(0.1, 0.9, 0.2, 1) both; }
}
@keyframes notice-in {
  from {
    opacity: 0;
    translate: 0 -0.5rem;
  }
}
</style>
