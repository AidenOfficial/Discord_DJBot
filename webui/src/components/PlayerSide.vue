<script setup lang="ts">
// 左边固定的这一栏(手机上是黄色卡片):正在放的歌和控制,在哪一页都在。
// 封面、歌名、歌手、点歌人各自按这一条的 uid 做 key:换歌时旧的那几样整个换下来,
// motion/glide.ts 拿它们做"旧的走、新的来"。
import { computed, ref, watch } from 'vue'
import type { CurrentItem } from '../api'
import { whoAsked } from '../composables/useAutopilot'
import { useNow } from '../composables/useNow'
import { useQueueMenus } from '../composables/useQueue'
import { useSeek } from '../composables/useSeek'
import { useSongMenu } from '../composables/useSongMenu'
import { queue, useStatus } from '../composables/useStatus'
import { toast } from '../composables/useToast'
import { selectedGuild } from '../guild'
import { modeLabel, t } from '../i18n'
import { aim } from '../motion/glide'
import { vProgress } from '../progress'
import CoverArt from './CoverArt.vue'
import PrepNote from './PrepNote.vue'
import SeekBar from './SeekBar.vue'
import WhoAsked from './WhoAsked.vue'

const props = defineProps<{ current: CurrentItem; lyricsOpen: boolean }>()
const emit = defineEmits<{ lyrics: [] }>()

const { status, syncedAt, control, editQueue } = useStatus()
// 正在放的这一首属于哪一组(Auto Autopilot 那句话)只在队列里写着
const asked = computed(() => whoAsked(queue.value.find((q) => q.uid === props.current.uid) ?? props.current))
const { title, artist } = useNow()
const { showPrep } = useSeek()
const { me, favoriteIds, toggleFav } = useSongMenu()
const { openCurrentMenu } = useQueueMenus()

// ---- 播放 / 暂停、模式:连着点的时候按刚点完的样子算,不等服务器回话 ----
const playing = ref(false)
watch(() => status.value?.play, (p) => { playing.value = !!p }, { immediate: true })
async function togglePlay() {
  playing.value = !playing.value
  if (!(await control({ action: playing.value ? 'resume' : 'pause' }))) playing.value = !!status.value?.play
}

function skip() {
  aim(false)
  void control({ action: 'skip' })
}
function previous() {
  aim(true)
  void editQueue({ action: 'previous' })
}

const MODES = ['one-shot', 'repeat', 'single', 'random', 'autoplay']
const MODE_ICON: Record<string, string> = {
  'one-shot': 'arrow-right', repeat: 'repeat', single: 'rotate-right', random: 'shuffle', autoplay: 'infinity',
}
const mode = ref('')
// 换到想要的模式常常要连点几下:一次只发一个,它回来后只发最后选中的,中间经过的不发;
// 发完之前状态里带回来的是旧模式,不拿来改按钮
let sendingMode = false
const showRealMode = () => { if (!sendingMode) mode.value = status.value?.mode ?? '' }
watch(() => status.value?.mode, showRealMode, { immediate: true })
async function nextMode() {
  mode.value = MODES[(MODES.indexOf(mode.value) + 1) % MODES.length]!
  toast(t('ctl.modeNow', { mode: modeLabel(mode.value) }))
  if (sendingMode) return
  sendingMode = true
  const guild = selectedGuild.value
  let sent = ''
  while (sent !== mode.value && guild === selectedGuild.value) {
    sent = mode.value
    if (!(await control({ action: 'mode', mode: sent }))) break
  }
  sendingMode = false
  showRealMode()
}

// ---- 音量 ----
const volume = ref(50)
let volumeTimer: ReturnType<typeof setTimeout> | undefined
watch(() => status.value?.volume, (v) => {
  if (v !== undefined && volumeTimer === undefined) volume.value = Math.round(v * 100)
}, { immediate: true })
function onVolume(e: Event) {
  volume.value = Number((e.target as HTMLInputElement).value)
  clearTimeout(volumeTimer)
  volumeTimer = setTimeout(async () => {
    await control({ action: 'volume', volume: volume.value / 100 })
    volumeTimer = undefined
  }, 150)
}

const isFav = computed(() => favoriteIds.value.has(props.current.id))
const hasLyrics = computed(() => !!props.current.lyrics && props.current.lyrics !== 'off')
</script>

<template>
  <aside v-progress class="side" :aria-label="t('np.label')">
    <CoverArt :key="`c${current.uid}`" :item="current" :title="title" large />
    <div class="ttl">
      <h2 :key="`t${current.uid}`">{{ title }}</h2>
      <div :key="`m${current.uid}`" class="meta">
        <span>{{ artist }}</span>
        <WhoAsked v-bind="asked" />
      </div>
    </div>
    <div class="prog">
      <PrepNote v-if="showPrep && status?.prep" :prep="status.prep" :synced-at="syncedAt" />
      <SeekBar v-else />
    </div>
    <div class="ctl">
      <button type="button" class="c-mode" :title="t('ctl.modeNow', { mode: modeLabel(mode) })" :aria-label="t('ctl.modeNow', { mode: modeLabel(mode) })" @click="nextMode">
        <Icon :icon="MODE_ICON[mode] ?? 'arrow-right'" />
      </button>
      <button type="button" class="c-prev" :title="t('ctl.previous')" :aria-label="t('ctl.previous')" @click="previous">
        <Icon icon="backward-step" />
      </button>
      <button type="button" class="c-play" :title="t(playing ? 'ctl.pause' : 'ctl.play')" :aria-label="t(playing ? 'ctl.pause' : 'ctl.play')" @click="togglePlay">
        <Icon :icon="playing ? 'pause' : 'play'" />
      </button>
      <button type="button" class="c-next" :title="t('ctl.skip')" :aria-label="t('ctl.skip')" @click="skip">
        <Icon icon="forward-step" />
      </button>
      <button
        v-if="me?.can_have_playlists"
        type="button"
        class="c-fav"
        :title="t(isFav ? 'fav.remove' : 'fav.add')"
        :aria-label="t('fav.add')"
        :aria-pressed="isFav"
        @click="toggleFav(current.id, { source: 'current' })"
      >
        <Icon :icon="isFav ? 'heart' : ['far', 'heart']" />
      </button>
    </div>
    <div class="c-vol">
      <label>
        <Icon :icon="volume ? 'volume-low' : 'volume-xmark'" />
        <input class="slider" type="range" min="0" max="100" :value="volume" :style="{ '--pct': `${volume}%` }" :aria-label="t('ctl.volume')" @input="onVolume">
        <output>{{ volume }}</output>
      </label>
      <button v-if="hasLyrics" type="button" :title="t('lyrics.title')" :aria-label="t('lyrics.title')" :aria-pressed="lyricsOpen" @click="emit('lyrics')">
        <Icon icon="microphone-lines" />
      </button>
      <button type="button" class="c-more" :title="t('common.more')" :aria-label="t('common.itemAction', { action: t('common.more'), title })" aria-haspopup="menu" @click="openCurrentMenu">
        <Icon icon="ellipsis" />
      </button>
    </div>
  </aside>
</template>
