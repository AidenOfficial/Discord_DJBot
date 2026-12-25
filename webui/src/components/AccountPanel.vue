<script setup lang="ts">
// 设置 → 我的:账号(显示名、Discord 绑定、登录退出)和这个面板自己的语言、深浅色。
import { computed, nextTick, ref, useId, watch } from 'vue'
import { createBindCode, fetchMe, saveAlias, unbindDiscord } from '../api'
import { useAccount } from '../composables/useAccount'
import { announce } from '../composables/useAnnounce'
import { useConfirm } from '../composables/useConfirm'
import { useGuilds } from '../composables/useGuilds'
import { usePolling } from '../composables/usePolling'
import { useTheme, type Theme } from '../composables/useTheme'
import { toast } from '../composables/useToast'
import { LOCALES, locale, setLocale, t, tParts } from '../i18n'
import type { Key } from '../i18n/en'
import WhoAsked from './WhoAsked.vue'

const { me, signedIn, loginHref, canSignOut, signOut } = useAccount()
const { reloadGuilds } = useGuilds()
const { confirm } = useConfirm()
const { theme, setTheme } = useTheme()
const uid = useId()

const SOURCE_LABEL: Record<string, Key> = {
  discord: 'me.src.discord',
  cloudflare: 'me.src.cloudflare',
  'cloudflare-jwt': 'me.src.cloudflareJwt',
  'web-user': 'me.src.webUser',
  anonymous: 'me.src.anonymous',
}
const signedInAs = computed(() => [
  me.value?.email || me.value?.identity,
  t('me.via', { source: t(SOURCE_LABEL[me.value?.source ?? 'anonymous'] ?? 'me.src.anonymous') }),
].filter(Boolean).join(t('common.comma')))

/** 点过的按钮被换掉了:焦点丢了就放到新出现的控件上 */
function keepFocus(next: () => HTMLElement | null | undefined) {
  void nextTick(() => {
    const on = document.activeElement
    if (!on || on === document.body) next()?.focus()
  })
}

// ---- 显示名 ----
const draft = ref('')
const aliasInput = ref<HTMLInputElement | null>(null)
const aliasError = ref('')
const saving = ref(false)
watch(() => me.value?.alias, (alias) => { draft.value = alias ?? '' }, { immediate: true })

async function save(alias: string) {
  if (saving.value) return
  saving.value = true
  aliasError.value = ''
  try {
    me.value = await saveAlias(alias)
    draft.value = me.value.alias
    toast(t(alias ? 'me.saved' : 'me.cleared'))
    keepFocus(() => aliasInput.value)
  } catch (e) {
    const reason = e instanceof Error ? e.message : ''
    aliasError.value = t(reason === 'taken' ? 'me.taken' : reason === 'invalid' ? 'me.invalid' : 'common.saveFailed')
    announce(aliasError.value, { assertive: true })
  } finally {
    saving.value = false
  }
}

// ---- Discord 绑定:生成一次性码,等用户在 Discord 里发 /bind ----
const bind = ref<{ code: string; command: string; expires_at: number } | null>(null)
const bindError = ref('')
const copyBtn = ref<HTMLButtonElement | null>(null)
const linkBtn = ref<HTMLButtonElement | null>(null)
const unlinkBtn = ref<HTMLButtonElement | null>(null)

function failBind(key: Key) {
  bindError.value = t(key)
  announce(bindError.value, { assertive: true })
}

// 切去 Discord 时这一页多半是隐藏的,那时不轮询;切回来立刻查一次,马上显示"已绑定"
async function checkBind() {
  if (!bind.value || Date.now() / 1000 > bind.value.expires_at) {
    bindPoller.stop()
    if (bind.value) failBind('me.codeExpired')
    bind.value = null
    keepFocus(() => linkBtn.value)
    return
  }
  try {
    const fresh = await fetchMe()
    if (!fresh.discord) return
    me.value = fresh
    bind.value = null
    bindPoller.stop()
    toast(t('me.linked', { name: fresh.discord.discord_name }))
    keepFocus(() => unlinkBtn.value)
    void reloadGuilds() // 绑定后能操作的服务器变了
  } catch { /* 下一轮再试 */ }
}
const bindPoller = usePolling(checkBind, 3000)

async function startBind() {
  bindError.value = ''
  try {
    bind.value = await createBindCode()
    keepFocus(() => copyBtn.value)
    bindPoller.start()
  } catch {
    failBind('me.codeFailed')
  }
}

async function copyCommand() {
  if (!bind.value) return
  try {
    await navigator.clipboard.writeText(bind.value.command)
    toast(t('me.copied'))
  } catch { /* 不支持剪贴板就手动抄,命令就在旁边 */ }
}

