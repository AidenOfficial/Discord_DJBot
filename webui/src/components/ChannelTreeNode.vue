<script setup lang="ts">
// 递归列出服务器 → 分类 → 语音频道。只有 bot 能进的语音频道才有"移到这里 / 设为默认"。
import { computed } from 'vue'
import type { ChannelNode } from '../api'
import { t } from '../i18n'
import WhoAsked from './WhoAsked.vue'

const props = defineProps<{
  node: ChannelNode
  currentId: string | null
  defaultId: string | null
  busy: boolean
  /** 能改这个服务器的频道设置:不能的话不显示"设为默认" */
  canSetDefault: boolean
}>()
const emit = defineEmits<{ move: [id: string]; setDefault: [id: string] }>()

const isHere = computed(() => props.node.id === props.currentId)
const isDefault = computed(() => props.node.id === props.defaultId)
const isVoice = computed(() => props.node.kind === 'voice' || props.node.kind === 'stage')
const canUse = computed(() => props.node.kind === 'voice' && props.node.joinable)
const icon = computed(() => ({
  guild: 'server', category: 'folder', voice: 'volume-high', stage: 'microphone',
}[props.node.kind] ?? 'hashtag'))
const marks = computed(() => [
  isDefault.value && { text: t('ch.default'), title: t('ch.defaultTitle') },
  props.node.afk && { text: t('ch.afk'), title: t('ch.afkTitle') },
  isVoice.value && !props.node.joinable && (props.node.kind === 'stage'
    ? { text: t('ch.stage'), title: t('ch.stageTitle') }
    : { text: t('ch.noAccess'), title: t('ch.noAccessTitle') }),
].filter((x) => !!x))
</script>

<template>
  <li>
    <div class="node" :class="{ here: isHere, voice: isVoice }" :aria-current="isHere ? 'true' : undefined">
      <span class="name"><Icon :icon="icon" /><span>{{ node.name }}</span></span>
      <small v-for="m in marks" :key="m.text" class="hint" :title="m.title">{{ m.text }}</small>
      <span v-if="canUse" class="do">
        <!-- 名字带上频道名,读屏在一串"移到这里"里能分清是哪个 -->
        <button
          v-if="!isHere"
          type="button"
          class="btn"
          :disabled="busy"
          :title="t('ch.moveTitle')"
          :aria-label="t('common.itemAction', { action: t('ch.move'), title: node.name })"
          @click="emit('move', node.id)"
        >{{ t('ch.move') }}</button>
        <button
          v-if="canSetDefault && !isDefault"
          type="button"
          class="btn"
          :disabled="busy"
          :title="t('ch.setDefaultTitle')"
          :aria-label="t('common.itemAction', { action: t('ch.setDefault'), title: node.name })"
          @click="emit('setDefault', node.id)"
        >{{ t('ch.setDefault') }}</button>
      </span>
      <ul v-if="node.users.length" role="list" class="people">
        <li v-for="u in node.users" :key="u.session" :class="{ bot: u.is_bot }">
          <WhoAsked :name="u.name" :avatar="u.avatar" />
          <Icon v-if="u.deafened" icon="ear-deaf" :title="t('ch.deafened')" />
          <Icon v-else-if="u.muted" icon="microphone-slash" :title="t('ch.mutedTitle')" />
        </li>
      </ul>
    </div>
    <ul v-if="node.children.length" role="list" class="sub">
      <ChannelTreeNode
        v-for="child in node.children"
        :key="child.id"
        :node="child"
        :current-id="currentId"
        :default-id="defaultId"
        :busy="busy"
        :can-set-default="canSetDefault"
        @move="(id: string) => emit('move', id)"
        @set-default="(id: string) => emit('setDefault', id)"
      />
    </ul>
  </li>
</template>

<style scoped>
.node { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; min-height: 44px; margin-inline: -12px; padding: 4px 12px; border-radius: 6px; color: var(--soft); }
.voice { color: var(--ink); }
.here { background: var(--raised); }
.here .name { font-weight: 700; }
.name { display: flex; flex: 1; align-items: center; gap: 10px; min-width: 120px; }
.name > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.name svg { width: 1.1em; color: var(--soft); }
.do { display: flex; gap: 6px; }
.here .btn { background: var(--bg); }
.people { display: flex; flex-wrap: wrap; gap: 4px 16px; width: 100%; padding: 2px 0 8px 27px; font-size: .875rem; }
.people li { display: flex; align-items: center; gap: 6px; min-width: 0; }
.people svg, .bot { color: var(--soft); }
.sub .sub { padding-inline-start: 18px; }
</style>
