// 菜单动画的公共底座。AppMenu.vue 管语义(焦点、键盘、读屏、浏览器的弹层),这里管"看得见的那一份":
// 一片片按 q(0 收起、1 展开)算姿势,从屏幕上此刻的样子接着走;整页退后;量位置时先把页面摆正;收拾干净。
// 两种动作(panorama.ts:"更多";flip.ts:其余的菜单)只写姿势和节奏。
import type { MenuItem } from '../../composables/useMenu'
import { calm, phone } from '../play'

export { calm, phone }

/** 和 turn.ts 同一组曲线 */
export const IN = 'cubic-bezier(.1, .88, .2, 1)'
export const OUT = 'cubic-bezier(.6, 0, .9, .4)'
/** 和 turn.ts 同一个视距 */
export const far = () => Math.max(1000, innerWidth * 1.15)
export const lerp = (a: number, b: number, q: number) => a + (b - a) * q
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))

export interface Rect { x: number; y: number; w: number; h: number }
export function rectOf(e: Element): Rect {
  const r = e.getBoundingClientRect()
  return { x: r.left, y: r.top, w: r.width, h: r.height }
}
const mix = (a: Rect, b: Rect, q: number): Rect =>
  ({ x: lerp(a.x, b.x, q), y: lerp(a.y, b.y, q), w: lerp(a.w, b.w, q), h: lerp(a.h, b.h, q) })

// ---------------------------------------------------------------- 一片

export interface Pose { transform?: string; opacity?: number; clipPath?: string }
/** q 可能略小于 0、略大于 1(弹簧、回弹)。每个 q 都要返回同样的属性、同样顺序的 transform 函数 */
export type PoseOf = (q: number) => Pose
export interface Go {
  /** 走完整段 0 → 1 的时间;从半路走就按剩下的距离缩短,delay 也一样 */
  ms: number
  ease?: string
  delay?: number
  /** 不按距离缩短 */
  fixed?: boolean
  /** 到了之后。半路被改道就不会叫 */
  then?: () => void
}
export interface PieceOptions {
  /** 哪个 q 是它平时的样子:走到这里动画就拿掉,不留任何样式。默认 1;只在离开时才动的外层写 0 */
  rest?: number
  /** 一开始在哪。默认:展开、换内容时是 0;收起时第一次碰到的是 rest(它本来就好好地在那儿) */
  start?: number
  /** 转轴:窗口坐标。按 at(默认自己)不动时的位置换算成 transform-origin */
  origin?: [number, number]
  /** 自己会动的元素,量不动的那个外层(行的内容量 .mi) */
  at?: Element
  /** 关键帧分几段;姿势是 q 的一次函数时写 1 就够 */
  steps?: number
}

export class Piece {
  readonly el: HTMLElement
  pose: PoseOf
  readonly rest: number
  private steps: number
  private a: Animation | null = null
  private from: number
  private goal: number
  private go: Go = { ms: 0 }
  private delay = 0
  private ms = 0
  /** 跟着一起走的元素(翻页时那份旧页面) */
  private twins = new Map<HTMLElement, Animation | null>()
  private settled: () => void

  constructor(el: HTMLElement, pose: PoseOf, o: PieceOptions = {}, settled: () => void = () => {}) {
    this.el = el
    this.pose = pose
    this.rest = o.rest ?? 1
    this.steps = o.steps ?? 8
    this.from = this.goal = o.start ?? 0
    this.settled = settled
    if (o.origin) this.origin(...o.origin, o.at)
  }

  /** 屏幕上此刻的 q */
  get q(): number {
    const p = this.a?.effect?.getComputedTiming().progress
    return p === null || p === undefined ? this.goal : lerp(this.from, this.goal, p)
  }
  get target() { return this.goal }
  /** paused 也算:录像时时钟是手动拨的 */
  get busy() { return this.a?.playState === 'running' || this.a?.playState === 'paused' }

