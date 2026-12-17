<script setup lang="ts">
// 一个人:Discord 头像 + 名字。没有头像(没绑定 Discord、没设、取不到)时用名字的第一个字。
// 自动播放挑的歌写第一次点它的人;不知道是谁时用和"自动播放"按钮一样的图标。name 是空的时只占着位置。
import { computed, ref, watch } from 'vue'
import { AUTOPLAY, firstBy } from '../composables/useNow'
import { t } from '../i18n'
import AuthImg from './AuthImg.vue'

/** firstAt:他第一次点这首歌的时间(unix 秒)。有它时,提示和读屏说清楚是"第一次点",不是这次点的 */
const props = defineProps<{ name: string; avatar?: string | null; firstAt?: number | null }>()
const initial = computed(() => [...props.name.trim()][0]?.toUpperCase() ?? '')
const first = computed(() => (props.firstAt ? firstBy(props.name, props.firstAt) : undefined))
const failed = ref(false)
watch(() => props.avatar, () => { failed.value = false })
</script>

<template>
  <span class="who" :title="first">
    <template v-if="name === AUTOPLAY">
      <Icon class="who-auto" icon="infinity" /><span class="who-n">{{ t('queue.auto') }}</span>
    </template>
    <template v-else-if="initial">
      <span class="ava" aria-hidden="true">{{ initial }}<AuthImg
        v-if="avatar && !failed"
        :src="avatar"
        alt=""
        referrerpolicy="no-referrer"
        @error="failed = true"
      /></span><span class="who-n" :aria-hidden="first ? true : undefined">{{ name }}</span>
      <span v-if="first" class="visually-hidden">{{ first }}</span>
    </template>
  </span>
</template>
