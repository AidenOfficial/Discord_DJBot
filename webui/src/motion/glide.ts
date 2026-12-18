// 切歌时的移动:从哪来到哪去。
// 下一首从队列那一行走到左边放大,放完的往左离开;按"上一首"时走同一条路倒回来。
// 做法是先量好换之前每样东西在哪(look),换完再让新的那份从旧位置走过来(song)。量的是屏幕上此刻的
// 位置,所以连着切歌会从半路接着走。
// 左边那一栏的封面、歌名按 uid 做 key(PlayerSide.vue):换歌后旧的那几个元素已经不归 Vue 管,
// 拿来当"正在离开的那一份"。队列里的行是同一个元素,只是换了位置。
import { rewindAt } from '../composables/useSeek'
import { useStatus } from '../composables/useStatus'
import { gliding, play, stop } from './play'

const WIDTH = 7
const damped = (t: number) => 1 - (1 + t) * Math.exp(-t)
/** 像弹簧一样起步、稳稳停住,不来回晃 */
const SPRING = `linear(${Array.from({ length: 41 }, (_, i) =>
  (damped((i / 40) * WIDTH) / damped(WIDTH)).toFixed(4)).join(',')})`
const DUR = 720
const QUICK = 480
// 上一次切歌还没走完、又在这么短时间里切,就是在连着快按:不再一份份地飞,不然几张封面几个歌名会叠成一团
const RAPID = 400
const SNAP = { duration: 200, easing: 'cubic-bezier(.2, .8, .2, 1)' }

const PARTS = ['cv', 't', 's', 'who'] as const
type Part = (typeof PARTS)[number]
const IN_SIDE: Record<Part, string> = {
  cv: ':scope > .cv:not([data-ghost])', t: '.ttl > h2', s: '.ttl .meta > span:first-child', who: '.ttl .who',
}
const IN_ROW: Record<Part, string> = { cv: '.cv', t: '.slot-t', s: '.slot-s', who: '.who' }

interface Spot { e: HTMLElement; x: number; y: number; w: number; h: number; k: number; wide: number; size: number; color: string }
interface Row { li: HTMLElement; y: number; h: number; ink: string; near: boolean; seen: boolean; parts: Partial<Record<Part, Spot | null>> }
interface Rows {
  /** data-uid → 那一行 */
  at: Map<string, Row>
  /** 折起来的歌单里第一首的 uid → 歌单那一行,只有封面是它的 */
  heads: Map<string, Row>
}
interface Box { e: HTMLElement; x: number; y: number; w: number; h: number }
export interface Look {
  uid: string | null
  order: string[]
  pos: number
  rows: Rows
  side: Box | null
  parts: Partial<Record<Part, Spot | null>>
  mini: HTMLElement | null
  /** "全部放完"那一行的位置 */
  end: number | null
  onNow: boolean
  moving: boolean
}

function spot(e: HTMLElement | null | undefined): Spot | null {
  if (!e?.offsetWidth) return null
  const r = e.getBoundingClientRect()
  const c = getComputedStyle(e)
  return {
    e, x: r.left, y: r.top, w: e.offsetWidth, h: e.offsetHeight, k: r.width / e.offsetWidth, wide: r.width,
    size: parseFloat(c.fontSize), color: c.color,
  }
}

function rowsOf(app: HTMLElement): Rows {
  const rows: Rows = { at: new Map(), heads: new Map() }
  const box = app.querySelector('main')?.getBoundingClientRect()
  if (!box) return rows
  for (const li of app.querySelectorAll<HTMLElement>('.slot[data-uid]')) {
    const r = li.getBoundingClientRect()
    const shown = r.height > 0
    const row: Row = {
      li, y: r.top, h: r.height, ink: '', parts: {},
      // 队列可能有上百行:离屏幕远的只记位置,不量细节也不播动画
      near: shown && r.bottom > box.top - 200 && r.top < box.bottom + 200,
      seen: shown && r.bottom > box.top + 10 && r.top < box.bottom - 10,
    }
    if (row.near) {
      row.ink = getComputedStyle(li).color
      for (const k of PARTS) row.parts[k] = spot(li.querySelector<HTMLElement>(IN_ROW[k]))
    }
    rows.at.set(li.dataset.uid!, row)
    if (li.dataset.head) rows.heads.set(li.dataset.head, { ...row, parts: { cv: row.parts.cv } })
  }
  return rows
}