  /** 绕窗口里的 (x, y) 转 */
  origin(x: number, y: number, at: Element = this.el) {
    const r = at.getBoundingClientRect()
    this.el.style.transformOrigin = `${x - r.left}px ${y - r.top}px`
    return this
  }

  /** 从现在的样子走到 goal。已经在往那儿走就什么也不做 */
  to(goal: number, go: Go): this {
    if (goal === this.goal && (this.a || goal === this.rest)) return this
    const q = this.q
    const part = go.fixed ? 1 : clamp(Math.abs(goal - q))
    this.from = q
    this.goal = goal
    this.go = go
    this.ms = go.ms * part
    this.delay = (go.delay ?? 0) * part
    this.launch()
    return this
  }
  /** 直接摆到 q */
  set(q: number) { return this.to(q, { ms: 0 }) }
  /** 姿势函数依赖的尺寸变了,照终点重摆 */
  redo() {
    if (!this.a) return
    this.from = this.goal
    this.ms = this.delay = 0
    this.launch()
  }
  /** 立刻到终点 */
  finish() {
    if (!this.busy) return
    for (const a of [this.a, ...this.twins.values()]) {
      if (!a) continue
      a.onfinish = null
      a.finish()
    }
    this.land()
  }
  /** 拿掉,不留痕迹 */
  clear() {
    for (const a of [this.a, ...this.twins.values()]) drop(a)
    for (const el of [this.el, ...this.twins.keys()]) el.style.transformOrigin = ''
    this.twins.clear()
    this.a = null
  }

  /** 半路加入:和本体同一时刻、同一姿势 */
  join(el: HTMLElement) {
    if (this.twins.has(el)) return
    el.style.transformOrigin = this.el.style.transformOrigin
    if (!this.a) { this.twins.set(el, null); return }
    const t = this.fly(el)
    if (this.a.startTime !== null) t.startTime = this.a.startTime
    else t.effect!.updateTiming({ delay: this.delay - Number(this.a.currentTime ?? 0) })
    this.twins.set(el, t)
  }

  private fly(el: HTMLElement) {
    const n = this.ms ? this.steps : 1
    return el.animate(Array.from({ length: n + 1 }, (_, i) => ({
      ...this.pose(lerp(this.from, this.goal, i / n)), offset: i / n,
    } as Keyframe)), { duration: this.ms, delay: this.delay, easing: this.go.ease ?? 'linear', fill: 'both' })
  }
  private launch() {
    const old = [this.a, ...this.twins.values()]
    for (const el of [...this.twins.keys()]) if (!el.isConnected) this.twins.delete(el)
    const a = this.a = this.fly(this.el)
    for (const el of [...this.twins.keys()]) this.twins.set(el, this.fly(el))
    old.forEach(drop)
    a.onfinish = () => { if (this.a === a) this.land() }
  }
  private land() {
    if (this.goal === this.rest) {
      for (const a of [this.a, ...this.twins.values()]) drop(a)
      this.a = null
      for (const el of [...this.twins.keys()]) this.twins.set(el, null)
    }
    this.go.then?.()
    this.settled()
  }
}
function drop(a: Animation | null) {
  if (!a) return
  a.onfinish = null
  a.cancel()
}

// ---------------------------------------------------------------- 整页退后

export interface PageLook {
  /** .app 在 q 时的 transform。q 为 0 时必须等于没有变形 */
  app: (q: number) => string
  /** 转轴,默认左边那条竖轴的中点 */
  origin?: () => [number, number]
  /** 盖在页面上的暗色有多浓(0-1) */
  scrim?: (q: number) => number
  /** 暗色贴在页面上跟着转(门上的阴影),不是平铺在窗口上 */
  scrimTurns?: boolean
  /** 写到 under 和 scrim 的 data-look 上,样式按它分 */
  name: string
}

const app = () => document.querySelector<HTMLElement>('.app')
function layer(name: string, look: string) {
  const e = document.createElement('div')
  e.dataset.menuPart = name
  e.dataset.look = look
  e.setAttribute('aria-hidden', 'true')
  document.body.append(e)
  return e
}

