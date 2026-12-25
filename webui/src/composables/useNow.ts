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

/** 头像和名字写的是谁。auto:这首是 Autopilot 自己挑的,name 空着就是说不出和谁有关;
 *  firstAt:他第一次点它的时间(unix 秒),这次就是他点的没有 */
export interface Asker { name: string; avatar?: string | null; firstAt?: number | null; auto?: boolean }

/** 鼠标停上去和读屏念的那一句;就是他点的、没什么要补充的是 undefined */
export function askedTip({ name, firstAt, auto }: Asker): string | undefined {
  if (auto && !name) return t('queue.autoPick')
  if (auto && !firstAt) return t('queue.autoFor', { name })
  return firstAt ? t(auto ? 'queue.autoFirst' : 'lib.firstBy', { name, date: dateOf(firstAt) }) : undefined
}

export function useNow() {
  const { status } = useStatus()
  const current = computed(() => status.value?.current ?? null)
  const title = computed(() => (current.value ? songTitle(current.value) : t('queue.empty')))
  const artist = computed(() => (current.value ? songArtist(current.value) : ''))
  return { current, title, artist }
}
