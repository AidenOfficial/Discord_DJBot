<script setup lang="ts">
// 设置 → 服务器:只有能管理这个服务器的人看得到(父组件按 can_manage 决定显示)。
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  addGuildBan, fetchGuildBans, fetchGuildSettings, removeGuildBan, saveGuildSettings,
  type BanKind, type GuildBans, type GuildSettings,
} from '../api'
import { announce } from '../composables/useAnnounce'
import { toast } from '../composables/useToast'
import { selectedGuild } from '../guild'
import { t, timeAgo } from '../i18n'
import type { Key } from '../i18n/en'

const settings = ref<GuildSettings | null>(null)
const bans = ref<GuildBans | null>(null)
const error = ref('')
const busy = ref(false)

const announceDraft = ref('')
const announceError = ref('')
const volumeDraft = ref(100)
const banDraft = ref<Record<BanKind, { value: string; note: string }>>({
  user_ban: { value: '', note: '' },
  url_ban: { value: '', note: '' },
})

function applySettings(s: GuildSettings) {
  settings.value = s
  announceDraft.value = s.announce_channel ?? ''
  // 还有没存完的音量:滑块别跳回去
  if (!volumeTimer && !volumeSending) volumeDraft.value = s.max_volume
}

async function reload() {
  const guild = selectedGuild.value
  try {
    const [s, b] = await Promise.all([fetchGuildSettings(), fetchGuildBans()])
    if (guild !== selectedGuild.value) return
    applySettings(s)
    bans.value = b
    error.value = ''
  } catch {
    if (guild !== selectedGuild.value) return
    error.value = t('adm.loadFailed')
    announce(error.value, { assertive: true })
  }
}

onMounted(reload)
watch(selectedGuild, () => {
  // 排着队要存的音量是上一个服务器的
  clearTimeout(volumeTimer)
  volumeTimer = undefined
  volumeSeq++
  volumeSending = 0
  settings.value = null
  bans.value = null
  void reload()
})

/** 存的时候按钮先不能点;没存成提示 failed */
async function saving(work: () => Promise<void>, failed: Key = 'common.saveFailed') {
  busy.value = true
  try {
    await work()
  } catch {
    toast(t(failed), { error: true })
  } finally {
    busy.value = false
  }
}

function onAnnounceInvalid() {
  announceError.value = t('adm.invalidChannel')
  announce(announceError.value, { assertive: true })
}

function saveAnnounce() {
  const value = announceDraft.value.trim()
  // 平时 pattern 属性会先拦住;这里防粘贴进来的空格之类
  if (value && !/^\d{1,20}$/.test(value)) return onAnnounceInvalid()
  announceError.value = ''
  void saving(async () => {
    applySettings(await saveGuildSettings({ announce_channel: value || null }))
    toast(t('adm.announceSaved'))
  })
}

// 按方向键每一格都会触发 change:等停下来再存。滑块一直能动,禁用会丢焦点
let volumeTimer: ReturnType<typeof setTimeout> | undefined
let volumeSeq = 0
let volumeSending = 0 // 正在存的那次的序号,没有是 0
function queueVolume() {
  clearTimeout(volumeTimer)
  volumeTimer = setTimeout(saveVolume, 400)
}
onBeforeUnmount(() => clearTimeout(volumeTimer))

async function saveVolume() {
  volumeTimer = undefined
  const n = Math.max(0, Math.min(100, Math.round(Number(volumeDraft.value) || 0)))
  const mySeq = ++volumeSeq
  volumeSending = mySeq
  try {
    const s = await saveGuildSettings({ max_volume: n })
    // 更新的值已经在路上:滑块由那一次决定
    if (mySeq !== volumeSeq || volumeTimer) return
    settings.value = s
    volumeDraft.value = s.max_volume
    toast(t('adm.maxVolumeSaved', { n }))
  } catch {
    if (mySeq !== volumeSeq || volumeTimer) return
    toast(t('common.saveFailed'), { error: true })
    if (settings.value) volumeDraft.value = settings.value.max_volume
  } finally {
    if (volumeSending === mySeq) volumeSending = 0
  }
}

function saveScope(e: Event) {
  const box = e.target as HTMLInputElement
  const whole = box.checked
  void saving(async () => {
    applySettings(await saveGuildSettings({ library_scope: whole ? 'all' : 'guild' }))
    toast(t(whole ? 'adm.libraryAllSaved' : 'adm.libraryGuildSaved'))
  }).then(() => { box.checked = settings.value?.library_scope === 'all' })
}

function ban(kind: BanKind) {
  const { value, note } = banDraft.value[kind]
  if (!value.trim()) return
  void saving(async () => {
    bans.value = await addGuildBan(kind, value.trim(), note.trim())
    banDraft.value[kind] = { value: '', note: '' }
    toast(t('common.saved'))
  }, 'adm.invalid')
}

const unban = (kind: BanKind, value: string) => saving(async () => {
  bans.value = await removeGuildBan(kind, value)
})

const BAN_SECTIONS: { kind: BanKind; title: Key; empty: Key; placeholder: Key }[] = [
  { kind: 'user_ban', title: 'adm.userBans', empty: 'adm.noUsers', placeholder: 'adm.userPlaceholder' },
  { kind: 'url_ban', title: 'adm.urlBans', empty: 'adm.noUrls', placeholder: 'adm.urlPlaceholder' },
]

