<script setup lang="ts">
// 根组件。普通网页直接是 App;Discord Activity 里先登录(拿 Bearer 令牌)再显示 App,
// 登录不了 / 令牌续不上(离开了语音频道)时显示原因和重试。
import { computed, onBeforeUnmount, onMounted, watch } from 'vue'
import App from './App.vue'
import { activity, embedded, renew, revokeOnExit } from './activity'
import { announce } from './composables/useAnnounce'
import { t } from './i18n'
import type { Key } from './i18n/en'

const KNOWN = ['not_in_voice_channel', 'not_a_member', 'guild_not_served', 'guild_required',
  'activity_disabled', 'authorize_cancelled', 'discord_auth_failed']

const message = computed(() => KNOWN.includes(activity.error)
  ? t(`act.err.${activity.error}` as Key)
  : t('act.err.other', { code: activity.error || '?' }))

// 错误卡片是 v-if 插进来的,卡片本身不一定会被读出,所以在这里播报一次
watch(() => activity.phase, (phase) => {
  if (phase === 'error') announce(`${t('act.failedTitle')}: ${message.value}`, { assertive: true })
})

function retry() {
  void renew()
}

onMounted(() => {
  if (!embedded) return
  void renew()
  window.addEventListener('pagehide', revokeOnExit)
})
onBeforeUnmount(() => window.removeEventListener('pagehide', revokeOnExit))
</script>

<template>
  <App v-if="!embedded || activity.phase === 'ready'" />
  <main v-else class="gate">
    <template v-if="activity.phase === 'error'">
      <h1>{{ t('act.failedTitle') }}</h1>
      <p>{{ message }}</p>
      <button type="button" class="btn btn-main" @click="retry">{{ t('act.retry') }}</button>
    </template>
    <p v-else>{{ t('act.connecting') }}</p>
  </main>
</template>

<style scoped>
.gate { display: grid; align-content: center; justify-items: start; gap: 12px; max-width: 30rem; min-height: 100%; margin: auto; padding: 24px; }
h1 { font-size: 1.625rem; font-weight: 700; line-height: 1.2; }
p { color: var(--soft); }
.btn { margin-top: 8px; }
</style>
