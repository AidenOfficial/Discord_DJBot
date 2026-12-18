// 翻页:菜单是一页纸,合页在左边,和整页同一侧。一行行跟着转过来,整页退到后面。
// 选了要换页的那一项,这页纸就跟着旧页面一起绕窗口左边那条轴翻走。
import {
  clamp, far, IN, lerp, OUT, rectOf,
  type Change, type Outcome, type PageLook, type PoseOf, type Rect, type Row, type Scene, type Variant,
} from './stage'
import './flip.css'

const PAGE: PageLook = {
  name: 'flip',
  app: (q) => {
    const s = lerp(1, .955, q)
    return `perspective(${far()}px) rotateY(${5 * q}deg) translateX(${innerWidth * (1 - s) / 2}px) scale(${s})`
  },
  scrim: (q) => .46 * q,
}
/** 小的那一版:整页只退一半,时间短两成 */
const BACK = .45
const k = .82

// 纸不大,视距要短,转起来才看得出远近
const EYE = 640
/** 0 立在远处那一侧、1 摊平、2 继续往前翻过去(和整页翻走同一个方向) */
const leafPose = (deg: number, show = 6): PoseOf => (q) => ({
  transform: `perspective(${EYE}px) rotateY(${q <= 1 ? deg * (1 - q) : -74 * (q - 1)}deg)`,
  opacity: q <= 1 ? clamp(q * show) : clamp((2 - q) * 1.9),
})
const hinge = (r: Rect): [number, number] => [r.x, r.y + r.h / 2]

function parts(s: Scene) {
  const deg = 72
  const o = { origin: hinge(s.rect), at: s.el }
  const light = s.deco('a-light')
  return {
    leaf: s.piece(s.plate, leafPose(deg), o),
    sheen: s.piece(light, leafPose(deg), o),
    // 影子贴在页面上:纸立着时窄,摊平了才铺开
    shade: s.piece(s.deco('a-shade', 'under'), (q) => ({ transform: `scaleX(${lerp(.3, 1, q)})`, opacity: q * q }), o),
    dim: s.piece(s.deco('a-dim', light), (q) => ({ opacity: .8 * (1 - q) ** 1.4 }), { steps: 12 }),
    edge: s.piece(s.deco('a-edge', light), (q) => ({ opacity: .8 * Math.sin(Math.PI * clamp(q)) }), { steps: 12 }),
    beam: s.piece(s.deco('a-beam', light), (q) => ({
      transform: `translateX(${lerp(95, -95, q)}%)`, opacity: Math.sin(Math.PI * clamp(q)),
    }), { steps: 12 }),
  }
}
/** 一行一片,越往下多转一点 */
const rowOf = (s: Scene, r: Row, i: number, at: Rect = s.rect, start?: number) =>
  s.piece(r.in, leafPose(74 + Math.min(i, 8) * 4, 3), { origin: hinge(at), at: r.el, steps: 12, start })
const formOf = (s: Scene, form: HTMLElement) => s.piece(form, leafPose(80, 3), { origin: hinge(s.rect), at: s.el })
/** 一行晚一点,行多的时候挤紧,总共不超过 120 毫秒 */
const gap = (n: number) => Math.min(22, 120 / Math.max(1, n - 1))

function open(s: Scene) {
  const { leaf, sheen, shade, dim, edge, beam } = parts(s)
  // 整页翻走那个动作可能正做到一半
  s.has(s.body)?.to(0, { ms: 220, ease: IN })
  for (const p of [leaf, sheen, dim, edge]) p.to(1, { ms: 380 * k, ease: IN })
  beam.to(1, { ms: 390 * k, ease: 'cubic-bezier(.3, .45, .5, 1)' })
  shade.to(1, { ms: 360 * k, ease: IN })
  if (s.form) formOf(s, s.form).to(1, { ms: 340, ease: IN })
  const seen = s.seen
  seen.forEach((r, i) => rowOf(s, r, i).to(1, { ms: 285 * k, ease: IN, delay: (14 + gap(seen.length) * i) * k }))
  s.page(PAGE, BACK, { ms: 400 * k, ease: IN })
}

