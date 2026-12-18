// 队列里的一条能做的事。条目用 uid 认:菜单开着的时候队列可能已经往前走了,点下去那一刻再换算成位置。
import { computed, nextTick } from 'vue'
import type { QueueGroup, QueueItem } from '../api'
import { t } from '../i18n'
import { stopAutopilot } from './useAutopilot'
import { openMenu, type MenuItem } from './useMenu'
import { songTitle } from './useNow'
import { useSongMenu } from './useSongMenu'
import { useSongName } from './useSongName'
import { editQueue, moveInQueue, queue, status } from './useStatus'
import { toast } from './useToast'

export interface Entry { item: QueueItem; index: number }

/** 按播放顺序:正在放的、后面的,再绕回排在它前面的(列表循环时接着放那些)。
 *  有歌在放就一定有它这一行:手上的队列可能是另一次回答带来的、还没有它(空队列那一页只看这里) */
export const ordered = computed<Entry[]>(() => {
  const list = queue.value.map((item, index) => ({ item, index }))
  const current = status.value?.current
  if (!current) return list
  const at = list.findIndex((e) => e.item.uid === current.uid)
  if (at < 0) return [{ item: { ...current, is_current: true, group: null }, index: status.value!.current_index }, ...list]
  return [...list.slice(at), ...list.slice(0, at)]
})

const failed = () => toast(t('common.failed'), { error: true })

async function act(uid: string, action: 'play' | 'top' | 'remove') {
  const index = queue.value.findIndex((it) => it.uid === uid)
  if (index < 0) return
  const title = songTitle(queue.value[index]!)
  if (!(await editQueue({ action, index }))) return failed()
  if (action === 'remove') toast(t('queue.removed', { title }))
}

/** 把一条放到另一条的前面或后面 */
export async function place(uid: string, target: string, where: 'before' | 'after') {
  const from = queue.value.findIndex((it) => it.uid === uid)
  const next = queue.value.findIndex((it) => it.uid === target)
  if (from < 0 || next < 0 || from === next) return
  const to = next - (from < next ? 1 : 0) + (where === 'after' ? 1 : 0)
  if (to === from) return
  const title = songTitle(queue.value[from]!)
  if (!(await moveInQueue(from, to))) return failed()
  toast(t('queue.moved', { title, n: ordered.value.findIndex((e) => e.item.uid === uid) + 1 }))
}

async function step(uid: string, dir: -1 | 1) {
  const list = ordered.value
  const i = list.findIndex((e) => e.item.uid === uid)
  const next = list[i + dir]
  if (i < 1 || !next || i + dir < 1) return
  const moving = place(uid, next.item.uid, dir < 0 ? 'before' : 'after')
  // 整行滚进视口:只移动几格时眼睛跟得上
  await nextTick()
  document.querySelector(`.slot[data-uid="${CSS.escape(uid)}"]`)?.scrollIntoView({ block: 'nearest' })
  await moving
}

async function removeGroup(group: QueueGroup) {
  if (await editQueue({ action: 'remove_group', group: group.key })) {
    toast(t('queue.removed', { title: group.name || t('common.untitled') }))
  } else failed()
}

export function useQueueMenus() {
  const { songItems, addItem } = useSongMenu()
  const { nameItem } = useSongName()

  function entryItems(uid: string): MenuItem[] {
    const list = ordered.value
    const i = list.findIndex((e) => e.item.uid === uid)
    const entry = list[i]
    if (!entry) return []
    const items: MenuItem[] = []
    if (i > 0) items.push({ label: t('common.playNow'), icon: 'play', run: () => { void act(uid, 'play') } })
    if (i > 1) {
      items.push(
        { label: t('common.playNext'), icon: 'arrow-turn-up', run: () => { void act(uid, 'top') } },
        { label: t('queue.moveUp'), icon: 'angle-up', run: () => { void step(uid, -1) } },
      )
    }
    if (i > 0 && i < list.length - 1) {
      items.push({ label: t('queue.moveDown'), icon: 'angle-down', run: () => { void step(uid, 1) } })
    }
    const id = entry.item.id
    items.push(
      ...songItems(id, { source: 'library', item_id: id }, i ? { source: 'queue', index: entry.index } : { source: 'current' }),
      // 改完的名字跟着返回的状态回到队列,不用另外刷新
      nameItem(id),
      { label: t('common.remove'), icon: 'xmark', danger: true, run: () => { void act(uid, 'remove') } },
    )
    return items
  }

  return {
    openEntryMenu: (e: MouseEvent, uid: string) => openMenu(e, entryItems(uid)),
    openCurrentMenu: (e: MouseEvent) => openMenu(e, entryItems(status.value?.current?.uid ?? '')),
    /** 整张歌单一起排进来的那一行 */
    openGroupMenu: (e: MouseEvent, group: QueueGroup, first: string) => openMenu(e, [
      { label: t('queue.groupPlay'), icon: 'play', run: () => { void act(first, 'play') } },
      { label: t('queue.groupRemove'), icon: 'xmark', danger: true, run: () => { void removeGroup(group) } },
    ]),
    /** Auto Autopilot 挑的那一组:拿掉它们又会补上,所以这里是关掉 Autopilot(还没放的一起拿掉) */
    openVibeMenu: (e: MouseEvent, first: string) => openMenu(e, [
      { label: t('queue.groupPlay'), icon: 'play', run: () => { void act(first, 'play') } },
      { label: t('ap.offLabel'), icon: 'xmark', danger: true, run: () => { void stopAutopilot() } },
    ]),
    /** 整个队列:存成歌单、清空 */
    openQueueMenu: (e: MouseEvent) => openMenu(e, [
      ...addItem({ source: 'all_queue' }, t('queue.save')),
      {
        label: t('queue.clear'),
        icon: 'trash-can',
        danger: true,
        // 和别的项一样点了就关:等回话的话,清空慢的时候菜单会一直盖在已经空了的页面上
        run: () => { void editQueue({ action: 'clear' }).then((ok) => ok || failed()) },
      },
    ]),
  }
}
