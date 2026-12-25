<script setup lang="ts">
// 一个人:Discord 头像 + 名字。没有头像(没绑定 Discord、没设、取不到)时用名字的第一个字。name 是空的时只占着位置。
// auto:这首是 Autopilot 自己挑的,头像角上挂一个 ∞,名字一栏不因此变宽;说不出和谁有关(name 空着)时
// 整个换成和 Autopilot 按钮一样的图标。队列里的歌没挂 ∞,就是这个人这次点的。
import { computed, ref, watch } from 'vue'
import { askedTip, type Asker } from '../composables/useNow'
import { t } from '../i18n'
import AuthImg from './AuthImg.vue'

const props = defineProps<Asker>()
const initial = computed(() => [...props.name.trim()][0]?.toUpperCase() ?? '')
const tip = computed(() => askedTip(props))
const failed = ref(false)
watch(() => props.avatar, () => { failed.value = false })
</script>

<template>
  <span v-if="auto && !name" class="who who-ap" :title="tip">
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