const sideOf = (app: HTMLElement) => app.querySelector<HTMLElement>(':scope > .side')
const endOf = (app: HTMLElement) => app.querySelector<HTMLElement>('.slot.end')

/** 换之前的样子:页面更新之前那一刻量 */
export function look(app: HTMLElement, uid: string | null, order: string[]): Look {
  const side = sideOf(app)
  const r = side?.getBoundingClientRect()
  const parts: Look['parts'] = {}
  if (side) for (const k of PARTS) parts[k] = spot(side.querySelector<HTMLElement>(IN_SIDE[k]))
  return {
    uid, order, parts,
    pos: Number(side?.style.getPropertyValue('--p')) || 0,
    rows: rowsOf(app),
    side: side && r ? { e: side, x: r.left, y: r.top, w: r.width, h: r.height } : null,
    mini: app.querySelector<HTMLElement>(':scope > .mini'),
    end: endOf(app)?.getBoundingClientRect().top ?? null,
    onNow: app.classList.contains('on-now'),
    moving: gliding(),
  }
}

const at = (x: number, y: number, k = 1) => `translate(${x}px, ${y}px) scale(${k})`
interface Pose { x: number; y: number; k: number }
const REST: Pose = { x: 0, y: 0, k: 1 }

const fly = (e: Element, frames: Keyframe[], o: KeyframeAnimationOptions = {}, clean?: () => void) =>
  play('song', e, frames, { duration: DUR, easing: SPRING, ...o }, clean)

// 横着和竖着分开走,路线是弯的:出来时先离开队列再往下落,回去时先升到那一行再横着进去,
// 不会从别的歌上面斜穿过去
function travel(e: Element, a: Pose, b: Pose, out: boolean, fill: FillMode = 'backwards', clean?: () => void) {
  const x = { duration: out ? QUICK : DUR, fill }
  const y = { duration: out ? DUR : QUICK, fill, composite: 'add' as const }
  // 收尾挂在走得久的那一段上
  fly(e, [{ transform: `translateX(${a.x}px)` }, { transform: `translateX(${b.x}px)` }], x, out ? undefined : clean)
  fly(e, [{ transform: `translateY(${a.y}px) scale(${a.k})` }, { transform: `translateY(${b.y}px) scale(${b.k})` }], y, out ? clean : undefined)
}

function retire(e: HTMLElement) {
  e.getAnimations().forEach((a) => a.cancel())
  e.dataset.ghost = ''
  e.inert = true
  e.setAttribute('aria-hidden', 'true')
}
/** 把换下来的旧元素按原来的位置放回去,等它自己走开。返回收尾 */
function ghost(o: Spot, home: HTMLElement, under: boolean) {
  const { e } = o
  retire(e)
  e.style.cssText = `position:fixed;margin:0;left:${o.x}px;top:${o.y}px;width:${o.w + 1}px;height:${o.h}px;max-height:none;`
    + `transform-origin:0 0;color:${o.color};font-size:${o.size}px;pointer-events:none`
  if (under) home.prepend(e)
  else home.append(e)
  return () => e.remove()
}