class Page {
  private look: PageLook | null = null
  private piece: Piece | null = null
  private dim: Piece | null = null
  private scrim: HTMLElement | null = null
  /** 页面后面那一层(颜色见 ui.css)。页面没退后时不存在 */
  under: HTMLElement | null = null

  /** 页面现在不在正常位置 */
  get away() { return !!this.piece }
  get q() { return this.piece?.q ?? 0 }
  get target() { return this.piece?.target ?? 0 }

  to(look: PageLook, goal: number, go: Go) {
    // 另一种菜单接着打开(全景开着时点了页面上的 ⋯):先用原来那种动作回到原位,不跳
    if (this.away && this.look !== look) goal = 0
    else if (!this.away) this.look = look
    const el = app()
    const now = this.look
    if (!el || !now || calm.matches) return
    if (!this.piece) {
      if (!goal) return
      document.documentElement.toggleAttribute('data-menu-away', true)
      this.under = layer('under', now.name)
      this.piece = new Piece(el, (q) => ({ transform: now.app(q) }), {
        rest: 0, origin: now.origin?.() ?? [0, innerHeight / 2],
      }, () => { if (this.piece && !this.piece.target) this.reset() })
      if (now.scrim) {
        this.scrim = layer('scrim', now.name)
        this.dim = new Piece(this.scrim, (q) => ({ opacity: clamp(now.scrim!(q)) }), { rest: -1 })
        if (now.scrimTurns) this.piece.join(this.scrim)
      }
      // 上一次翻页还没走完的那份旧页面也跟着
      for (const e of document.body.querySelectorAll<HTMLElement>(':scope > div[inert][aria-hidden]')) this.follow(e)
    }
    this.dim?.to(goal, { ...go, then: undefined })
    this.piece.to(goal, go)
  }

  /** 回到原位,用的还是当初那种动作 */
  back(go: Go) {
    if (this.look) this.to(this.look, 0, go)
  }

  /** turn.ts、glide.ts 放到 <body> 里的旧内容:按页面摆正时量的位置摆的,要和页面一起变形才不会跳一下 */
  follow(e: HTMLElement) {
    if (!this.piece || e.dataset.menuPart) return
    e.style.cssText += ';position:fixed;inset:0;pointer-events:none'
    this.piece.join(e)
  }

  /** 窗口大小变了 */
  refresh() {
    const { piece } = this
    if (!piece) return
    measured(() => piece.origin(...(this.look!.origin?.() ?? [0, innerHeight / 2])))
    piece.redo()
  }
  finish() {
    this.dim?.finish()
    this.piece?.finish()
  }
  reset() {
    this.piece?.clear()
    this.dim?.clear()
    this.piece = this.dim = null
    this.under?.remove()
    this.scrim?.remove()
    this.under = this.scrim = null
    cancelAnimationFrame(held)
    held = 0
    level(false)
    document.documentElement.removeAttribute('data-menu-away')
  }
}
// ---- 量位置之前把页面摆正 ----
// turn.ts、glide.ts 用 getBoundingClientRect 记位置,有的在页面更新前后当场量,有的等到下一帧开头。
// 摆正只夹在测量前后,一定在画出来之前摆回去:进度条、时钟这些在一帧里面更新的,晚一步就会闪一下正的。
export const page = new Page()
let flat = false
let held = 0
function level(on: boolean) {
  const el = app()
  flat = on
  if (on) el?.style.setProperty('transform', 'none', 'important')
  else el?.style.removeProperty('transform')
}
/** 量 .app 里的东西都包在这里面 */
export function measured<T>(look: () => T): T {
  if (!page.away || flat) return look()
  level(true)
  try {
    return look()
  } finally {
    level(false)
  }
}
/** 点击到下一帧开头之间没有绘制,一直摆正就行:点一下可能换页、换歌手、换歌,各自会量 */
function hold() {
  if (!page.away || held) return
  level(true)
  held = requestAnimationFrame(() => {
    held = 0
    level(false)
  })
}
/** turn.ts 有时登记"下一帧再量":在它登记之前叫 before,之后叫 after,把它夹在中间 */
const before = () => { if (page.away) requestAnimationFrame(() => { if (page.away) level(true) }) }
const after = () => { if (page.away) requestAnimationFrame(() => level(false)) }
/** 换页、换歌引起的那次更新:useMotion.ts 在它的前后各叫一个 */
export function lookStart() {
  if (!page.away) return
  level(true)
  before()
}
export function lookEnd() {
  if (!held) level(false)
  after()
}

