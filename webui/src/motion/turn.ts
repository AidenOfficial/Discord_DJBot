// 翻进翻出:打开时整页、换页时中间那一块,一片片绕着窗口左边那条竖轴转,离左上角越远越晚到。
// 新内容从远处转到眼前,旧内容继续往前甩出去;返回时方向相反。
import { nextTick } from 'vue'
import { calm, phone, play } from './play'

// 这些盒子拆开,里面的一块块翻;别的都整个算一块。所以页面上新加的东西不用来这里登记也会翻,
// 装着很多行的新盒子才要加进来,不然那些行会连成一块翻
const BOXES = '.app, .head, .tabs, .head-end, .alerts, .main, .page, .names, .songs, .p-cache > div, .two, .none, .sched, .log, .lyr, .box, '
  + ':is(.page, .names, .songs, .c-list, .log) > :is(ul, ol)'
/** 盒子自己直接写着字的话,拆开就会漏掉那些字 */
const isBox = (e: Element) => e.matches(BOXES) && ![...e.childNodes].some((n) => n instanceof Text && n.data.trim())
/** 一块只会出现一次,块里面不会再有别的块 */
const pieces = (e: Element): Element[] => (isBox(e) ? [...e.children].flatMap(pieces) : [e])

const IN = 'cubic-bezier(.1, .88, .2, 1)'
const OUT = 'cubic-bezier(.6, 0, .9, .4)'
/** 正在翻(或者排着队等翻)的 */
const turning = new Map<Element, Animation>()

interface Turn { from?: number; to?: number; duration: number; spread: number; wait?: number; easing: string }

function turn(els: Iterable<Element>, { from = 0, to = 0, duration, spread, wait = 0, easing }: Turn, done?: () => void) {
  const W = innerWidth
  const H = innerHeight
  const far = Math.max(1000, W * 1.15)
  const pose = (deg: number) => `perspective(${far}px) rotateY(${deg}deg)`
  const all = [...els] as HTMLElement[]
  // 上一次还没翻完的先放平,不然量到的是歪的
  for (const e of all) turning.get(e)?.finish()
  // 先一次量完再动,免得边量边改。宽 1 的是只给读屏的字。屏幕下面再多带一屏:刚放进来的内容上面那几块
  // 量完还会变矮(字体换上来、控件排好),下面的就被推进屏幕里,没翻的话会直接冒出来
  const list = all
    .map((e) => [e, e.getBoundingClientRect()] as const)
    .filter(([, r]) => r.width > 1 && r.bottom > 0 && r.top < H * 2)
    .map(([e, r]) => [e, r, getComputedStyle(e).display === 'inline'] as const)
  let left = list.length
  if (!left) done?.()
  for (const [e, r, inline] of list) {
    e.style.transformOrigin = `${-r.left}px ${H / 2 - r.top}px`
    // 夹在句子里的字(比如日志那行的"1 个错误")不是块,转不动
    if (inline) e.style.display = 'inline-block'
    const a = play('turn', e, [
      { transform: pose(from), opacity: from ? 0 : 1 },
      { opacity: 1, offset: from ? .3 : .55 },
      { transform: pose(to), opacity: to ? 0 : 1 },
    ], {
      duration, easing, delay: wait + spread * (r.top / H * .8 + r.left / W * .2), fill: to ? 'both' : 'backwards',
    }, () => {
      if (turning.get(e) === a) {
        turning.delete(e)
        e.style.transformOrigin = ''
        if (inline) e.style.display = ''
      }
      if (!--left) done?.()
    })
    turning.set(e, a)
  }
}

/** 整页翻进来。第一次打开慢一点,让人看清;离开再回来(again)快一半,不耽误操作 */
export function enter(app: HTMLElement, again: boolean) {
  const o = again ? { from: 72, duration: 440, spread: 220, easing: IN } : { from: 86, duration: 760, spread: 460, easing: IN }
  const k = again ? .5 : 1
  turn(app.querySelectorAll(phone.matches ? ':scope > .side' : ':scope > .side > *'), o)
  turn([...app.querySelectorAll(':scope > .head, :scope > .alerts')].flatMap(pieces), { ...o, wait: 60 * k })
  arriving(app, { ...o, wait: 130 * k }, app.querySelectorAll(':scope > main'))
}

