// 全景("更多"):整页是一扇门,和换页同一条轴(窗口左边)、同一条曲线推开,门后面是屋子。
// 选项就排在按下去的地方:宽屏从页签正下方往下排,手机从页签正上方往上排,手不用走远。
// 页签上的字留在原处、变成屋子里的大标题;选了要换页的一项,那个字飞过去变成新页面的标题。
import {
  clamp, far, IN, lerp, measured, OUT, phone, rectOf,
  type Change, type Outcome, type PageLook, type Pose, type Rect, type Row, type Scene, type Title, type Variant,
} from './stage'
import './panorama.css'

/** 门开多少度:宽屏按菜单的位置算(spot),手机上固定 */
let angle = 70
const DOOR: PageLook = {
  name: 'panorama',
  app: (q) => `perspective(${far()}px) rotateY(${angle * q}deg)`,
  scrim: (q) => q,
  scrimTurns: true,
}
/** 页面右边那条边转过 deg 度之后落在窗口的哪 */
function edge(deg: number) {
  const r = (deg * Math.PI) / 180
  const W = innerWidth
  return (W * Math.cos(r) * far()) / (far() + W * Math.sin(r))
}
/** 门边让开菜单左边至少这么多。开得太小就不像一扇门了,太大剩下的那条页面点不准 */
const CLEAR = 28
const MIN = 50
const MAX = 78

// ---------------------------------------------------------------- 摆在哪

/** 行的左内边距:行里的字和页签上的字对齐 */
const INSET = 12
/** 手机上菜单上面要留给大标题 */
const HEAD_ROOM = 120
function spot(s: Scene, w: number, h: number) {
  const a = s.anchor.rect
  if (phone.matches) {
    angle = 70
    const bottom = a.y - 4
    const top = Math.max(HEAD_ROOM, bottom - h)
    const x = Math.max(edge(angle) + CLEAR / 2, innerWidth - w - 8)
    return { rect: { x, y: top, w: Math.min(w, innerWidth - x - 8), h: bottom - top }, up: true }
  }
  const t = s.anchor.textEl ? measured(() => rectOf(s.anchor.textEl!)) : a
  const x = clamp(t.x - INSET, 8, innerWidth - w - 8)
  let deg = MIN
  while (deg < MAX && edge(deg) > x - CLEAR) deg++
  angle = deg
  const y = a.y + a.h
  return { rect: { x, y, w, h: Math.min(h, innerHeight - y - 12) }, up: false }
}

// ---------------------------------------------------------------- 门

function swing(s: Scene, goal: number, go: { ms: number; ease: string; delay?: number }) {
  s.page(DOOR, goal, go)
}

// ---------------------------------------------------------------- 大标题

/** 原地浮上来 */
const rise = (q: number): Pose => ({ transform: `translate(0px, ${lerp(10, 0, q)}px) scale(1)`, opacity: clamp(q * 2) })
/** 宽屏:先在页签那个字的位置、同样大小,门推开时就地长大成标题。
 *  手机上标题在选项上面,从页签飞过去会穿过整列选项:原地浮上来 */
function headOf(s: Scene, text?: string) {
  const el = s.deco('p-head')
  if (!el.textContent) el.textContent = s.anchor.text
  // 宽屏上正好占着页签原来那一格
  if (!phone.matches) el.style.lineHeight = `${s.anchor.rect.h}px`
  if (text !== undefined && text !== el.textContent) {
    // 换成下一层的名字
    el.textContent = text
    return s.piece(el, rise, { steps: 4 }).set(0)
  }
  if (phone.matches || s.has(el)?.pose === rise) return s.piece(el, rise, { steps: 4 })
  const to: Rect = { x: s.rect.x + el.offsetLeft, y: s.rect.y + el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }
  const from = s.anchor.textEl ? measured(() => rectOf(s.anchor.textEl!)) : to
  // 字号比:页签上的字高对大标题的字高
  const k = parseFloat(getComputedStyle(s.anchor.textEl ?? el).fontSize) / parseFloat(getComputedStyle(el).fontSize)
  const dx = from.x - to.x
  const dy = from.y + from.h / 2 - (to.y + to.h / 2)
  el.style.transformOrigin = `0 50%`
  return s.piece(el, (q) => ({
    transform: `translate(${lerp(dx, 0, q)}px, ${lerp(dy, 0, q)}px) scale(${lerp(k, 1, q)})`,
    opacity: clamp(q * 4),
  }), { steps: 6 })
}

// ---------------------------------------------------------------- 一行行大字

/** 和页面同一条轴,从靠近人的那一侧转回来:起点在原位右边一点,不会扫过门边。
 *  手机上选项靠右,转多了会出窗口 */
const tilt = () => (phone.matches ? -9 : -24)
const rowPose = (q: number): Pose => ({
  transform: `perspective(${far()}px) rotateY(${tilt() * (1 - q)}deg)`,
  opacity: clamp(q * 2.5 - .5),
})
/** 竖轴还是窗口左边;高度取在这一行自己身上,行只左右走,不会往上飘到大标题上 */
const axis = (e: Element): [number, number] => {
  const r = e.getBoundingClientRect()
  return [0, r.top + r.height / 2]
}
const rowOf = (s: Scene, r: Row) => s.piece(r.in, rowPose, { origin: axis(r.el), at: r.el, steps: 6 })
const formOf = (s: Scene) => s.form && s.piece(s.form, rowPose, { origin: axis(s.box), at: s.box, steps: 6 })

