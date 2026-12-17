<script setup lang="ts">
// 列表里的一首歌(搜索、曲库、歌单共用):封面、歌名、时长、"点歌",其余的事收进菜单。
// 监听了 @menu 才有菜单按钮;draggable、data-* 这些直接落在 <li> 上。默认插槽:跟在歌手后面的(曲库里是谁点的)。
import { ref } from 'vue'
import { formatTime } from '../composables/useStatus'
import { toast } from '../composables/useToast'
import { t } from '../i18n'
import CoverArt from './CoverArt.vue'

const props = defineProps<{
  title: string
  sub?: string
  duration?: number
  /** 封面地址;没有就把歌名排在色块上 */
  cover?: string
  add: () => Promise<unknown>
  /** 加过以后按钮停在"已加入",不再能点(搜索结果) */
  once?: boolean
  onMenu?: (e: MouseEvent) => void
}>()

const state = ref<'' | 'busy' | 'done'>('')
async function onAdd() {
  if (state.value) return
  state.value = 'busy'
  try {
    await props.add()
    state.value = 'done'
    toast(t('search.queuedTitle', { title: props.title }))
    if (!props.once) setTimeout(() => { state.value = '' }, 2000)
  } catch {
    state.value = ''
    toast(t('search.queueFailed', { title: props.title }), { error: true })
  }
}
</script>

<template>
  <li class="row">
    <CoverArt class="cv-s" :title="title" :src="cover" lazy />
    <span class="row-main">
      <span class="row-t" :title="title">{{ title }}</span>
      <span v-if="$slots.default" class="row-by"><span v-if="sub" class="row-s">{{ sub }}</span><slot /></span>
      <span v-else-if="sub" class="row-s">{{ sub }}</span>
    </span>
    <span class="row-d">{{ duration ? formatTime(duration) : '' }}</span>
    <!-- aria-disabled,不是 disabled:点完焦点还留在按钮上 -->
    <button
      type="button"
      class="row-add"
      :aria-label="t('common.itemAction', { action: t(state === 'done' ? 'common.queued' : 'common.queue'), title })"
      :aria-disabled="state ? 'true' : undefined"
      @click="onAdd"
    ><Icon :icon="state === 'done' ? 'check' : 'plus'" /><span>{{ t(state === 'done' ? 'common.queued' : 'common.queue') }}</span></button>
    <button
      v-if="onMenu"
      type="button"
      class="row-ic"
      :title="t('common.more')"
      :aria-label="t('common.itemAction', { action: t('common.more'), title })"
      aria-haspopup="menu"
      @click="onMenu"
    ><Icon icon="ellipsis" /></button>
  </li>
</template>