/** 备注在后端已经转义过(和聊天命令存的一样),显示前还原 */
function unescape(s: string) {
  const el = document.createElement('textarea')
  el.innerHTML = s
  return el.value
}
</script>

<template>
  <div v-if="error || !settings || !bans" class="block">
    <p v-if="error" class="oops">{{ error }}</p>
    <p v-else class="hint">{{ t('common.loading') }}</p>
  </div>
  <template v-else>
    <div class="block">
      <h2>{{ t('set.tabServer') }}</h2>
      <div class="set">
        <span>
          <label for="announce-channel">{{ t('adm.announce') }}</label>
          <small id="announce-hint" class="hint">{{ t('adm.announceHint') }}</small>
          <small v-if="announceError" id="announce-error" class="oops">{{ announceError }}</small>
        </span>
        <form @submit.prevent="saveAnnounce">
          <select v-if="settings.text_channels.length" id="announce-channel" v-model="announceDraft" class="inp" aria-describedby="announce-hint">
            <option value="">{{ t('adm.announceAuto') }}</option>
            <option v-for="c in settings.text_channels" :key="c.id" :value="c.id"># {{ c.name }}</option>
          </select>
          <input
            v-else
            id="announce-channel"
            v-model="announceDraft"
            class="inp"
            inputmode="numeric"
            pattern="\s*\d{1,20}\s*"
            autocomplete="off"
            autocorrect="off"
            autocapitalize="none"
            spellcheck="false"
            :placeholder="t('adm.announceAuto')"
            :aria-label="t('adm.announcePlaceholder')"
            :aria-invalid="announceError ? 'true' : undefined"
            :aria-describedby="announceError ? 'announce-error announce-hint' : 'announce-hint'"
            @invalid="onAnnounceInvalid"
            @input="announceError = ''"
          >
          <button type="submit" class="btn btn-main" :disabled="busy">{{ t('common.save') }}</button>
        </form>
      </div>
      <div class="set">
        <span>
          <label for="max-volume">{{ t('adm.maxVolume') }}</label>
          <small id="max-volume-hint" class="hint">{{ t('adm.maxVolumeHint', { n: settings.default_max_volume }) }}</small>
        </span>
        <span class="vol">
          <input
            id="max-volume"
            v-model.number="volumeDraft"
            type="range"
            class="slider"
            min="0"
            max="100"
            step="1"
            :style="{ '--pct': `${volumeDraft}%` }"
            :aria-valuetext="`${volumeDraft}%`"
            aria-describedby="max-volume-hint"
            @change="queueVolume"
          >
          <output for="max-volume">{{ volumeDraft }}%</output>
        </span>
      </div>
      <label class="set">
        <span>{{ t('adm.libraryAll') }}<small class="hint">{{ t('adm.libraryHint') }}</small></span>
        <input type="checkbox" role="switch" class="switch" :checked="settings.library_scope === 'all'" :disabled="busy" @change="saveScope">
      </label>
    </div>

    <div v-for="sec in BAN_SECTIONS" :key="sec.kind" class="block">
      <h2>{{ t(sec.title) }}</h2>
      <p class="hint">{{ t('adm.bansHint') }}</p>
      <ul v-if="bans[sec.kind].length" role="list">
        <li v-for="r in bans[sec.kind]" :key="r.value" class="set">
          <span class="who-ban">
            <span :title="r.value">{{ r.value }}</span>
            <small class="hint">{{ [r.note && unescape(r.note), timeAgo(r.created_at)].filter(Boolean).join(t('common.comma')) }}</small>
          </span>
          <button type="button" class="btn" :disabled="busy" :aria-label="t('common.itemAction', { action: t('adm.unban'), title: r.value })" @click="unban(sec.kind, r.value)">{{ t('adm.unban') }}</button>
        </li>
      </ul>
      <p v-else class="hint">{{ t(sec.empty) }}</p>
      <form @submit.prevent="ban(sec.kind)">
        <input
          v-model="banDraft[sec.kind].value"
          class="inp wide"
          :type="sec.kind === 'user_ban' ? 'text' : 'url'"
          required
          :placeholder="t(sec.placeholder)"
          :aria-label="t(sec.placeholder)"
          :inputmode="sec.kind === 'user_ban' ? 'numeric' : 'url'"
          autocomplete="off"
          autocorrect="off"
          autocapitalize="none"
          spellcheck="false"
        >
        <input v-model="banDraft[sec.kind].note" class="inp" maxlength="100" :placeholder="t('adm.notePlaceholder')" :aria-label="t('adm.notePlaceholder')">
        <button type="submit" class="btn" :disabled="busy">{{ t('adm.ban') }}</button>
      </form>
    </div>
  </template>
</template>

<style scoped>
div.set { flex-wrap: wrap; }
div.set > :first-child { flex: 1 1 260px; }
form { display: flex; flex-wrap: wrap; gap: 8px; min-width: 0; }
.block > form { margin-top: 10px; }
.inp { min-width: 0; }
.wide { flex: 1 1 200px; }
.vol { display: flex; flex: 0 1 260px; align-items: center; gap: 12px; }
.vol .slider { flex: 1; min-width: 0; }
.vol output { width: 3em; text-align: end; font-variant-numeric: tabular-nums; }
.who-ban > span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