// 这一页的内容可能要等服务器:出来的时候再翻进来。1.5 秒没有新的就是来齐了(日志每 2 秒会多几行,
// 那些不翻);一样都还没来就多等一会儿。他在页面上点了、打了字,之后出来的是他要的结果,也不翻
const QUIET = 1500
const SLOW = 10000
let late: MutationObserver | null = null
let lateBox: Element | null = null
let lateTimer: ReturnType<typeof setTimeout> | undefined
let lateSeen: ((changes: MutationRecord[], skip?: (n: Node) => boolean) => void) | null = null
/** 已经收下、排到下一帧翻的那几批 */
const lateFrames = new Set<number>()
/** 不再收新出来的。已经收下的照样在下一帧翻:它们可能已经画出来了一帧,丢下就是没翻直接出现 */
export function stopArriving() {
  clearTimeout(lateTimer)
  late?.disconnect()
  for (const type of ['click', 'input']) lateBox?.removeEventListener(type, stopArriving, true)
  late = lateBox = lateSeen = null
}
/** 这一页要走了:收下的也不翻了(走的那一份由 leavePage 整个翻走) */
export function dropArriving() {
  stopArriving()
  for (const f of lateFrames) cancelAnimationFrame(f)
  lateFrames.clear()
}
/** 队列变了:这一次更新里队列的行(新的、挪了位置的)由 glide.ts 挪过去,这里不翻;别的照常收 */
export function passRows() {
  if (!late || !lateSeen) return
  lateSeen(late.takeRecords(), (n) => !!(n instanceof Element ? n : n.parentElement)?.closest('.sched > li'))
}
/** 这一块还在翻,而且还要翻一阵:里面刚放进来的跟着它转。只剩最后一两帧的话,画出来时它已经放平了,
 *  里面新来的等于直接冒出来,得自己翻 */
function carries(p: Element) {
  const a = turning.get(p)
  const end = a?.effect?.getComputedTiming().endTime
  const now = a?.currentTime
  return typeof end === 'number' && typeof now === 'number' && end - now > 50
}

/** 现在就有的(first)和随后才出来的一起管 */
function arriving(box: Element, o: Turn, first: Iterable<Element>) {
  stopArriving()
  const t0 = performance.now()
  const fresh = new Set<Element>()
  let frame = 0
  // 等到这一帧画出来之前再量:歌词页放好内容后还会滚到正在唱的那句,早了量到的是滚动之前的位置。
  // 已经在翻的(上一批收过、半路又被挪进来)让它翻完,不从头再来
  const soon = () => {
    if (!fresh.size || frame) return
    const f = frame = requestAnimationFrame(() => {
      frame = 0
      lateFrames.delete(f)
      turn([...fresh].filter((e) => e.isConnected && !turning.has(e)), { ...o, wait: Math.max(0, (o.wait ?? 0) - (performance.now() - t0)) })
      fresh.clear()
    })
    lateFrames.add(f)
  }
  // 一次来几百行时,每一行都要问同一个列表是不是盒子,而问一次要看遍它的所有行:同一批里只问一次
  const known = new Map<Element, boolean>()
  const add = (n: Node) => {
    // 图标(svg)换样子不算新内容
    if (!(n instanceof HTMLElement) || turning.has(n)) return
    let inPiece = false
    for (let p = n.parentElement; p && p !== box.parentElement; p = p.parentElement) {
      if (carries(p) || fresh.has(p)) return // 外面那一块会带着它翻
      if (!known.has(p)) known.set(p, isBox(p))
      inPiece ||= !known.get(p)
    }
    if (!inPiece) for (const e of pieces(n)) fresh.add(e)
    // 外面那一块已经翻完了:它自己翻。封面取不到图时换成色块、左边进度条和"准备中"互换,都不算
    else if (n.matches('button, input, select') || (n.closest('main') && !n.matches('.cv') && n.textContent?.trim())) fresh.add(n)
  }
  for (const e of first) for (const x of pieces(e)) fresh.add(x)
  soon()
  const seen = (changes: MutationRecord[], skip?: (n: Node) => boolean) => {
    const had = fresh.size
    known.clear()
    for (const { addedNodes } of changes) addedNodes.forEach((n) => { if (!skip?.(n)) add(n) })
    if (fresh.size === had) return
    soon()
    clearTimeout(lateTimer)
    lateTimer = setTimeout(stopArriving, QUIET)
  }
  late = new MutationObserver((changes) => seen(changes))
  lateSeen = seen
  late.observe(box, { childList: true, subtree: true })
  lateTimer = setTimeout(stopArriving, SLOW)
  lateBox = box
  for (const type of ['click', 'input']) box.addEventListener(type, stopArriving, true)
}

