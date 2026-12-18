// 屏幕底下的一句话提示("已加入队列:……"),同时念给读屏。
import { ref } from 'vue'
import { announce } from './useAnnounce'

const SHOW_MS = 2600
export const toastText = ref('')
export const toastOn = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

/** error:没做成的事,多留一会儿,读屏立刻念 */
export function toast(text: string, options: { error?: boolean } = {}) {
  toastText.value = text
  toastOn.value = true
  announce(text, { assertive: options.error })
  clearTimeout(timer)
  timer = setTimeout(() => { toastOn.value = false }, options.error ? SHOW_MS * 2 : SHOW_MS)
}