/** AppMenu 挂载时叫一次 */
export function mountStage() {
  // 键盘的回车也会变成 click
  window.addEventListener('click', hold, true)
  // 晚到的内容(页面的数据回来了)turn.ts 也是下一帧再量。这个观察者比它的先建,所以先被叫到;
  // 微任务排在它后面
  const seen = new MutationObserver((changes) => {
    if (!page.away) return
    for (const c of changes) {
      if (c.target !== document.body) continue
      for (const n of c.addedNodes) if (n instanceof HTMLDivElement) page.follow(n)
    }
    before()
    queueMicrotask(after)
  })
  seen.observe(document.body, { childList: true })
  const el = app()
  if (el) seen.observe(el, { childList: true, subtree: true })
  const onHide = () => { if (document.hidden) finishAll() }
  document.addEventListener('visibilitychange', onHide)
  return () => {
    window.removeEventListener('click', hold, true)
    document.removeEventListener('visibilitychange', onHide)
    seen.disconnect()
    page.reset()
  }
}

// ---------------------------------------------------------------- 菜单

export interface Row {
  /** 命中区,从不变形。位置、大小都量它 */
  el: HTMLElement
  /** 看得见的内容,动它 */
  in: HTMLElement
  /** 打开时(页面摆正、列表没滚动)的位置 */
  rect: Rect
  index: number
  item: MenuItem | null
  icon: HTMLElement | null
  text: HTMLElement | null
  note: HTMLElement | null
}
export interface Anchor {
  el: HTMLElement
  /** 页面摆正时的位置 */
  rect: Rect
  text: string
  textEl: HTMLElement | null
}
export interface Title { el: HTMLElement; rect: Rect; text: string }
/** 为什么关:没选(picked 为 null)、选了一行、选了一行并且换了页 */
export interface Outcome {
  picked: Row | null
  navigates: boolean
  /** 新页面的大标题和它最终的位置。页面还没到就最多等两三帧;没有、或者标题本来就藏着就是 null */
  title: () => Promise<Title | null>
}
/** 换了一组内容 */
export interface Change {
  /** 之前的外框;现在的是 scene.rect */
  from: Rect
  /** 旧的那一组:原样放在原来的位置,它里面的动画都走完就自动拿掉 */
  old: { el: HTMLElement; rows: Row[] }
  /** 点的是旧的哪一行(收起途中重新打开、内容又变了时是 null) */
  picked: Row | null
}

export interface Variant {
  /** 自己定摆在哪(w、h 是内容的大小)。不写就贴着按钮,下面放不下放上面 */
  spot?(s: Scene, w: number, h: number): { rect: Rect; up: boolean }
  /** 展开。可能从头开,也可能正在收起时又点了同一个按钮:从现在的样子接着走 */
  open(s: Scene): void
  /** 收起。碰过的片都停下之后菜单自动拿掉;还要等别的就返回 Promise */
  close(s: Scene, how: Outcome): void | Promise<void>
  /** 换成另一组内容。后面可能马上就是 close(),也可能马上就是 open() */
  swap(s: Scene, c: Change): void
  /** 点下去了,下一页要等服务器回话:先给个回应 */
  pressed?(s: Scene, row: Row): void
}

