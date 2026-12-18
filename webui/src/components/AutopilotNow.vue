<script setup lang="ts">
// Autopilot 开着:哪一种、照哪句话、谁说的、现在怎么样(在挑、在放、卡住了要怎么办)
import { computed } from 'vue'
import { autopilot, startAutopilot } from '../composables/useAutopilot'
import { t } from '../i18n'
import FaceText from './FaceText.vue'
import WhoAsked from './WhoAsked.vue'

const vibe = computed(() => autopilot.value.vibe)
const line = computed(() => {
  const v = vibe.value
  if (v?.state === 'picking') return t('ap.picking')
  if (v?.state !== 'stuck') return t('queue.endAutoplay')
  if (v.error === 'nothing') return t('ap.nothing')
  if (v.error === 'limit') {
    return v.retry_after ? t('ap.limit', { min: Math.max(1, Math.ceil(v.retry_after / 60)) }) : t('ap.limitSoon')
  }
  return t('ap.unavailable')
})
</script>

<template>
  <div class="apn">
    <p class="apn-t"><Icon icon="infinity" />{{ vibe ? t('ap.vibe') : t('ap.plainName') }}</p>
    <p v-if="vibe" class="apn-v">
      <span class="apn-q">{{ t('ap.quoted', { text: vibe.prompt }) }}</span>
      <WhoAsked v-if="vibe.by" :name="vibe.by" :avatar="vibe.by_avatar" />
    </p>
    <p class="apn-s" :class="{ stuck: vibe?.state === 'stuck' }" role="status">
      <FaceText :text="line" />
      <button
        v-if="vibe?.state === 'stuck' && vibe.error === 'unavailable'"
        type="button"
        class="apn-retry"
        @click="startAutopilot(vibe.prompt)"
      >{{ t('common.retry') }}</button>
    </p>
  </div>
</template>
