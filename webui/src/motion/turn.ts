// 翻进翻出:打开时整页、换页时中间那一块,一片片绕着窗口左边那条竖轴转,离左上角越远越晚到。
// 新内容从远处转到眼前,旧内容继续往前甩出去;返回时方向相反。
import { nextTick } from 'vue'
import { calm, phone, play } from './play'

const PIECES = '.slot, .none > *, .names .field, .names h2, .names li, .guest, .songs header, .row, .page > h1, .page > form, '
  + '.lead, .meter, .legend, .acts, .bar-row, .log li, .p-stats > .block, .two > .block, .p-set > .block, .p-set > .seg, .lyr header, .lyr .box p'
const IN = 'cubic-bezier(.1, .88, .2, 1)'
const OUT = 'cubic-bezier(.6, 0, .9, .4)'

interface Turn { from?: number; to?: number; duration: number; spread: number; wait?: number; easing: string }

function turn(els: Iterable<Element>, { from = 0, to = 0, duration, spread, wait = 0, easing }: Turn, done?: () => void) {
  const W = innerWidth
  const H = innerHeight
  const far = Math.max(1000, W * 1.15)
  const pose = (deg: number) => `perspective(${far}px) rotateY(${deg}deg)`
  // 先一次量完再动,免得边量边改
  const list = ([...els] as HTMLElement[])
    .map((e) => [e, e.getBoundingClientRect()] as const)
    .filter(([, r]) => r.width && r.bottom > 0 && r.top < H)
  let left = list.length
  if (!left) done?.()
  for (const [e, r] of list) {
    e.style.transformOrigin = `${-r.left}px ${H / 2 - r.top}px`
    play('turn', e, [
      { transform: pose(from), opacity: from ? 0 : 1 },
      { opacity: 1, offset: from ? .3 : .55 },
      { transform: pose(to), opacity: to ? 0 : 1 },
    ], {
      duration, easing, delay: wait + spread * (r.top / H * .8 + r.left / W * .2), fill: to ? 'both' : 'backwards',
    }, () => {
      e.style.transformOrigin = ''
      if (!--left) done?.()
    })
  }
}

/** 整页翻进来。第一次打开慢一点,让人看清;离开再回来(again)快一半,不耽误操作 */
export function enter(app: HTMLElement, again: boolean) {
  const o = again ? { from: 72, duration: 440, spread: 220, easing: IN } : { from: 86, duration: 760, spread: 460, easing: IN }
  const k = again ? .5 : 1
  turn(app.querySelectorAll(phone.matches ? ':scope > .side' : ':scope > .side > *'), o)
  turn(app.querySelectorAll('.tabs button, .head-end > *, .alert'), { ...o, wait: 60 * k })
  const main = app.querySelector('main')
  arriving(main, { ...o, wait: 130 * k }, main?.children)
}

// 这一页的内容可能要等服务器:翻页开始后一小会儿里才出来的,出来的时候再翻进来
let late: MutationObserver | null = null
let lateTimer: ReturnType<typeof setTimeout> | undefined
let lateFrame = 0
export function stopArriving() {
  clearTimeout(lateTimer)
  cancelAnimationFrame(lateFrame)
  lateFrame = 0
  late?.disconnect()
  late = null
}
/** 现在就有的(first)和随后才出来的一起管 */
function arriving(box: Element | null, o: Turn, first: Iterable<Element> = []) {
  stopArriving()
  if (!box) return
  const t0 = performance.now()
  const fresh = new Set<Element>()
  // 等到这一帧画出来之前再量:歌词页放好内容后还会滚到正在唱的那句,早了量到的是滚动之前的位置
  const soon = () => {
    if (fresh.size) lateFrame ||= requestAnimationFrame(() => {
      lateFrame = 0
      turn([...fresh].filter((e) => e.isConnected), { ...o, wait: Math.max(0, (o.wait ?? 0) - (performance.now() - t0)) })
      fresh.clear()
    })
  }
  const add = (n: Node) => {
    if (!(n instanceof Element)) return
    if (n.matches(PIECES)) fresh.add(n)
    for (const e of n.querySelectorAll(PIECES)) fresh.add(e)
  }
  for (const e of first) add(e)
  soon()
  late = new MutationObserver((changes) => {
    for (const { addedNodes } of changes) addedNodes.forEach(add)
    soon()
  })
  late.observe(box, { childList: true, subtree: true })
  lateTimer = setTimeout(stopArriving, 1500)
}