const PAD = 8
const GAP = 4
let lead: Scene | null = null
const still = () => calm.matches || document.hidden
/** 还在屏幕上的菜单 */
const scenes = new Set<Scene>()

export class Scene {
  readonly el: HTMLElement
  readonly variant: Variant
  readonly anchor: Anchor
  /** 整个菜单一起动时动它(例如跟着整页翻走)。里面从下到上:under、plate > face、box > 列表、旧列表、over */
  readonly body: HTMLElement
  readonly under: HTMLElement
  readonly plate: HTMLElement
  /** 底板的颜色和阴影都在它身上;换大小时 resize() 动它,版本里动 plate */
  readonly face: HTMLElement
  readonly box: HTMLElement
  readonly over: HTMLElement
  private olds: HTMLElement
  /** 包着旧列表:底板缩小时按底板的边裁,旧的那几行不会露在外面 */
  private clip: HTMLElement
  /** 往上开 */
  up = false
  /** 和按钮左边对齐(默认右边对齐) */
  start = false
  rect: Rect = { x: 0, y: 0, w: 0, h: 0 }
  rows: Row[] = []
  /** 内容是输入框时 */
  form: HTMLElement | null = null
  state: 'open' | 'leaving' | 'gone' = 'open'
  /** 和 .mi 一一对应;只给人看的那几行是 null */
  items: () => (MenuItem | null)[] = () => []
  private pieces = new Map<HTMLElement, Piece>()
  private undo = new Set<() => void>()
  private over_ = false
  private trip = 0
  private faceFrom: Rect | null = null
  private faceTo: Rect | null = null
  private onGone: () => void

  constructor(el: HTMLElement, anchor: HTMLElement, variant: Variant, onGone: () => void) {
    const part = (c: string) => el.querySelector<HTMLElement>(`:scope > .menu-in > .${c}`)!
    this.el = el
    this.variant = variant
    this.onGone = onGone
    this.body = el.querySelector<HTMLElement>(':scope > .menu-in')!
    this.under = part('menu-under')
    this.plate = part('menu-plate')
    this.face = this.plate.firstElementChild as HTMLElement
    this.box = part('menu-box')
    this.clip = part('menu-olds')
    this.olds = this.clip.firstElementChild as HTMLElement
    this.over = part('menu-over')
    this.anchor = measured(() => lookAt(anchor))
    scenes.add(this)
  }

  // ---- 给各版本用的 ----

