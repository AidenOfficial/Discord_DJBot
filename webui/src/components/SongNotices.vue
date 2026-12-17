<script lang="ts">
// 已经弹过的编号。放在模块里:组件重新挂载时,关掉的提醒不再弹第二次
const seen = new Set<number>()
</script>

<script setup lang="ts">
// 点的歌放不了时的提醒(状态轮询里的 notices)。
// 看得见的文字在这里,读屏由 announce() 念一次,所以这里不加 role="alert"。
import { onBeforeUnmount, ref, watch } from 'vue'
import type { SongNotice } from '../api'
import { announce } from '../composables/useAnnounce'
import { useStatus } from '../composables/useStatus'
import { selectedGuild } from '../guild'
import { t } from '../i18n'
import { en, type Key } from '../i18n/en'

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

watch(() => status.value?.notices, (notices) => {
  const fresh = (notices ?? []).filter((n) => !seen.has(n.id))
  if (!fresh.length) return
  for (const n of fresh) seen.add(n.id)
  shown.value = [...shown.value, ...fresh].slice(-MAX_SHOWN)
  release()
  announce(fresh.map((n) => `${t('notice.heading')}: ${n.title}. ${reasonOf(n)}`).join(' '), { assertive: true })
}, { immediate: true })

// 换了服务器:别的服务器的提醒不留在屏幕上。
// 第一次打开时从"没指定"变成默认服务器不算换(同 useStatus),不然刚弹出来的提醒会消失,也不会再弹
watch(selectedGuild, (_, was) => {
  if (!was) return
  hold()
  shown.value = []
})
onBeforeUnmount(hold)
</script>

<template>
  <div
    v-for="n in shown"
    :key="n.id"
    class="alert"
    role="group"
    :aria-label="t('notice.label')"
    @pointerenter="hold"
    @pointerleave="release"
    @focusin="hold"
    @focusout="release"
  >
    <Icon icon="triangle-exclamation" />
    <div>
      <!-- 歌名可能很长:单独一行截断,"放不了"和原因始终看得全 -->
      <p><b>{{ t('notice.heading') }}</b></p>
      <p class="truncate" :title="n.title">{{ n.title }}</p>
      <p class="hint">{{ reasonOf(n) }}</p>
    </div>
    <button type="button" class="row-ic" :aria-label="`${t('common.dismiss')}: ${n.title}`" @click="dismiss(n.id)"><Icon icon="xmark" /></button>
  </div>
</template>
