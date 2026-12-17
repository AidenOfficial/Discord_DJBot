<script setup lang="ts">
// 设置:我的(账号、语言、深浅色)、频道(bot 待在哪、没人时怎么办)、服务器(管理员)。
import { computed, ref, watch } from 'vue'
import {
  fetchChannels, joinChannel, leaveChannel, saveChannelSettings, type ChannelNode, type ChannelOverview,
  type FollowMode,
} from '../api'
import { announce } from '../composables/useAnnounce'
import { useGuilds } from '../composables/useGuilds'
import { usePolling } from '../composables/usePolling'
import { settingsTab, type SettingsTab } from '../composables/useSettingsTab'
import { toast } from '../composables/useToast'
import { selectedGuild } from '../guild'
import { t, tParts } from '../i18n'
import type { Key } from '../i18n/en'
import { swap } from '../motion/turn'
import AccountPanel from './AccountPanel.vue'
import ChannelTreeNode from './ChannelTreeNode.vue'
import GuildAdminPanel from './GuildAdminPanel.vue'

const { canManage } = useGuilds()
// 服务器管理只给能管理当前服务器的人
const tabs = computed<SettingsTab[]>(() => ['me', 'channel', ...(canManage.value ? ['server' as const] : [])])
const activeTab = computed<SettingsTab>(() => (tabs.value.includes(settingsTab.value) ? settingsTab.value : 'channel'))
const TAB_LABEL: Record<SettingsTab, Key> = { me: 'set.tabMe', channel: 'set.tabChannel', server: 'set.tabServer' }
// 顶栏的头像也能换到"我的",所以看的是哪一组变了,不是哪个按钮点了。这时页面上还是旧的一组
const pageEl = ref<HTMLElement | null>(null)
watch(activeTab, () => { void swap(pageEl.value, () => {}) })

const data = ref<ChannelOverview | null>(null)
const error = ref('')
const busy = ref(false)
// 改了就存的控件在保存时不禁用(禁用会丢焦点),所以保存可能重叠:只认最后一次的结果,
// 和保存撞在一起的轮询结果丢掉。
let applySeq = 0
const inFlight = new Set<number>()

async function reload(background = false) {
  const guild = selectedGuild.value
  const seqAtStart = applySeq
  try {
    const fresh = await fetchChannels({ background })
    if (guild !== selectedGuild.value) return // 途中换了服务器
    if (inFlight.size || seqAtStart !== applySeq) return
    data.value = fresh
    error.value = ''
  } catch {
    if (guild !== selectedGuild.value) return
    // 几秒轮询一次:刚出错时念一遍就够
    if (!error.value) announce(t('set.readFailed'), { assertive: true })
    error.value = t('set.readFailed')
  }
}

watch(selectedGuild, () => {
  // 还在路上的保存是上一个服务器的
  applySeq++
  inFlight.clear()
  busy.value = false
  data.value = null
  error.value = ''
  void reload()
})

/** 不能改这个服务器的频道设置(只能移动 / 离开) */
const locked = computed(() => data.value?.can_edit_settings === false)

// 频道里的人随时在变:只在"频道"这一组打开、页面可见时轮询
const poller = usePolling(() => reload(true), 4000)
watch(activeTab, (next) => {
  if (next === 'channel') {
    void reload()
    poller.start()
  } else {
    poller.stop()
  }
}, { immediate: true })

function findPath(node: ChannelNode | null, id: string | null): string {
  if (!node || id === null) return ''
  if (node.id === id) return node.path.length ? node.path.join(' / ') : node.name
  for (const c of node.children) {
    const p = findPath(c, id)
    if (p) return p
  }
  return ''
}
const currentName = computed(() => findPath(data.value?.tree ?? null, data.value?.current_channel_id ?? null))
const defaultName = computed(() => {
  const s = data.value?.settings
  if (!s) return ''
  if (s.default_channel_id === null) return s.default_path.length ? t('set.notFound', { path: s.default_path.join(' / ') }) : ''
  return findPath(data.value?.tree ?? null, s.default_channel_id)
})