  /** 动 el 的那一片。第一次叫时建好,之后都是同一个;给了新姿势就换上(此刻的样子要对得上) */
  piece(el: HTMLElement, pose: PoseOf, o: PieceOptions = {}): Piece {
    let p = this.pieces.get(el)
    if (p) {
      p.pose = pose
      if (o.origin && !p.busy) p.origin(...o.origin, o.at)
      return p
    }
    p = new Piece(el, pose, { ...o, start: o.start ?? (this.state === 'leaving' ? o.rest ?? 1 : 0) }, () => this.check())
    this.pieces.set(el, p)
    return p
  }
  /** 已经有的那一片 */
  has(el: HTMLElement) { return this.pieces.get(el) }
  /** 加一块装饰,不挡点击,菜单没了它也没了。under 在底板下面,over 在最上面;inside 放进别的装饰里 */
  deco(className: string, where: 'under' | 'over' | HTMLElement = 'over') {
    const home = typeof where === 'string' ? this[where] : where
    const had = [...home.children].find((e) => e.className === className)
    if (had) return had as HTMLElement
    const e = document.createElement('div')
    e.className = className
    home.append(e)
    this.onEnd(() => e.remove())
    return e
  }
  /** 先藏起来(按钮里的字飞出去了、标题等着字飞过来)。返回的函数放它出来;菜单没了也会放出来 */
  hide(el: Element) {
    el.setAttribute('data-menu-out', '')
    const back = () => {
      el.removeAttribute('data-menu-out')
      this.undo.delete(back)
    }
    this.undo.add(back)
    return back
  }
  /** 菜单彻底没了的时候收拾什么 */
  onEnd(fn: () => void) { this.undo.add(fn) }
  /** 看得见的那些行:长列表里滚出去的不用动 */
  get seen() {
    const top = this.box.scrollTop - this.scrolled
    return this.rows.filter(({ rect }) => {
      const y = rect.y - this.rect.y - top
      return y + rect.h > 0 && y < this.rect.h
    })
  }
  /** 量行的位置时列表滚到了哪 */
  private scrolled = 0
  /** 底板从 from 的大小变到现在的大小,半路再变也接得上;旧列表按底板的边裁。
   *  用裁切不用缩放:缩放会把圆角一起拉长 */
  resize(from: Rect, go: Go) {
    const had = this.pieces.get(this.face)
    const was = had?.busy && this.faceFrom && this.faceTo ? mix(this.faceFrom, this.faceTo, had.q) : from
    const to = this.rect
    this.faceFrom = was
    this.faceTo = to
    const x = Math.min(was.x, to.x)
    const y = Math.min(was.y, to.y)
    const all: Rect = { x, y, w: Math.max(was.x + was.w, to.x + to.w) - x, h: Math.max(was.y + was.h, to.y + to.h) - y }
    const round = parseFloat(getComputedStyle(this.face).borderTopLeftRadius) || 0
    // 底板先铺满新旧两个外框,再裁出此刻的那一块
    const cut = (box: Rect): PoseOf => (q) => {
      const r = mix(was, to, q)
      return { clipPath: `inset(${r.y - box.y}px ${box.x + box.w - r.x - r.w}px ${box.y + box.h - r.y - r.h}px ${r.x - box.x}px round ${round}px)` }
    }
    const face = this.face.style
    face.inset = `${all.y - to.y}px auto auto ${all.x - to.x}px`
    face.width = `${all.w}px`
    face.height = `${all.h}px`
    const move = (el: HTMLElement, pose: PoseOf, then?: () => void) => {
      this.pieces.get(el)?.clear()
      this.pieces.delete(el)
      return this.piece(el, pose, { steps: 1, start: 0 }).to(1, { ...go, then, fixed: true })
    }
    if (this.olds.childElementCount) move(this.clip, cut(to))
    return move(this.face, cut(all), () => {
      face.inset = face.width = face.height = ''
      go.then?.()
    })
  }
  /** 最新打开的是不是它。旧的正在走、新的已经开了时,页面归新的管 */
  get leads() { return lead === this }
  /** 让整页退后(goal 1)或回来(0)。旧菜单叫了不算 */
  page(look: PageLook, goal: number, go: Go) {
    if (this.leads) page.to(look, goal, go)
  }

  // ---- 给 AppMenu 用的 ----

  /** 量好位置摆上去 */
  place(keepSide = false) {
    const { el } = this
    if (this.anchor.el.isConnected) this.anchor.rect = measured(() => rectOf(this.anchor.el))
    el.removeAttribute('data-scroll')
    el.style.cssText = 'left:0;top:0'
    const { w, h } = rectOf(el)
    const own = this.variant.spot?.(this, w, h)
    if (own) {
      const { x, y, w: wide, h: tall } = own.rect
      this.up = own.up
      el.style.cssText = `left:${Math.round(x)}px;top:${Math.round(y)}px;width:${Math.ceil(wide)}px;height:${tall}px`
      el.toggleAttribute('data-scroll', h > tall + .5)
    } else {
      const a = this.anchor.rect
      // 手机上弹出键盘时只有看得见的那一块算数,不然输入框会被键盘盖住
      const vv = visualViewport
      const bottom = vv ? Math.min(innerHeight, vv.offsetTop + vv.height) : innerHeight
      const below = bottom - a.y - a.h - GAP - PAD
      // 按钮本身被键盘盖住了:菜单贴着键盘上沿
      const top = Math.min(a.y, bottom)
      const above = top - GAP - PAD
      if (keepSide) {
        // 换内容时尽量留在原来那一边,放不下就在里面滚
        const need = Math.min(h, 260)
        if ((this.up ? above : below) < need && (this.up ? below : above) >= need) this.up = !this.up
      } else this.up = h > below && (h <= above || above > below)
      const room = this.up ? above : below
      const tall = Math.min(h, room)
      this.start = a.x + a.w - w < PAD
      const x = clamp(this.start ? a.x : a.x + a.w - w, PAD, Math.max(PAD, innerWidth - w - PAD))
      const y = this.up ? top - GAP - tall : a.y + a.h + GAP
      el.style.cssText = `left:${Math.round(x)}px;top:${Math.round(y)}px;width:${Math.ceil(w)}px;height:${tall}px`
      el.toggleAttribute('data-scroll', h > room + .5)
    }
    el.toggleAttribute('data-up', this.up)
    this.rect = rectOf(el)
    const list = this.box.firstElementChild as HTMLElement
    this.form = list.matches('form') ? list : null
    this.scrolled = this.box.scrollTop
    this.rows = this.form ? [] : rowsIn(list, this.items())
  }