const SHUT = 'cubic-bezier(.45, 0, .8, .55)'
function close(s: Scene, how: Outcome) {
  const { picked, navigates } = how
  if (picked) tap(s, picked)
  if (navigates) return turnAway(s, picked)
  const { leaf, sheen, shade, dim, edge, beam } = parts(s)
  const wait = picked ? 60 : 0
  beam.set(0)
  for (const p of [leaf, sheen, dim, edge]) p.to(0, { ms: 165, ease: SHUT, delay: wait })
  shade.to(0, { ms: 150, ease: SHUT, delay: wait })
  if (s.form) formOf(s, s.form).to(0, { ms: 150, ease: SHUT, delay: wait })
  const seen = s.seen
  seen.forEach((r, i) => {
    if (r === picked) rowOf(s, r, i).to(0, { ms: 140, ease: SHUT, delay: wait + 10 })
    else if (picked) rowOf(s, r, i).to(0, { ms: 120, ease: OUT, delay: order(seen, i, picked, 40) })
    else rowOf(s, r, i).to(0, { ms: 135, ease: SHUT, delay: (seen.length - 1 - i) * Math.min(5, 30 / seen.length) })
  })
  s.page(PAGE, 0, { ms: 250, ease: IN, delay: wait / 2 })
}
/** 离选中的那一行最远的先走,最近的最后;全部在 total 毫秒里出发 */
function order(rows: Row[], i: number, picked: Row, total: number) {
  const far = Math.max(1, ...rows.map((r) => Math.abs(r.index - picked.index)))
  return total * (1 - Math.abs(rows[i]!.index - picked.index) / far)
}

/** 和旧页面是同一次翻页:同一条轴、同一个角度、同一条曲线,出发时间也照它在窗口里的位置算(见 turn.ts 的 throwOut) */
function turnAway(s: Scene, picked: Row | null) {
  const W = far()
  const { x, y } = s.rect
  s.piece(s.body, (q) => ({
    transform: `perspective(${W}px) rotateY(${-50 * q}deg)`, opacity: clamp((1 - q) / .45),
  }), { rest: 0, origin: [0, innerHeight / 2], at: s.el, steps: 20 })
    .to(1, { ms: 170, ease: OUT, delay: 60 * (y / innerHeight * .8 + x / innerWidth * .2) })
  const { shade } = parts(s)
  shade.to(0, { ms: 170, ease: OUT })
  const seen = s.seen
  seen.forEach((r, i) => {
    if (picked && r !== picked) rowOf(s, r, i).to(2, { ms: 130, ease: OUT, delay: order(seen, i, picked, 45) })
  })
  s.page(PAGE, 0, { ms: 400, ease: IN })
}

/** 点到了:那一行从合页那边亮过去 */
function tap(s: Scene, r: Row) {
  const e = s.deco('a-tap')
  // 等服务器回话时已经亮过了
  if (s.has(e)?.busy) return
  const b = rectOf(r.el)
  e.style.cssText = `left:${b.x - s.rect.x}px;top:${b.y - s.rect.y}px;width:${b.w}px;height:${b.h}px`
  const p = s.piece(e, (q) => ({
    transform: `scaleX(${clamp(q * 2.6, .02)})`, opacity: .34 * Math.min(1, q * 8) * (1 - clamp((q - .4) / .6)),
  }), { start: 0, steps: 20 })
  p.set(0)
  e.style.transformOrigin = '0 50%'
  p.to(1, { ms: 190, ease: 'ease-out' })
}

/** 旧的那几行往前翻过去,新的从后面转过来 */
function swap(s: Scene, { from, old, picked }: Change) {
  const to = s.rect
  s.resize(from, { ms: 300, ease: IN })
  const shade = s.piece(s.deco('a-shade', 'under'), (q) => ({
    transform: `translate(${lerp(from.x - to.x, 0, q)}px, ${lerp(from.y - to.y, 0, q)}px) scale(${lerp(from.w / to.w, 1, q)}, ${lerp(from.h / to.h, 1, q)})`,
    opacity: 1,
  }))
  shade.set(0).origin(to.x, to.y, s.el).to(1, { ms: 300, ease: IN })
  const win = rectOf(old.el)
  const gone = old.rows.filter((r) => { const b = rectOf(r.el); return b.y + b.h > win.y && b.y < win.y + win.h })
  gone.forEach((r, i) => {
    const last = r === picked
    // 滚动之后才露出来的那些行还没有动过,从摊平的样子开始
    rowOf(s, r, i, from, 1).to(2, { ms: last ? 130 : 110, ease: OUT, delay: picked ? order(gone, i, picked, 28) : i * 3 })
  })
  if (!gone.length) s.piece(old.el, (q) => leafPose(0)(1 + q), { rest: 0, origin: hinge(from) }).to(1, { ms: 130, ease: OUT })
  if (s.form) formOf(s, s.form).to(1, { ms: 290, ease: IN, delay: 110 })
  const seen = s.seen
  const step = gap(seen.length)
  seen.forEach((r, i) => rowOf(s, r, i).to(1, { ms: 300, ease: IN, delay: 70 + step * i }))
}

function pressed(s: Scene, row: Row) { tap(s, row) }

export default { open, close, swap, pressed } satisfies Variant
