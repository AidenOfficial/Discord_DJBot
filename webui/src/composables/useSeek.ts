// 进度条的状态。进度条、黄色那一行底下的细线、歌词都要知道拖到了哪里,所以放在模块里共享。
import { computed, effectScope, ref, watch } from 'vue'
import { useStatus } from './useStatus'

/** 拖动 / 键盘调整中的目标位置(秒);null = 没在调整 */
const dragAt = ref<number | null>(null)
/** 切歌时进度条滑回开头(motion/ 里用);0-1,null = 没在滑 */
export const rewindAt = ref<number | null>(null)
/** 刚跳转:ffmpeg 重新打开文件的那几秒不显示准备进度 */
const seekingSince = ref(0)
let keyTimer: ReturnType<typeof setTimeout> | undefined
let wired = false

export function useSeek() {
  const { status, clock, control } = useStatus()
  if (!wired) {
    wired = true
    // 不挂在任何组件上:组件卸载再挂载时不会重复注册
    effectScope(true).run(() => {
      watch(() => status.value?.prep, (prep) => {
        if (!prep) seekingSince.value = 0
      })
      watch(() => status.value?.current?.uid, () => {
        dragAt.value = null
        seekingSince.value = 0
      })
    })
  }

  const duration = computed(() => status.value?.current?.duration || 0)
  const canSeek = computed(() => duration.value > 0)
  const shownPlayhead = computed(() =>
    dragAt.value ?? (rewindAt.value === null ? clock.playhead : rewindAt.value * duration.value))
  /** 0-1 */
  const shownProgress = computed(() => rewindAt.value !== null && dragAt.value === null
    ? rewindAt.value
    : duration.value ? Math.min(1, Math.max(0, shownPlayhead.value / duration.value)) : 0)

  function clampSeek(seconds: number) {
    return Math.min(Math.max(0, duration.value - 1), Math.max(0, seconds))
  }

  async function seek(position: number) {
    clearTimeout(keyTimer)
    seekingSince.value = performance.now()
    clock.playhead = position
    // 直播、已经切歌时会失败:run() 会重新问一次真实位置
    await control({ action: 'seek', position })
    dragAt.value = null
  }

  /** 键盘和读屏手势:先只移动预览位置,停手 0.4 秒再真正跳转(每次跳转都要重启 ffmpeg) */
  function scheduleSeek(target: number) {
    dragAt.value = target
    clearTimeout(keyTimer)
    keyTimer = setTimeout(() => {
      if (dragAt.value !== null) void seek(dragAt.value)
    }, 400)
  }

  const showPrep = computed(() => {
    if (!status.value?.current || !status.value.prep) return false
    return !seekingSince.value || performance.now() - seekingSince.value > 4000
  })

  return { dragAt, duration, canSeek, shownPlayhead, shownProgress, clampSeek, seek, scheduleSeek, showPrep }
}
