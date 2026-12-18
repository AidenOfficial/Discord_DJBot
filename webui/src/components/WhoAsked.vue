<script setup lang="ts">
// 一个人:Discord 头像 + 名字。没有头像(没绑定 Discord、没设、取不到)时用名字的第一个字。
// Autopilot 挑的歌写第一次点它的人;不知道是谁时用和 Autopilot 按钮一样的图标。name 是空的时只占着位置。
// auto:这首是 Autopilot 照这个人说的那句话挑的,头像角上挂一个 ∞,名字一栏不因此变宽。
import { computed, ref, watch } from 'vue'
import { AUTOPLAY, firstBy } from '../composables/useNow'
import { t } from '../i18n'
import AuthImg from './AuthImg.vue'

/** firstAt:他第一次点这首歌的时间(unix 秒)。有它时,提示和读屏说清楚是"第一次点",不是这次点的 */
const props = defineProps<{ name: string; avatar?: string | null; firstAt?: number | null; auto?: boolean }>()
const initial = computed(() => [...props.name.trim()][0]?.toUpperCase() ?? '')
const tip = computed(() => {
  if (props.auto) return t('queue.autoFor', { name: props.name })
  return props.firstAt ? firstBy(props.name, props.firstAt) : undefined
})
const failed = ref(false)
watch(() => props.avatar, () => { failed.value = false })
</script>

<template>
  <span v-if="name === AUTOPLAY" class="who who-ap" :title="t('queue.autoPick')">
    <Icon class="who-auto" icon="infinity" /><span class="who-n">{{ t('queue.auto') }}</span>
  </span>
  <span v-else class="who" :title="tip">
    <template v-if="initial">
      <span class="ava" aria-hidden="true">{{ initial }}<AuthImg
        v-if="avatar && !failed"
        :src="avatar"
        alt=""
        referrerpolicy="no-referrer"
        @error="failed = true"
      /></span><Icon v-if="auto" class="who-mark" icon="infinity" /><span class="who-n" :aria-hidden="tip ? true : undefined">{{ name }}</span>
      <span v-if="tip" class="visually-hidden">{{ tip }}</span>
    </template>
  </span>
</template>
