// Autopilot / Auto Autopilot 的开关。页面上看到的是服务器的状态;点下去那一刻先按点完的样子显示
// (说了一句话就立刻是"正在挑歌"),回话到了换成真的。
import { computed, ref, shallowRef, watch } from 'vue'
import { ApiError, postAutopilot, type Autopilot, type AutopilotBody, type CurrentItem, type QueueItem } from '../api'
import { selectedGuild } from '../guild'
import { t } from '../i18n'
import { useMe } from './useMe'
import type { Asker } from './useNow'
import { queue, status, useStatus } from './useStatus'
import { toast } from './useToast'

const OFF: Autopilot = { on: false, ai: 'ready', vibe: null, recent: [] }
/** 每条最长(后端同样的限制) */
export const VIBE_MAX = 120

const guess = shallowRef<Autopilot | null>(null)
/** 不带话的 Autopilot 被回了"曲库是空的":在按钮旁边说一句,直到队列里有歌或换了服务器 */
export const libraryEmpty = ref(false)

export const autopilot = computed<Autopilot>(() => guess.value ?? status.value?.autopilot ?? OFF)

/** 点歌人一栏写谁。Autopilot 自己挑的都带 auto(头像上挂 ∞),有人点的不带:
 *  照一句话挑的写说那句话的人;别的写第一次点它的人(firstAt);都说不出来就没有名字,写 Autopilot 自己 */
export function whoAsked(it: CurrentItem & { group?: QueueItem['group'] }): Asker {
  const v = autopilot.value.vibe
  if (!it.autoplay) return { name: it.requester, avatar: it.requester_avatar, firstAt: null, auto: false }
  if (it.group?.kind === 'vibe' && v?.by && v.prompt === it.group.name) {
    return { name: v.by, avatar: v.by_avatar, firstAt: null, auto: true }
  }
  if (it.first_asked_at === null) return { name: '', avatar: null, firstAt: null, auto: true }
  return { name: it.requester, avatar: it.requester_avatar, firstAt: it.first_asked_at, auto: true }
}

watch(selectedGuild, () => {
  guess.value = null
  libraryEmpty.value = false
})
watch(() => queue.value.length, (n) => { if (n) libraryEmpty.value = false })

let ticket = 0

async function send(body: AutopilotBody, shown: Autopilot): Promise<boolean> {
  const mine = ++ticket
  guess.value = shown
  try {
    await useStatus().run((tag) => postAutopilot(body, tag))
    return true
  } catch (e) {
    failed(e)
    return false
  } finally {
    if (mine === ticket) guess.value = null
  }
}

function failed(e: unknown) {
  const code = e instanceof ApiError ? e.code : ''
  if (code === 'empty_library') libraryEmpty.value = true
  else if (code === 'no_voice') toast(t('ap.noVoice'), { error: true })
  else if (code === 'rate_limited') toast(t('ap.tooFast', { n: Math.max(1, Math.ceil((e as ApiError).retryAfter ?? 5)) }), { error: true })
  else if (code === 'vibe_invalid') toast(t('ap.invalid'), { error: true })
  else if (code === 'ai_off') {
    toast(t('ap.aiOff'), { error: true })
    void useStatus().refresh()
  } else toast(t('common.failed'), { error: true })
}

/** vibe 不写:只开 Autopilot;写了:Auto Autopilot 照这句挑 */
export function startAutopilot(vibe?: string): Promise<boolean> {
  const now = autopilot.value
  const text = vibe?.trim().slice(0, VIBE_MAX)
  if (!text) {
    libraryEmpty.value = false
    return send({ on: true }, { ...now, on: true })
  }
  const { me } = useMe()
  return send({ on: true, vibe: text }, {
    ...now,
    on: true,
    vibe: {
      prompt: text, by: me.value?.display_name ?? '', by_avatar: me.value?.discord_avatar ?? null,
      since: Date.now() / 1000, state: 'picking', error: null,
    },
    recent: [text, ...now.recent.filter((s) => s !== text)].slice(0, 5),
  })
}

export async function stopAutopilot(): Promise<boolean> {
  const ok = await send({ on: false }, { ...autopilot.value, on: false, vibe: null })
  if (ok) toast(t('ap.offDone'))
  return ok
}

export function useAutopilot() {
  return { autopilot, libraryEmpty, startAutopilot, stopAutopilot }
}
