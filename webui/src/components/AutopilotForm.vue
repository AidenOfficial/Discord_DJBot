<script setup lang="ts">
// 说一句话开 Auto Autopilot。三种样子,输入框始终是同一个元素(说完一句,"开始"换成"换一句"时焦点不丢):
// big = 队列空着的那一页;row = 队列最后一行里点开的;change = 已经开着,换一句。
// 按钮和那几句现成的话都紧挨着输入框,鼠标不用跑远。
import { computed, ref } from 'vue'
import { autopilot, libraryEmpty, startAutopilot, VIBE_MAX } from '../composables/useAutopilot'
import { t } from '../i18n'
import type { Key } from '../i18n/en'
import FaceText from './FaceText.vue'

const props = defineProps<{ kind: 'big' | 'row' | 'change' }>()
const emit = defineEmits<{ search: []; close: [] }>()

const input = ref<HTMLInputElement | null>(null)
const text = ref('')
const aiOff = computed(() => autopilot.value.ai === 'off')
const EXAMPLES: Key[] = ['ap.ex1', 'ap.ex2', 'ap.ex3']
/** 这个服务器说过的话;一句都没有时给几句例子 */
const chips = computed(() => (autopilot.value.recent.length ? autopilot.value.recent : EXAMPLES.map((k) => t(k))))
const placeholder = computed(() => t(props.kind !== 'change' ? 'ap.ask' : autopilot.value.vibe ? 'ap.askAgain' : 'ap.askOn'))

function go(said = text.value) {
  if (!said.trim()) return input.value?.focus()
  text.value = ''
  void startAutopilot(said)
}

// 手机:键盘弹出来时把输入框挪到键盘上面(.main 在输入时底下多留了一截,见 shell.css)
const coarse = matchMedia('(pointer: coarse)')
function keepInView() {
  if (!coarse.matches || !window.visualViewport) return
  const vv = window.visualViewport
  const fit = () => {
    const form = input.value?.closest('form')
    if (!form || document.activeElement !== input.value) return
    const over = form.getBoundingClientRect().bottom - (vv.offsetTop + vv.height) + 12
    if (over > 0) form.closest('.main')?.scrollBy({ top: over })
  }
  vv.addEventListener('resize', fit, { once: true })
  setTimeout(fit, 400)
}

defineExpose({
  focus: () => input.value?.focus(),
  /** 只把输入框那一行挪进来:滚得最多一行,按下去的地方停着的是原来那个按钮或输入框,
   *  不会是"直接 Autopilot"或那几句现成的话(连点第二下就直接开了) */
  reveal: () => input.value?.closest('.apf-line')?.scrollIntoView({ block: 'nearest' }),
})
</script>

<template>
  <form class="apf" :class="`apf-${kind}`" @submit.prevent="go()">
    <div class="apf-line">
      <label class="field apf-field">
        <input
          ref="input"
          v-model="text"
          type="text"
          :maxlength="VIBE_MAX"
          :placeholder="placeholder"
          :aria-label="placeholder"
          :disabled="aiOff"
          enterkeyhint="go"
          autocomplete="off"
          @keydown.esc="emit('close')"
          @focus="keepInView"
        >
      </label>
      <button v-if="kind === 'change'" type="submit" class="btn apf-go" :title="t('ap.send')" :aria-label="t('ap.send')">
        <Icon icon="arrow-right" />
      </button>
      <button v-else type="submit" class="btn btn-main apf-go" :disabled="aiOff">{{ t('ap.vibe') }}</button>
    </div>
    <template v-if="kind !== 'change'">
      <p v-if="aiOff" class="apf-note"><FaceText :text="t('ap.aiOff')" /></p>
      <div class="apf-more">
        <ul v-if="!aiOff" class="apf-chips" role="list">
          <li v-for="s in chips" :key="s">
            <button type="button" class="apf-chip" @click="go(s)">{{ s }}</button>
          </li>
        </ul>
        <div class="apf-alt">
          <button type="button" class="btn" :title="t('ap.plainTitle')" @click="startAutopilot()">
            <Icon icon="infinity" />{{ t('ap.plain') }}
          </button>
          <button v-if="kind === 'big'" type="button" class="btn" @click="emit('search')">
            <Icon icon="magnifying-glass" />{{ t('queue.goSearch') }}
          </button>
        </div>
      </div>
      <p v-if="libraryEmpty" class="apf-note" role="status">
        <FaceText :text="t(aiOff ? 'ap.emptyLibraryNoAi' : 'ap.emptyLibrary')" />
      </p>
    </template>
  </form>
</template>