async function unlink() {
  if (!(await confirm({ message: t('me.confirmUnlink'), confirmLabel: t('me.unlink'), destructive: true }))) return
  try {
    me.value = await unbindDiscord()
  } catch {
    return failBind('common.failed')
  }
  toast(t('me.unlinked'))
  keepFocus(() => linkBtn.value)
  void reloadGuilds()
}

// ---- 语言、深浅色 ----
async function onLocale(e: Event) {
  const select = e.target as HTMLSelectElement
  if (await setLocale(select.value as typeof locale.value)) return
  // 语言包没取到:选项退回现在的语言
  select.value = locale.value
  toast(t('nav.loadFailed'), { error: true })
}
const THEMES: { key: Theme; label: Key }[] = [
  { key: 'auto', label: 'theme.auto' }, { key: 'light', label: 'theme.light' }, { key: 'dark', label: 'theme.dark' },
]
</script>

<template>
  <div class="block">
    <h2>{{ t('me.title') }}</h2>
    <template v-if="signedIn">
      <div class="set">
        <span class="whom"><WhoAsked :name="me!.display_name" :avatar="me!.discord_avatar" /><small class="hint">{{ signedInAs }}</small></span>
        <button v-if="canSignOut" type="button" class="btn" @click="signOut">{{ t('me.logout') }}</button>
      </div>
      <div class="set">
        <span>
          <label :for="`${uid}-alias`">{{ t('me.displayName') }}</label>
          <small :id="`${uid}-hint`" class="hint">{{ t('me.displayNameHint') }}</small>
          <small v-if="aliasError" :id="`${uid}-err`" class="oops">{{ aliasError }}</small>
        </span>
        <form @submit.prevent="save(draft.trim())">
          <input
            :id="`${uid}-alias`"
            ref="aliasInput"
            v-model="draft"
            class="inp"
            maxlength="24"
            autocomplete="nickname"
            :placeholder="me?.email?.split('@')[0] ?? t('me.aliasPlaceholder')"
            :aria-invalid="aliasError ? 'true' : undefined"
            :aria-describedby="aliasError ? `${uid}-err ${uid}-hint` : `${uid}-hint`"
            @input="aliasError = ''"
          >
          <button type="submit" class="btn btn-main" :aria-disabled="saving || undefined">{{ t('common.save') }}</button>
          <button v-if="me?.alias" type="button" class="btn" @click="save('')">{{ t('me.clear') }}</button>
        </form>
      </div>
      <div class="set">
        <span>
          {{ t('me.discord') }}
          <small v-if="me?.discord" class="hint">
            <template v-for="(p, i) in tParts('me.discordHint', { mylist: '/mylist', fav: '/fav' })" :key="i"><b v-if="p.param">{{ p.text }}</b><template v-else>{{ p.text }}</template></template>
          </small>
          <small v-else-if="bind" class="hint">{{ t('me.sendThis') }} {{ t('me.validFor') }}</small>
          <small v-if="bindError" class="oops">{{ bindError }}</small>
        </span>
        <span v-if="me?.discord" class="do"><b>{{ me.discord.discord_name }}</b><button ref="unlinkBtn" type="button" class="btn" @click="unlink">{{ t('me.unlink') }}</button></span>
        <span v-else-if="bind" class="do"><code>{{ bind.command }}</code><button ref="copyBtn" type="button" class="btn btn-main" @click="copyCommand"><Icon icon="copy" />{{ t('me.copy') }}</button></span>
        <button v-else ref="linkBtn" type="button" class="btn" @click="startBind">{{ t('me.link') }}</button>
      </div>
    </template>
    <template v-else>
      <p><b>{{ t('me.guestTitle') }}</b></p>
      <p v-if="!loginHref" class="hint">{{ t('me.guestHint') }}</p>
    </template>
    <div v-if="loginHref" class="acts"><a class="btn btn-main" :href="loginHref">{{ t('me.loginDiscord') }}</a></div>
  </div>

  <div class="block">
    <h2>{{ t('set.panel') }}</h2>
    <label class="set">
      <span>{{ t('lang.title') }}</span>
      <select class="inp" :value="locale" @change="onLocale">
        <option v-for="l in LOCALES" :key="l.code" :value="l.code" :lang="l.code">{{ l.label }}</option>
      </select>
    </label>
    <div class="set">
      <span :id="`${uid}-theme`">{{ t('set.look') }}</span>
      <div class="seg" role="group" :aria-labelledby="`${uid}-theme`">
        <button v-for="x in THEMES" :key="x.key" type="button" :aria-pressed="theme === x.key" @click="setTheme(x.key)">{{ t(x.label) }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.set { flex-wrap: wrap; }
.set > :first-child { flex: 1 1 240px; }
form, .do { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.whom { display: grid; gap: 4px; }
code { padding: 6px 10px; border-radius: var(--btn-r); background: var(--raised); font-family: inherit; font-weight: 600; user-select: all; }
small.oops { display: block; }
</style>