/** 队列里的行各自挪到新位置 */
function rowsGlide(app: HTMLElement, was: Look, uid: string | null, fast: boolean): Rows {
  const now = rowsOf(app)
  const list = app.querySelector<HTMLElement>('.sched')
  if (!list) return now
  const changed = uid !== was.uid
  const end = endOf(app)
  // 歌单放到只剩一首时就不折了,同一个位置换了一种行
  const before = (id: string) => was.rows.at.get(id) ?? was.rows.heads.get(id) ?? was.rows.at.get(`g${id}`)
  // 叠在别的变形上面(add):这一行可能正翻进来,翻的照样翻完,挪的同时进行
  const slide = (e: Element, d: number) => {
    if (Math.abs(d) > .5) play('row', e, [{ transform: at(0, d) }, { transform: 'none' }], { ...(fast ? SNAP : { duration: DUR, easing: SPRING }), composite: 'add' })
  }
  if (end && was.end !== null) slide(end, was.end - end.getBoundingClientRect().top)

  if (fast) {
    // 正在放的那一行直接就位,其他行从此刻的位置赶过来,从它下面过
    for (const [id, n] of now.at) {
      const o = before(id)
      if (id === uid) play('row', n.li, [{ zIndex: 1 }, { zIndex: 1 }], SNAP)
      else if (o?.h && n.near) slide(n.li, o.y - n.y)
    }
    return now
  }

  const top = list.getBoundingClientRect().top
  for (const [id, n] of now.at) {
    const o = before(id)
    if (!n.near && !o?.near) continue
    if (o?.h) slide(n.li, o.y - n.y)
    else if (!n.h) continue
    else if (id === uid) slide(n.li, -n.h - 14)
    else if (id === was.uid) fly(n.li, [{ opacity: 0 }, { opacity: 0, offset: .35 }, { opacity: 1 }], { easing: 'linear', duration: QUICK })
    else if (was.rows.at.size) {
      // 新来的一行:往上浮是挪位置的一种,下一次队列变了从它此刻的位置接着挪;淡进来单独走完,不被打断
      slide(n.li, 14)
      play('fade', n.li, [{ opacity: 0 }, { opacity: 1 }], { duration: DUR * .6, easing: 'linear' })
    }
    if (changed && o?.ink && o.ink !== n.ink) fly(n.li, [{ color: o.ink }, { color: n.ink }], { delay: 70, duration: 130, easing: 'linear' })
  }
  for (const [id, o] of was.rows.at) {
    if (now.at.has(id) || !o.seen) continue
    const e = o.li
    // 放完的那一行往上离开;被移除的、并回歌单里的原地淡出
    const up = id === was.uid && !now.heads.has(id)
    retire(e)
    e.removeAttribute('data-uid')
    e.style.cssText += `;position:absolute;left:0;right:0;top:${o.y - top}px;height:${o.h}px`
    if (id === was.uid) e.dataset.bare = ''
    if (up) list.append(e)
    else list.prepend(e)
    fly(e, up ? [{ transform: 'none' }, { transform: at(0, -o.h - 14) }] : [{ opacity: 1 }, { opacity: 0 }],
      up ? { fill: 'both' } : { fill: 'both', duration: 160, easing: 'linear' }, () => e.remove())
  }
  // 黄色是"正在放"这个位置,留在原处不动,歌从它上面走过去
  const n = uid ? now.at.get(uid) : undefined
  const o = was.uid ? was.rows.at.get(was.uid) : undefined
  if (changed && n?.h) {
    const plate = document.createElement('li')
    plate.className = 'plate'
    plate.setAttribute('aria-hidden', 'true')
    plate.style.cssText = `top:${n.y - top}px;height:${n.h}px`
    list.prepend(plate)
    n.li.dataset.bare = ''
    fly(plate, [{ transform: `scaleY(${o?.h ? o.h / n.h : 1})` }, { transform: 'none' }], {}, () => {
      plate.remove()
      delete n.li.dataset.bare
    })
  }
  return now
}

// ---- 进度条滑回开头,不是一下跳过去 ----
let rewinding = 0
function rewindBar(from: number) {
  cancelAnimationFrame(rewinding)
  const { progress } = useStatus()
  const t0 = performance.now()
  const step = (t: number) => {
    const x = Math.min(1, Math.max(0, (t - t0) / 420))
    if (x === 1) { rewindAt.value = null; return }
    rewindAt.value = progress.value + (from - progress.value) * (1 - x) ** 3
    rewinding = requestAnimationFrame(step)
  }
  step(t0)
}
export function stopRewind() {
  cancelAnimationFrame(rewinding)
  rewindAt.value = null
}

