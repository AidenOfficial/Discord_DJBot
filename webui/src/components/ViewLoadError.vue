<script lang="ts">
import type { InjectionKey } from 'vue'

/** App.vue provides this: rebuilds the failed page component so the chunk is requested again. */
export const RETRY_VIEW: InjectionKey<() => void> = Symbol('retryView')
</script>

<script setup lang="ts">
import { inject, onMounted } from 'vue'
import { announce } from '../composables/useAnnounce'
import { t } from '../i18n'

// Shown when a page's code chunk fails to load: offline, or the bot was redeployed
// and the old chunk names are gone (then only a reload helps).
// defineAsyncComponent passes the load error as a prop; declared so it does not fall
// through as an `error="..."` attribute (with the chunk URL) on the root element
defineProps<{ error?: unknown }>()

const reload = () => location.reload()
const retry = inject(RETRY_VIEW, reload)

onMounted(() => announce(t('nav.loadFailed'), { assertive: true }))
</script>

<template>
  <section class="page">
    <p>{{ t('nav.loadFailed') }}</p>
    <div class="acts">
      <button type="button" class="btn btn-main" @click="retry">{{ t('common.retry') }}</button>
      <button type="button" class="btn" @click="reload">{{ t('nav.reload') }}</button>
    </div>
  </section>
</template>
