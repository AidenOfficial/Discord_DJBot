<script setup lang="ts">
// 在 Discord 里缩成小窗时只显示这一块:封面、歌名、正在唱的歌词、一条细进度。
// 小窗点不进去,所以没有按钮。什么时候露出来由 shell.css 按窗口高度决定。
import { computed } from 'vue'
import { useNow } from '../composables/useNow'
import { useSyncedLyrics } from '../composables/useSyncedLyrics'
import { vProgress } from '../progress'
import CoverArt from './CoverArt.vue'

const { current, title, artist } = useNow()
const { lines, active } = useSyncedLyrics(current)
/** 正在唱的一句;第一句之前就是第一句 */
const line = computed(() => lines.value[Math.max(0, active.value)]?.[1] || (lines.value.length ? '♪' : ''))
</script>

<template>
  <!-- 按 uid 做 key:切歌时旧的整块换下来,motion/glide.ts 把它推走 -->
  <div :key="current?.uid" class="mini" :class="{ sings: line }">
    <CoverArt v-if="current" :item="current" :title="title" large />
    <div class="mini-b">
      <p class="mini-t">{{ title }}</p>
      <p v-if="current" class="mini-s">{{ artist }}</p>
      <p v-if="line" class="mini-l">{{ line }}</p>
      <div v-if="current?.duration" v-progress class="mini-p" />
    </div>
  </div>
</template>