/** 第一首歌进来,或者全部放完:左边这一栏整块滑进滑出 */
function panel(app: HTMLElement, was: Look, phone: boolean) {
  const side = sideOf(app)
  const r = side?.getBoundingClientRect()
  const b = r ? { x: r.left, y: r.top, w: r.width, h: r.height } : was.side!
  const off = { transform: phone ? at(0, b.y > innerHeight / 2 ? b.h : -b.h) : at(-b.w, 0) }
  const on = { transform: 'none' }
  if (!phone) {
    for (const e of app.querySelectorAll(':scope > .head, :scope > .alerts, :scope > main')) {
      fly(e, [{ transform: at(side ? -b.w : b.w, 0) }, on])
    }
  }
  if (side) return fly(side, [off, on])
  const { e } = was.side!
  const old = document.createElement('div')
  if (was.onNow) old.className = 'on-now'
  retire(e)
  e.style.cssText += `;position:fixed;left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;z-index:1`
  old.append(e)
  document.body.append(old)
  fly(e, [on, off], { fill: 'both' }, () => old.remove())
}

// ---- 往前还是往回 ----
let aimed = { back: false, at: -1e9 }
/** 自己按的下一首、上一首:方向是确定的,不用猜 */
export function aim(back: boolean) {
  aimed = { back, at: performance.now() }
}
/** 别人切的、自己放完的:刚才那首还排着、新的这首原来不在后面(或者排在最后一个),就是往回 */
function goesBack(was: Look, uid: string | null, order: string[]) {
  if (performance.now() - aimed.at < 3000) return aimed.back
  const from = uid === null ? -1 : was.order.indexOf(uid)
  return order.includes(was.uid ?? '') && (from < 0 || (from > 1 && from === was.order.length - 1))
}

let lastAt = -1e9
function rapid(was: Look) {
  const now = performance.now()
  const yes = was.moving && now - lastAt < RAPID
  lastAt = now
  return yes
}