const SCROLLERS = '.names, .songs, .box, .log'
/** 页里换一块时不动的:设置的标题和那排分组按钮 */
const STAY = '[data-stay]'
/** 换之前把旧内容记下来。clone:这一块换完还在原处(只是里面的字变了),要先抄一份 */
function keep(el: HTMLElement, clone: boolean) {
  const r = el.getBoundingClientRect()
  const tops = [el, ...el.querySelectorAll(SCROLLERS)].map((e) => e.scrollTop)
  const e = clone ? el.cloneNode(true) as HTMLElement : el
  if (clone) {
    // 复制不带下拉框当前选的那一项
    const picked = el.querySelectorAll('select')
    e.querySelectorAll('select').forEach((s, i) => { s.selectedIndex = picked[i]!.selectedIndex })
    for (const x of e.querySelectorAll<HTMLElement>(STAY)) x.style.visibility = 'hidden'
  }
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
  turn(kept.flatMap(({ e }) => pieces(e)), { to: back ? 60 : -50, duration: 170, spread: 60, easing: OUT }, () => old.remove())
}
const bringIn = (back: boolean): Turn => ({ from: back ? -50 : 72, duration: 440, spread: 190, wait: 130, easing: IN })

/** 换页。页面更新之前调用,返回的函数在更新之后调用。main 按页面做 key,换下来的就是旧页面本身 */
export function leavePage(app: HTMLElement, { card, back }: { card: boolean; back: boolean }) {
  const main = app.querySelector<HTMLElement>(':scope > main')
  const side = card ? app.querySelector<HTMLElement>(':scope > .side') : null
  const kept = [main && keep(main, false), side && keep(side, true)].filter((x) => !!x)
  const className = app.classList.contains('on-now') ? 'on-now' : ''
  // "没在语音频道"只在播放队列上面提醒:它跟着那一页走
  const alerts = [...app.querySelectorAll<HTMLElement>(':scope > .alerts > *')].map((e) => keep(e, false))
  return () => {
    throwOut([...kept, ...alerts.filter(({ e }) => !e.isConnected)], className, back)
    const next = app.querySelector(':scope > main')!
    const came = [...app.querySelectorAll(':scope > .alerts > *')].filter((x) => !alerts.some(({ e }) => e === x))
    arriving(next, bringIn(back), [next, ...came])
    // 手机上进出播放队列时,上面那张大卡片也一起翻
    if (side) turn([side], { from: 72, duration: 440, spread: 0, wait: 220, easing: IN })
  }
}

/** 同一页里换一块内容(曲库换一位歌手、歌单换一张、设置换一组):两栏的页面在宽屏上只翻右边,其余翻整页 */
export async function swap(page: HTMLElement | null | undefined, change: () => void, back = false) {
  const find = () => (phone.matches || !page?.matches('.p-a') ? page : page.querySelector<HTMLElement>('.songs'))
  const moves = !calm.matches && !document.hidden
  const el = moves ? find() : null
  const kept = el ? keep(el, true) : null
  change()
  await nextTick()
  if (!moves || !page) return
  if (kept) throwOut([kept], '', back)
  // 右边那一块可能要等服务器,来之前整个不在
  arriving(page, bringIn(back), [...find()?.children ?? []].filter((e) => !e.matches(STAY)))
}
