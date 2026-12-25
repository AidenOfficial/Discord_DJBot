// 动画的账本:正在播的都记在这里,想停随时能停,停下来一定是最终的样子。
// 每段动画带着自己的收尾(拿掉旧的那一份、去掉临时标记),播完和被打断走的是同一段收尾。

export const calm = matchMedia('(prefers-reduced-motion: reduce)')
export const phone = matchMedia('(max-width: 719px)')
/** Discord 小窗 */
export const pip = matchMedia('(max-height: 300px)')

/** row:队列里的行挪位置,队列一变就重新算;fade:新来的一行淡进来,一直走完;song:跟着这一次切歌走的;
 *  turn:整页或一块翻进翻出 */
type Kind = 'row' | 'fade' | 'song' | 'turn'
interface Flight { a: Animation; kind: Kind; clean?: () => void }

const flights = new Set<Flight>()
let host: HTMLElement | null = null

/** 播切歌动画时 .app 上有 data-flying(shell.css 用它把左边那一栏抬到上面、不裁切) */
export function setHost(el: HTMLElement | null) {
  host = el
}
export const gliding = () => [...flights].some((f) => f.kind !== 'turn')

function land(f: Flight) {
  if (!flights.delete(f)) return
  f.clean?.()
  host?.toggleAttribute('data-flying', gliding())
}

export function play(kind: Kind, e: Element, frames: Keyframe[], options: KeyframeAnimationOptions, clean?: () => void) {
  const a = e.animate(frames, { fill: 'backwards', ...options })
  const f: Flight = { a, kind, clean }
  flights.add(f)
  if (kind !== 'turn') host?.toggleAttribute('data-flying', true)
  a.onfinish = () => land(f)
  return a
}

/** 停掉某一种(不写 = 全部),东西直接到它该在的地方 */
export function stop(kind?: Kind) {
  for (const f of [...flights]) {
    if (kind && f.kind !== kind) continue
    f.a.onfinish = null
    f.a.cancel()
    land(f)
  }
}
