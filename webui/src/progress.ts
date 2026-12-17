// v-progress:把播放进度(0-1)写成元素上的 --p,黄色那一行、手机底部的小条、小窗的细线用它画。
// 直接写样式,不经过组件渲染:不然每 0.25 秒整张时间表都要重算一遍。
import { effectScope, watchEffect, type Directive } from 'vue'
import { useSeek } from './composables/useSeek'

const bars = new Set<HTMLElement>()
let shown = 0
let wired = false

function wire() {
  if (wired) return
  wired = true
  effectScope(true).run(() => {
    const { shownProgress } = useSeek()
    watchEffect(() => {
      shown = shownProgress.value
      for (const el of bars) el.style.setProperty('--p', String(shown))
    }, { flush: 'post' })
  })
}

function set(el: HTMLElement, on: boolean | undefined) {
  if (on === false) {
    if (bars.delete(el)) el.style.removeProperty('--p')
    return
  }
  wire()
  bars.add(el)
  el.style.setProperty('--p', String(shown))
}

/** v-progress 或 v-progress="是不是正在放的那一行" */
export const vProgress: Directive<HTMLElement, boolean | undefined> = {
  mounted: (el, { value }) => set(el, value),
  updated: (el, { value, oldValue }) => { if (value !== oldValue) set(el, value) },
  beforeUnmount: (el) => { bars.delete(el) },
}