function comeIn(s: Scene, wait: number) {
  formOf(s)?.to(1, { ms: 320, ease: IN, delay: wait })
  const seen = s.seen
  const step = Math.min(12, 60 / Math.max(1, seen.length - 1))
  // 离手最近的先到
  seen.forEach((r, i) => rowOf(s, r).to(1, { ms: 320, ease: IN, delay: wait + 20 + step * (s.up ? seen.length - 1 - i : i) }))
}

function open(s: Scene) {
  // 换页途中又点开:飞出去的那个字不飞了
  flights.get(s)?.()
  swing(s, 1, { ms: 420, ease: IN })
  headOf(s).to(1, { ms: 400, ease: IN })
  comeIn(s, 0)
}

/** 走的时候一下子就淡下去,不留在正合上的门上面 */
const LEAVE = 'cubic-bezier(.2, .7, .4, 1)'
function close(s: Scene, { picked, navigates, title }: Outcome) {
  if (picked && navigates) return depart(s, picked, title)
  const wait = picked ? 80 : 0
  if (picked) pulse(s, picked)
  s.seen.forEach((r) => rowOf(s, r).to(0, { ms: 140, ease: LEAVE, delay: r === picked ? wait : 0 }))
  formOf(s)?.to(0, { ms: 140, ease: LEAVE })
  headOf(s).to(0, { ms: 160, ease: LEAVE, delay: wait })
  // 换页时新页面翻进来用的那条曲线:一开始就走得快,后面慢慢停稳
  swing(s, 0, { ms: 360, ease: IN, delay: wait + 20 })
}

function pulse(s: Scene, r: Row) {
  if (!r.text) return
  const box = rectOf(r.text)
  s.piece(r.text, (q) => ({
    transform: `translateX(${.2 * Math.sin(Math.PI * q)}em) scale(${1 + .06 * Math.sin(Math.PI * q)})`, opacity: 1,
  }), { start: 0, steps: 10, origin: [box.x, box.y + box.h / 2] }).to(1, { ms: 170 })
}

/** 换页:选中的字飞成新标题,别的字和大标题先走,门同时合上 */
async function depart(s: Scene, picked: Row, title: Outcome['title']) {
  // 字从它停着的地方起飞;那一行的底色(手指按过留下的)跟着别的行一起走
  const from = picked.text && rectOf(picked.text)
  for (const r of s.seen) rowOf(s, r).to(0, { ms: 130, ease: LEAVE, delay: r === picked ? 40 : Math.abs(r.index - picked.index) * 5 })
  headOf(s).to(0, { ms: 130, ease: LEAVE })
  swing(s, 0, { ms: 440, ease: IN, delay: 30 })
  const t = await title()
  if (s.state !== 'leaving' || !picked.text || !from || !t) return
  await fly(s, picked.text, from, t)
}

const flights = new WeakMap<Scene, () => void>()
async function fly(s: Scene, text: HTMLElement, from: Rect, t: Title) {
  const bold = getComputedStyle(t.el)
  const size = parseFloat(getComputedStyle(text).fontSize) / parseFloat(bold.fontSize)
  const el = document.createElement('div')
  el.className = 'p-fly'
  el.style.cssText = `left:${t.rect.x - s.rect.x}px;top:${t.rect.y - s.rect.y}px;font:${bold.font};letter-spacing:${bold.letterSpacing};color:${bold.color}`
  const heavy = document.createElement('span')
  const light = document.createElement('i')
  heavy.textContent = light.textContent = t.text
  el.replaceChildren(heavy, light)
  s.over.append(el)
  const back = [s.hide(text), s.hide(t.el), () => el.remove()]
  flights.set(s, () => back.forEach((fn) => fn()))
  s.onEnd(() => el.remove())
  const dx = from.x - t.rect.x
  const dy = from.y + from.h / 2 - t.rect.h * size / 2 - t.rect.y
  const go = { ms: 370, ease: 'cubic-bezier(.4, .05, .12, 1)' }
  // rest 写成走不到的数:落地后停在那儿,等真标题来接
  s.piece(el, (q) => ({
    transform: `translate(${lerp(dx, 0, q)}px, ${lerp(dy, 0, q)}px) scale(${lerp(size, 1, q)})`,
  }), { rest: 2, start: 0, steps: 1 }).to(1, go)
  s.piece(heavy, (q) => ({ opacity: clamp(q * 2) }), { rest: 2, start: 0 }).to(1, go)
  s.piece(light, (q) => ({ opacity: clamp(2 - q * 2) }), { rest: 2, start: 0 }).to(1, go)
  // 真标题自己也在翻进来,等它转平了再换回去
  await new Promise(requestAnimationFrame)
  await Promise.allSettled(t.el.getAnimations().map((a) => a.finished))
}

/** 下一层(手机上的切换服务器):还在原来那个地方出来。旧的几行原地淡掉,不往门那边走 */
function swap(s: Scene, { old, picked }: Change) {
  s.piece(old.el, (q) => ({ transform: `translateY(${lerp(0, 8, q)}px)`, opacity: 1 - q }), { rest: 0, start: 0, steps: 1 })
    .to(1, { ms: 120, ease: OUT })
  headOf(s, picked?.item?.label.replace(/…$/, '') ?? s.anchor.text).to(1, { ms: 300, ease: IN, delay: 60 })
  comeIn(s, 60)
}

export default { spot, open, close, swap, pressed: pulse } satisfies Variant
