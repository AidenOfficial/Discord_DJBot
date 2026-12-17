<script setup lang="ts">
// 一个人:Discord 头像 + 名字。没有头像(没绑定 Discord、没设、取不到)时用名字的第一个字。
// 自动播放挑的歌没有点歌人,用和"自动播放"按钮一样的图标。不知道是谁(name 是空的)时只占着位置。
import { computed, ref, watch } from 'vue'
import { AUTOPLAY } from '../composables/useNow'
import { t } from '../i18n'
import AuthImg from './AuthImg.vue'

const props = defineProps<{ name: string; avatar?: string | null }>()
const initial = computed(() => [...props.name.trim()][0]?.toUpperCase() ?? '')
const failed = ref(false)
watch(() => props.avatar, () => { failed.value = false })
</script>

<template>
  <span class="who">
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
      /></span><span class="who-n">{{ name }}</span>
    </template>
  </span>
</template>