  /** 页面滚动时跟着按钮走 */
  track() {
    if (this.state !== 'open' || this.variant.spot || !this.anchor.el.isConnected) return
    const was = this.anchor.rect
    const now = measured(() => rectOf(this.anchor.el))
    const dx = now.x - was.x
    const dy = now.y - was.y
    if (!dx && !dy) return
    const move = (r: Rect): Rect => ({ ...r, x: r.x + dx, y: r.y + dy })
    this.anchor.rect = now
    this.el.style.left = `${parseFloat(this.el.style.left) + dx}px`
    this.el.style.top = `${parseFloat(this.el.style.top) + dy}px`
    this.rect = move(this.rect)
    for (const row of this.rows) row.rect = move(row.rect)
  }

  /** 弹层显示之前 */
  wake() {
    lead = this
    this.state = 'open'
    this.over_ = false
    this.trip++
    this.el.removeAttribute('data-leaving')
    this.el.inert = false
  }
  open() {
    if (!still()) this.run(() => this.variant.open(this))
  }
  pressed(row: Row) {
    if (!still()) this.run(() => this.variant.pressed?.(this, row))
  }
  leave(how: Outcome) {
    if (this.state !== 'open') return
    this.state = 'leaving'
    if (still()) return this.end()
    // 没有这个标记,弹层一关浏览器就立刻把它藏掉
    this.el.setAttribute('data-leaving', '')
    const trip = ++this.trip
    const done = () => {
      if (trip !== this.trip) return
      this.over_ = true
      this.check()
    }
    let wait: void | Promise<void> = undefined
    this.run(() => { wait = this.variant.close(this, how) })
    void Promise.resolve(wait).then(done, (e) => {
      console.error(e)
      done()
    })
  }

  /** 换内容之前:记下旧的那一组 */
  before() {
    return { el: this.box.firstElementChild as HTMLElement, rows: this.rows, rect: this.rect, top: this.box.scrollTop }
  }
  /** 换内容之后:旧的放回原来的位置,等它自己走开 */
  after(was: ReturnType<Scene['before']>, picked: Row | null) {
    this.box.scrollTop = 0
    this.place(true)
    if (still()) return
    const { x, y } = this.rect
    const olds = [...this.olds.children] as HTMLElement[]
    for (const o of olds.splice(0, olds.length - 1)) this.discard(o)
    for (const o of olds) {
      o.style.left = `${parseFloat(o.style.left) + was.rect.x - x}px`
      o.style.top = `${parseFloat(o.style.top) + was.rect.y - y}px`
    }
    const old = document.createElement('div')
    old.className = 'menu-box menu-old'
    old.inert = true
    old.setAttribute('aria-hidden', 'true')
    old.style.cssText = `left:${was.rect.x - x}px;top:${was.rect.y - y}px;width:${was.rect.w}px;height:${was.rect.h}px`
    old.append(was.el)
    this.olds.append(old)
    old.scrollTop = was.top
    this.run(() => this.variant.swap(this, { from: was.rect, old: { el: old, rows: was.rows }, picked }))
    this.check()
  }