async function apply(promise: Promise<ChannelOverview>, msg: string) {
  const mySeq = ++applySeq
  inFlight.add(mySeq)
  busy.value = true
  try {
    const fresh = await promise
    if (mySeq === applySeq) data.value = fresh
    else if (!inFlight.has(mySeq)) return // 途中换了服务器
    toast(msg)
  } catch {
    if (!inFlight.has(mySeq)) return
    toast(t('common.saveFailed'), { error: true })
    if (mySeq === applySeq) {
      inFlight.delete(mySeq)
      void reload() // 控件退回服务器上的值
    }
  } finally {
    inFlight.delete(mySeq)
    busy.value = inFlight.size > 0
  }
}
type Patch = Parameters<typeof saveChannelSettings>[0]
const save = (body: Patch, msg = t('common.saved')) => void apply(saveChannelSettings(body), msg)
const checked = (e: Event) => (e.target as HTMLInputElement).checked

function setFollow(mode: FollowMode) {
  const body: Patch = { follow: mode }
  // 切到"跟随某人"时,默认选第一个在线的人
  if (mode === 'user' && !data.value?.settings.follow_user && data.value?.online_users.length) {
    body.follow_user = data.value.online_users[0]
  }
  save(body, t('set.followSaved'))
}

// 跟随对象离线时也保留在下拉里,免得一刷新就被换掉
const followChoices = computed(() => {
  const list = [...(data.value?.online_users ?? [])]
  const cur = data.value?.settings.follow_user
  if (cur && !list.includes(cur)) list.unshift(cur)
  return list
})

function minutesOf(e: Event) {
  const input = e.target as HTMLInputElement
  const minutes = Math.max(0, Math.min(1440, Math.round(Number(input.value) || 0)))
  input.value = String(minutes)
  return minutes
}
function onIdleMinutes(e: Event) {
  const n = minutesOf(e)
  save({ idle_pause_minutes: n }, n ? t('set.idleSaved', { n }) : t('set.idleOff'))
}
function onLeaveMinutes(e: Event) {
  const n = minutesOf(e)
  save({ idle_leave_minutes: n }, n ? t('set.leaveSaved', { n }) : t('set.leaveOff'))
}

const MODES: { key: FollowMode; label: Key; hint: Key }[] = [
  { key: 'off', label: 'set.offLabel', hint: 'set.offHint' },
  { key: 'auto', label: 'set.autoLabel', hint: 'set.autoHint' },
  { key: 'user', label: 'set.userLabel', hint: 'set.userHint' },
]
const modeHint = computed(() => {
  const m = MODES.find((x) => x.key === data.value?.settings.follow)
  return m ? t(m.hint) : ''
})
</script>