const SCROLLERS = '.names, .songs, .box, .log'
/** 换之前把旧内容记下来。clone:这一块换完还在原处(只是里面的字变了),要先抄一份 */
function keep(el: HTMLElement, clone: boolean) {
  const r = el.getBoundingClientRect()
  const tops = [el, ...el.querySelectorAll(SCROLLERS)].map((e) => e.scrollTop)
  const e = clone ? el.cloneNode(true) as HTMLElement : el
  // 手机上整页比可见的这块长:多出来的照样藏着,不盖到底部的播放条和页签上
  const seen = el.closest('main')?.getBoundingClientRect() ?? r
  const cut = `inset(${Math.max(0, seen.top - r.top)}px 0 ${Math.max(0, r.bottom - seen.bottom)}px)`
  return { e, tops, css: `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;overflow:hidden;clip-path:${cut}` }
}
type Kept = ReturnType<typeof keep>

/** 旧的一份盖在上面翻走 */
function throwOut(kept: Kept[], className: string, back: boolean) {
  const old = document.createElement('div')
  old.className = className
  old.inert = true
  old.setAttribute('aria-hidden', 'true')
  old.style.cssText = 'position:relative;z-index:1;pointer-events:none'
  for (const { e, css } of kept) {
    e.style.cssText += `;${css}`
    old.append(e)
  }
  document.body.append(old)
  for (const { e, tops } of kept) {
    [e, ...e.querySelectorAll(SCROLLERS)].forEach((x, i) => { if (tops[i]) x.scrollTop = tops[i] })
  }
  turn(old.querySelectorAll(`${PIECES}, .side`), { to: back ? 60 : -50, duration: 170, spread: 60, easing: OUT }, () => old.remove())
}
const bringIn = (back: boolean): Turn => ({ from: back ? -50 : 72, duration: 440, spread: 190, wait: 130, easing: IN })

/** 换页。页面更新之前调用,返回的函数在更新之后调用。main 按页面做 key,换下来的就是旧页面本身 */
export function leavePage(app: HTMLElement, { card, back }: { card: boolean; back: boolean }) {
  const main = app.querySelector<HTMLElement>(':scope > main')
  const side = card ? app.querySelector<HTMLElement>(':scope > .side') : null
  const kept = [main && keep(main, false), side && keep(side, true)].filter((x) => !!x)
  const className = app.classList.contains('on-now') ? 'on-now' : ''
  return () => {
    throwOut(kept, className, back)
    const next = app.querySelector('main')!
    arriving(next, bringIn(back), next.children)
    // 手机上进出播放队列时,上面那张大卡片也一起翻
    if (side) turn([side], { from: 72, duration: 440, spread: 0, wait: 220, easing: IN })
  }
}

/** 同一页里换一块内容(曲库换一位歌手、歌单换一张):宽屏只翻右边,手机上翻整页 */
export async function swap(page: HTMLElement | null | undefined, change: () => void, back = false) {
  const find = () => (phone.matches ? page : page?.querySelector<HTMLElement>('.songs'))
  const el = calm.matches || document.hidden ? null : find()
  const kept = el ? keep(el, true) : null
  change()
  await nextTick()
  const next = find()
  if (!kept || !next) return
  throwOut([kept], '', back)
  arriving(next, bringIn(back), next.children)
}