  /** 某一版写坏了也不能影响用菜单 */
  private run(fn: () => void) {
    try {
      fn()
    } catch (e) {
      console.error(e)
      for (const p of this.pieces.values()) p.clear()
      this.pieces.clear()
    }
  }
  private discard(o: Element) {
    for (const [el, p] of [...this.pieces]) {
      if (!o.contains(el)) continue
      p.clear()
      this.pieces.delete(el)
    }
    o.remove()
  }
  private check() {
    for (const o of [...this.olds.children]) {
      if (![...this.pieces].some(([el, p]) => p.busy && o.contains(el))) this.discard(o)
    }
    if (this.state === 'leaving' && this.over_ && ![...this.pieces.values()].some((p) => p.busy)) this.end()
  }
  finish() {
    for (const p of [...this.pieces.values()]) p.finish()
    if (this.state === 'leaving') this.end()
  }
  end() {
    if (this.state === 'gone') return
    this.state = 'gone'
    this.trip++
    scenes.delete(this)
    this.el.removeAttribute('data-leaving')
    for (const p of this.pieces.values()) p.clear()
    this.pieces.clear()
    for (const fn of [...this.undo]) fn()
    this.undo.clear()
    if (this.leads) {
      lead = null
      if (page.target) page.back({ ms: 200, ease: IN })
    }
    this.onGone()
  }
}

function rowsIn(list: HTMLElement, items: (MenuItem | null)[]): Row[] {
  return [...list.querySelectorAll<HTMLElement>('.mi')].map((el, index) => {
    const inner = el.firstElementChild as HTMLElement
    return {
      el, in: inner, index, rect: rectOf(el), item: items[index] ?? null,
      icon: inner.querySelector<HTMLElement>(':scope > svg'),
      text: inner.querySelector<HTMLElement>(':scope > span'),
      note: inner.querySelector<HTMLElement>(':scope > small'),
    }
  })
}

function lookAt(el: HTMLElement): Anchor {
  const span = el.querySelector<HTMLElement>('span')
  const textEl = span?.getBoundingClientRect().width ? span : null
  return { el, textEl, text: textEl?.textContent?.trim() ?? '', rect: rectOf(el) }
}

// ---- 换页 ----
/** 点之前叫;点完、页面更新之后再叫它返回的函数,问有没有换页、新标题在哪 */
export function watchPage() {
  const before = app()?.querySelector(':scope > main')
  return (): Pick<Outcome, 'navigates' | 'title'> => {
    const main = app()?.querySelector<HTMLElement>(':scope > main')
    if (!main || main === before) return { navigates: false, title: () => Promise.resolve(null) }
    const title = titleOf(main)
    return { navigates: true, title: () => title }
  }
}
function titleOf(main: HTMLElement): Promise<Title | null> {
  const find = (): Title | null | undefined => {
    const el = main.querySelector<HTMLElement>('h1')
    if (!el) return undefined
    if (el.classList.contains('visually-hidden')) return null
    return { el, rect: measured(() => rectOf(el)), text: el.textContent?.trim() ?? '' }
  }
  const now = find()
  if (now !== undefined) return Promise.resolve(now)
  return new Promise((resolve) => {
    // 一放进来就量:再晚一步 turn.ts 就把它转开了
    const seen = new MutationObserver(() => {
      const t = find()
      if (t !== undefined) done(t)
    })
    const done = (t: Title | null) => {
      seen.disconnect()
      resolve(t)
    }
    seen.observe(main, { childList: true, subtree: true })
    requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => done(null))))
  })
}

/** 全部立刻收拾好:切到后台、换了一版 */
export function finishAll() {
  for (const s of [...scenes]) s.finish()
  page.finish()
}
