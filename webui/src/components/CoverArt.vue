<script setup lang="ts">
// 封面。没有图(或图取不到)时把歌名排在色块上。
// 大图到之前先用列表里已经有的小图垫着:切歌时封面从队列那一行飞过来,中途不会是空的。
import { computed, ref, watch } from 'vue'
import { thumbnailUrl } from '../api'
import AuthImg from './AuthImg.vue'

const props = withDefaults(defineProps<{
  title: string
  /** 队列、曲库里的歌:按编号取图 */
  item?: { id: string; has_thumbnail: boolean; artwork?: string } | null
  /** 或者直接给地址(搜索结果、歌单) */
  src?: string
  /** 左边那张和小窗:用高清图 */
  large?: boolean
  lazy?: boolean
}>(), { item: null, src: '', large: false, lazy: false })

const small = computed(() =>
  props.src || (props.item?.has_thumbnail
    ? thumbnailUrl(props.item.id, { small: true, version: props.item.artwork || undefined }) : ''))
const big = computed(() => props.large && props.item?.has_thumbnail
  ? thumbnailUrl(props.item.id, { version: props.item.artwork || 'pending' }) : '')
const failed = ref(false)
watch(small, () => { failed.value = false })
const bigReady = ref('')
</script>

<template>
  <span v-if="small && !failed" class="cv">
    <AuthImg :src="small" alt="" :loading="lazy ? 'lazy' : undefined" decoding="async" @error="failed = true" />
    <AuthImg
      v-if="big"
      :src="big"
      alt=""
      fetchpriority="high"
      :style="{ opacity: bigReady === big ? 1 : 0 }"
      @load="bigReady = big"
    />
  </span>
  <span v-else class="cv cv-none" aria-hidden="true"><b>{{ title }}</b></span>
</template>