/** 换完之后:每样东西从 was 里的位置走到现在的位置 */
export function song(app: HTMLElement, was: Look, uid: string | null, order: string[], phone: boolean) {
  if (uid === was.uid) {
    // 只是队列变了:正在走的切歌动画不去碰它
    stop('row')
    rowsGlide(app, was, uid, false)
    return
  }
  const fast = rapid(was)
  // 再往前的切歌都让位,同时最多只有一旧一新。翻页不算:正在翻进来的让它翻完
  stop('song')
  stop('row')
  const now = rowsGlide(app, was, uid, fast)
  const side = sideOf(app)
  if (!side !== !was.side) return panel(app, was, phone)
  if (!side || !was.side) return
  rewindBar(was.pos)
  const back = goesBack(was, uid, order)

  if (fast) {
    const push = back ? -18 : 18
    for (const k of PARTS) {
      const e = side.querySelector(IN_SIDE[k])
      if (e) fly(e, [{ transform: at(push, 0) }, { transform: 'none' }], SNAP)
    }
    const o = was.parts.cv
    if (o) {
      const done = ghost(o, side, true)
      fly(o.e, [{ transform: at(0, 0, o.k), opacity: 1 }, { transform: at(-push, 0, o.k), opacity: 0 }], { duration: 120, easing: 'linear', fill: 'both' }, done)
    }
    return
  }

  const edge = was.side.x + was.side.w
  const src = was.rows.at.get(uid!) ?? was.rows.heads.get(uid!)
  const dst = now.at.get(was.uid!) ?? now.heads.get(was.uid!)
  // 手机底部的小条太窄,封面和歌名一起滑,不然封面会压过歌名
  const bar = phone && was.side.y > innerHeight / 2
  for (const k of PARTS) {
    const cover = k === 'cv'
    const n = spot(side.querySelector<HTMLElement>(IN_SIDE[k]))
    const o = was.parts[k]
    // 点歌人离得最远,横穿整排会乱,就在原处淡入
    const a = k !== 'who' && src?.seen ? src.parts[k] : null
    const b = k !== 'who' && dst?.seen ? dst.parts[k] : null
    const tiny = (r: Spot): Pose => (cover && !bar ? { x: edge - r.x - r.w * .35, y: r.h * .325, k: .35 } : { x: 40, y: 0, k: 1 })
    if (n) {
      if (a) {
        travel(n.e, { x: a.x - n.x, y: a.y - n.y, k: cover ? a.wide / n.w : a.k * a.size / n.size }, REST, true)
        if (a.color !== n.color) fly(n.e, [{ color: a.color }, { color: n.color }], { duration: 110, easing: 'linear' })
      } else if (k === 'who' && src?.seen) {
        fly(n.e, [{ opacity: 0 }, { opacity: 0, offset: .4 }, { opacity: 1 }], { easing: 'linear', duration: QUICK })
      } else if (back) {
        travel(n.e, { x: -n.x - n.w - 24, y: 0, k: 1 }, REST, false)
      } else {
        travel(n.e, tiny(n), REST, true)
        fly(n.e, [{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'linear' })
      }
    }
    if (!o) continue
    const here: Pose = { x: 0, y: 0, k: o.k }
    const done = ghost(o, side, !b)
    const fade = (duration: number, clean?: () => void) =>
      fly(o.e, [{ opacity: 1 }, { opacity: 0 }], { duration, easing: 'linear', fill: 'both' }, clean)
    if (b) {
      travel(o.e, here, { x: b.x - o.x, y: b.y - o.y, k: cover ? b.wide / o.w : b.size / o.size }, false, 'both', done)
      if (o.color !== b.color) fly(o.e, [{ color: o.color }, { color: b.color }], { delay: 210, duration: 90, easing: 'linear', fill: 'both' })
    } else if (k === 'who' && back) {
      fade(140, done)
    } else if (back) {
      travel(o.e, here, tiny(o), false, 'both')
      fade(300, done)
    } else {
      if (!cover) fade(220)
      travel(o.e, here, { x: -o.x - o.w * o.k - 24, y: 0, k: o.k }, false, 'both', done)
    }
  }
  // 封面和歌名走了,那一行等它们落定再补上;倒回来时等它们到了再出现。同一样东西不会同时有两份
  const row = back ? dst : src?.seen ? now.at.get(uid!) : undefined
  if (!row?.seen) return
  for (const k of ['cv', 't', 's'] as const) {
    const p = row.parts[k]
    if (p) {
      fly(p.e, back
        ? [{ opacity: 0 }, { opacity: 0, offset: .86 }, { opacity: 1, offset: .87 }, { opacity: 1 }]
        : [{ opacity: 0 }, { opacity: 0, offset: .45 }, { opacity: 1, offset: .8 }, { opacity: 1 }], { easing: 'linear' })
    }
  }
}

/** Discord 小窗里切歌:整块往一边推 */
export function mini(app: HTMLElement, was: Look, uid: string | null, order: string[]) {
  if (uid === was.uid) return
  const fast = rapid(was)
  const d = goesBack(was, uid, order) ? -1 : 1
  stop('song')
  stop('row')
  const e = app.querySelector(':scope > .mini')
  const old = was.mini
  if (!e || !old || old === e) return
  if (fast) return fly(e, [{ transform: at(18 * d, 0) }, { transform: 'none' }], SNAP)
  retire(old)
  old.style.cssText = 'position:fixed;inset:0'
  app.append(old)
  fly(old, [{ transform: 'none' }, { transform: `translateX(${-100 * d}%)` }], { fill: 'both' }, () => old.remove())
  fly(e, [{ transform: `translateX(${100 * d}%)` }, { transform: 'none' }])
}
