// 一首歌写成什么字:左边那一栏、时间表、小窗、浏览器标签都用同一套说法。
import { computed } from 'vue'
import type { CurrentItem } from '../api'
import { dateOf, t, typeLabel } from '../i18n'
import { useStatus } from './useStatus'

/** 还没读到标题时 title 是原始链接,不把链接排成大字 */
export function songTitle(it: Pick<CurrentItem, 'title' | 'track'>): string {
  if (/^https?:\/\//.test(it.title)) return t('np.loadingTitle')
  return it.track || it.title || t('common.untitled')
}

/** 歌手;不知道是谁就写它从哪来(在线、电台……) */
export function songArtist(it: Pick<CurrentItem, 'artist' | 'type'>): string {
  return it.artist && it.artist !== '??' ? it.artist : typeLabel(it.type)
}

/** 后端记在"点歌人"里的这个名字不是人:Autopilot 挑的,也不知道第一次是谁点的 */
export const AUTOPLAY = 'AutoPlay'

/** 第一次由谁点播、哪一天(at 是 unix 秒) */
export const firstBy = (name: string, at: number) => t('lib.firstBy', { name, date: dateOf(at) })

export function useNow() {
  const { status } = useStatus()
  const current = computed(() => status.value?.current ?? null)
  const title = computed(() => (current.value ? songTitle(current.value) : t('queue.empty')))
  const artist = computed(() => (current.value ? songArtist(current.value) : ''))
  return { current, title, artist }
}
