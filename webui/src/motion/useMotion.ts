// 什么时候播哪一种动画。App.vue 用一次。
// 打开 → 整页翻进来;换页 → 中间那块翻走、翻进;换歌或队列变了 → 东西从原来的位置走到新的位置;
// 离开 → 直接停在最终的样子;离开一阵再回来 → 先悄悄换成现在的内容,再快速翻进来一次。
import { onBeforeUnmount, onMounted, watch, nextTick, type Ref } from 'vue'
import { embedded, imageSrc } from '../activity'
import { authedImage } from '../authedImage'
import { thumbnailUrl } from '../api'
import { ordered } from '../composables/useQueue'
import { useStatus } from '../composables/useStatus'
import { look, mini, song, stopRewind, type Look } from './glide'
import { lookEnd, lookStart } from './menu/stage'
import { calm, phone, pip, setHost, stop } from './play'
import { dropArriving, enter, leavePage, passRows } from './turn'

/** 离开不到 10 秒就回来(比如切出去看一眼),不打扰 */
const AWAY = 10000
/** 打开、回来时最多等服务器这么久,再慢就先翻进来 */
const OPEN_WAIT = 1200
const BACK_WAIT = 300
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/** page:现在是哪一页('now'、'lyrics'、'library'……),和 <main> 的 key 是同一个 */
export function useMotion(app: Ref<HTMLElement | null>, page: () => string) {
  const { status, history, refresh } = useStatus()

  /** 内容直接换,不播:还没开场、刚回来正在补上离开时的变化 */
  let quiet = true
  let was: Look | null = null
  let arrive: (() => void) | null = null

  function settle() {
    dropArriving()
    stopRewind()
    stop()
    was = null
    arrive = null
  }

  // ---- 换页、换歌:更新之前量一次,更新之后播 ----
  const state = () => ({
    ready: !!status.value,
    page: page(),
    uid: status.value?.current?.uid ?? null,
    order: ordered.value.map((e) => e.item.uid),
  })
  type State = ReturnType<typeof state>
  let last: State | null = null
  const key = () => {
    const s = state()
    return `${s.ready} ${s.page} ${s.uid} ${s.order.join()}`
  }
  const onNow = (p: string) => p === 'now' || p === 'lyrics'

  watch(key, () => {
    const next = state()
    const before = last
    last = next
    const el = app.value
    // 菜单开着时整页可能正退在后面:量之前先摆正
    lookStart()
    if (!el || !before || quiet || calm.matches || document.hidden) return settle()
    if (!before.ready && next.page === 'now') {
      // 开场时服务器还没回话,翻进来的是空的:现在内容到了,再翻进来一次
      settle()
      arrive = () => enter(el, true)
    } else if (next.page !== before.page) {
      settle()
      arrive = leavePage(el, {
        card: phone.matches && onNow(next.page) !== onNow(before.page),
        back: before.page === 'lyrics' && next.page === 'now',
      })
    } else {
      // 同一页里换歌、队列变了:正在翻进来的照样翻完、晚到的照样收(Autopilot 每一两秒就排进来一首,
      // 在这里打断的话,翻到一半的会一下子摆正,还没来得及翻的直接冒出来)。翻着的行量到的是歪的,
      // 换前换后在同一个姿势里量,差出来的还是它要挪的距离
      was = look(el, before.uid, before.order)
    }
  }, { flush: 'pre', immediate: true })

  watch(key, () => {
    const el = app.value
    if (!el || !last) return
    if (was) passRows()
    if (arrive) arrive()
    else if (was && pip.matches) mini(el, was, last.uid, last.order)
    else if (was) song(el, was, last.uid, last.order, phone.matches)
    arrive = null
    was = null
  }, { flush: 'post' })
  watch(key, lookEnd, { flush: 'post' })

  // ---- 打开、离开、回来 ----
  const hold = (on: boolean) => app.value?.toggleAttribute('data-wait', on)
  let unopened = false
  let leftAt = 0
  let visit = 0

  async function open() {
    hold(!calm.matches)
    let unwatch = () => {}
    const ready = new Promise<void>((r) => {
      unwatch = watch(status, (s) => { if (s) r() }, { immediate: true, flush: 'post' })
    })
    await Promise.race([ready, sleep(OPEN_WAIT)])
    unwatch()
    await nextTick()
    if (!app.value) return
    hold(false)
    // 在后台打开的,等第一次真的被看到再播开场
    if (document.hidden) { unopened = true; return }
    quiet = false
    if (!calm.matches) enter(app.value, false)
  }

  async function onVisibility() {
    const mine = ++visit
    if (document.hidden) {
      leftAt = Date.now()
      settle()
      quiet = true
      return
    }
    if (!unopened && !leftAt) return // 还没开场,open() 会接着做
    const first = unopened
    const again = !first && Date.now() - leftAt >= AWAY
    hold((first || again) && !calm.matches)
    await Promise.race([refresh(), sleep(BACK_WAIT)])
    await nextTick()
    if (mine !== visit || !app.value) return
    hold(false)
    quiet = false
    unopened = false
    if ((first || again) && !calm.matches) enter(app.value, again)
  }
  /** 从 Discord 小窗放大回来 */
  function onPip() {
    settle()
    if (!pip.matches && !quiet && !calm.matches && app.value) enter(app.value, true)
  }

  onMounted(() => {
    setHost(app.value)
    document.addEventListener('visibilitychange', onVisibility)
    pip.addEventListener('change', onPip)
    void open()
  })
  onBeforeUnmount(() => {
    settle()
    setHost(null)
    document.removeEventListener('visibilitychange', onVisibility)
    pip.removeEventListener('change', onPip)
  })

  // ---- 后面两首和"上一首"的大图先取好:切歌时封面一路放大,到了就是清楚的 ----
  const warm = new Map<string, HTMLImageElement | null>()
  watch(() => [...ordered.value.slice(1, 3).map((e) => e.item), ...history.value.slice(-1)]
    .filter((it) => it.has_thumbnail)
    .map((it) => imageSrc(thumbnailUrl(it.id, { version: it.artwork || 'pending' }))), (urls) => {
    for (const url of warm.keys()) if (!urls.includes(url)) warm.delete(url)
    for (const url of urls) {
      if (warm.has(url)) continue
      if (embedded) {
        warm.set(url, null)
        void authedImage(url, 'low')
      } else {
        const img = new Image()
        img.fetchPriority = 'low'
        img.src = url
        warm.set(url, img)
      }
    }
  }, { immediate: true })
}