<template>
  <section ref="pageEl" class="page p-set">
    <h1 data-stay>{{ t('set.title') }}</h1>
    <div data-stay class="seg" role="group" :aria-label="t('set.sections')">
      <button v-for="tb in tabs" :key="tb" type="button" :aria-pressed="tb === activeTab" @click="settingsTab = tb">{{ t(TAB_LABEL[tb]) }}</button>
    </div>

    <AccountPanel v-if="activeTab === 'me'" />
    <GuildAdminPanel v-else-if="activeTab === 'server'" />
    <template v-else>
      <p v-if="locked" class="hint note"><Icon icon="lock" /> {{ t('set.manageOnly') }}</p>
      <p v-if="error" class="oops note">{{ error }}</p>
      <p v-else-if="!data" class="hint note">{{ t('common.loading') }}</p>

      <template v-if="data">
        <div class="block">
          <h2>{{ t('set.where') }}</h2>
          <p>
            <template v-for="(p, i) in tParts('set.nowIn', { cur: currentName || t('set.notInVoice'), def: defaultName || t('set.noDefault') })" :key="i"><b v-if="p.param">{{ p.text }}</b><template v-else>{{ p.text }}</template></template>
          </p>
          <div v-if="data.current_channel_id || data.settings.default_path.length" class="acts near">
            <button v-if="data.current_channel_id" type="button" class="btn" :disabled="busy" :title="t('set.leaveTitle')" @click="apply(leaveChannel(), t('set.left'))">
              <Icon icon="right-from-bracket" />{{ t('set.leave') }}
            </button>
            <button v-if="data.settings.default_path.length" type="button" class="btn" :disabled="busy || locked" :title="t('set.clearDefaultTitle')" @click="save({ default_channel_id: null }, t('set.defaultCleared'))">
              {{ t('set.clearDefault') }}
            </button>
          </div>
          <div class="head2">
            <h3>{{ t('set.channels') }}</h3>
            <span class="hint">{{ t('set.online', { n: data.online_users.length }) }}</span>
          </div>
          <ul v-if="data.tree" role="list">
            <ChannelTreeNode
              :node="data.tree"
              :current-id="data.current_channel_id"
              :default-id="data.settings.default_channel_id"
              :busy="busy"
              :can-set-default="!locked"
              @move="(id: string) => apply(joinChannel(id), t(data?.settings.follow === 'off' ? 'set.moving' : 'set.movingFollow'))"
              @set-default="(id: string) => save({ default_channel_id: id }, t('set.defaultSaved'))"
            />
          </ul>
          <p v-else class="hint">{{ t('set.notConnected') }}</p>
        </div>

        <div class="block">
          <h2>{{ t('set.followMode') }}</h2>
          <div class="seg" role="group" :aria-label="t('set.followMode')" aria-describedby="follow-mode-hint">
            <button
              v-for="m in MODES"
              :key="m.key"
              type="button"
              :aria-pressed="data.settings.follow === m.key"
              :disabled="locked"
              @click="data.settings.follow !== m.key && setFollow(m.key)"
            >{{ t(m.label) }}</button>
          </div>
          <p id="follow-mode-hint" class="hint near">{{ modeHint }}</p>
          <label v-if="data.settings.follow === 'user'" class="set">
            <span>{{ t('set.follow') }}</span>
            <select class="inp" :value="data.settings.follow_user" :disabled="locked" @change="save({ follow_user: ($event.target as HTMLSelectElement).value })">
              <option v-if="!followChoices.length" value="">{{ t('set.nobody') }}</option>
              <option v-for="n in followChoices" :key="n" :value="n">{{ n }}{{ data.online_users.includes(n) ? '' : t('set.offline') }}</option>
            </select>
          </label>
          <label v-if="data.settings.follow !== 'off'" class="set">
            <span>{{ t('set.returnHome') }}</span>
            <input type="checkbox" role="switch" class="switch" :checked="data.settings.return_home" :disabled="locked" @change="save({ return_home: checked($event) })">
          </label>
        </div>

        <div class="block">
          <h2>{{ t('set.idleTitle') }}</h2>
          <label class="set">
            <span>{{ t('set.idleLabel') }}<small class="hint">{{ t('set.idleHint') }}</small></span>
            <input type="number" class="inp num" min="0" max="1440" :value="data.settings.idle_pause_minutes" :disabled="locked" @change="onIdleMinutes">
          </label>
          <label class="set">
            <span>{{ t('set.leaveLabel') }}<small class="hint">{{ t('set.leaveHint') }}</small></span>
            <input type="number" class="inp num" min="0" max="1440" :value="data.settings.idle_leave_minutes" :disabled="locked" @change="onLeaveMinutes">
          </label>
          <label class="set">
            <span>{{ t('set.idleResume') }}</span>
            <input
              type="checkbox"
              role="switch"
              class="switch"
              :checked="data.settings.idle_resume"
              :disabled="locked || (!data.settings.idle_pause_minutes && !data.settings.idle_leave_minutes)"
              @change="save({ idle_resume: checked($event) })"
            >
          </label>
          <label class="set">
            <span>{{ t('set.autoRejoin') }}</span>
            <input type="checkbox" role="switch" class="switch" :checked="data.settings.auto_rejoin" :disabled="locked || !data.settings.idle_leave_minutes" @change="save({ auto_rejoin: checked($event) })">
          </label>
        </div>
      </template>
    </template>
  </section>
</template>

<style scoped>
.p-set { max-width: 820px; }
.note { margin-top: 16px; }
.near { margin-top: 10px; }
.p-set :deep(.set small) { display: block; max-width: 56ch; }
.p-set :deep(.set > span) { min-width: 0; padding-block: 8px; }
.p-set :deep(h3) { font-size: .9375rem; font-weight: 600; }
.head2 { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-top: 20px; }
</style>
