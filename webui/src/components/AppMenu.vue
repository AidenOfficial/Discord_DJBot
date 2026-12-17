<script setup lang="ts">
// 弹出菜单(见 composables/useMenu.ts)。放在顶层(popover),不会被滚动区裁掉;
// 点外面、Esc 由浏览器关,关掉后焦点回到打开它的按钮。
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { menuRequest, type MenuContent, type MenuForm, type MenuItem } from '../composables/useMenu'

const el = ref<HTMLElement | null>(null)
const content = ref<MenuContent>([])
const items = computed(() => (Array.isArray(content.value) ? content.value as MenuItem[] : []))
const form = computed(() => (Array.isArray(content.value) ? null : content.value as MenuForm))
const text = ref('')
const label = ref('')
let anchor: HTMLElement | null = null
/** 按住已经打开的那个按钮时,弹层会先被浏览器关掉;记下来,别让随后的点击又打开它 */
let pressedOpen: HTMLElement | null = null

const ANCHORED = CSS.supports('position-area', 'block-end') && CSS.supports('anchor-name', '--menu')

const controls = () => [...(el.value?.querySelectorAll<HTMLElement>('.mi, input') ?? [])]
const isOpen = () => !!el.value?.matches(':popover-open')

watch(menuRequest, async (req) => {
  if (!req || !el.value) return
  menuRequest.value = null
  const again = pressedOpen === req.anchor
  pressedOpen = null
  if (again) return
  release()
  anchor = req.anchor
  content.value = req.content
  label.value = req.label
  await reveal()
  if (req.byKey) controls()[0]?.focus()
})

async function reveal() {
  text.value = ''
  await nextTick()
  if (!el.value || !anchor?.isConnected) return
  anchor.setAttribute('aria-expanded', 'true')
  if (ANCHORED) anchor.style.setProperty('anchor-name', '--menu')
  if (!isOpen()) el.value.showPopover()
  place()
}

/** 不支持锚点定位的浏览器:按按钮的位置算,右边对齐,下面放不下就放上面 */
function place() {
  const m = el.value
  if (ANCHORED || !m || !anchor) return
  const a = anchor.getBoundingClientRect()
  const w = m.offsetWidth
  const h = m.offsetHeight + 8
  const below = innerHeight - a.bottom
  m.style.left = `${Math.max(8, Math.min(a.right - w, innerWidth - w - 8))}px`
  m.style.top = `${h <= below || a.top < below ? a.bottom : Math.max(0, a.top - h)}px`
}

function release() {
  anchor?.setAttribute('aria-expanded', 'false')
  anchor?.style.removeProperty('anchor-name')
}

function close() {
  const back = anchor
  if (isOpen()) el.value!.hidePopover()
  // "上移"这类会重排列表:按钮跟着行换了位置,焦点会丢。换好之后再还一次
  void nextTick(() => {
    const on = document.activeElement
    if (back?.isConnected && (!on || on === document.body)) back.focus({ preventScroll: true })
  })
}

async function pick(item: MenuItem) {
  const next = await item.run()
  if (!next) return close()
  content.value = next
  await reveal()
  controls()[0]?.focus()
}

async function submit() {
  const value = text.value.trim()
  const f = form.value
  if (!value || !f) return
  close()
  await f.submit(value)
}

function onPointerDown(e: PointerEvent) {
  pressedOpen = isOpen() && anchor?.contains(e.target as Node) ? anchor : null
}

function onKey(e: KeyboardEvent) {
  pressedOpen = null
  if (!isOpen()) return
  const on = document.activeElement as HTMLElement | null
  const list = controls()
  if (e.key === 'ArrowDown' && on === anchor) {
    e.preventDefault()
    list[0]?.focus()
    return
  }
  if (!on || !el.value!.contains(on) || form.value) return
  if (e.key === 'Tab') {
    el.value!.hidePopover()
    return
  }
  const i = list.indexOf(on)
  const n = list.length
  const to = { ArrowDown: (i + 1) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key]
  if (to === undefined) return
  e.preventDefault()
  list[to]!.focus()
}

onMounted(() => {
  document.addEventListener('pointerdown', onPointerDown, true)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onPointerDown, true)
  document.removeEventListener('keydown', onKey)
})
</script>

<template>
  <div ref="el" popover="auto" class="menu" @toggle="(e) => { if ((e as ToggleEvent).newState === 'closed') release() }">
    <form v-if="form" class="menu-form" @submit.prevent="submit">
      <input v-model="text" class="inp" maxlength="60" autocomplete="off" :placeholder="form.label" :aria-label="form.label">
      <button type="submit" class="btn btn-main">{{ form.submitLabel }}</button>
    </form>
    <div v-else role="menu" :aria-label="label">
      <button
        v-for="(it, i) in items"
        :key="i"
        type="button"
        class="mi"
        :class="{ danger: it.danger }"
        :role="it.checked === undefined ? 'menuitem' : 'menuitemradio'"
        :aria-checked="it.checked"
        tabindex="-1"
        @click="pick(it)"
      >
        <Icon v-if="it.checked !== undefined" icon="check" :style="{ visibility: it.checked ? 'visible' : 'hidden' }" />
        <Icon v-else-if="it.icon" :icon="it.icon" />
        <span>{{ it.label }}</span>
        <small v-if="it.note">{{ it.note }}</small>
      </button>
    </div>
  </div>
</template>

<style scoped>
.menu { position: fixed; inset: auto; }
@supports (position-area: block-end) and (anchor-name: --menu) {
  .menu {
    position-anchor: --menu;
    position-area: block-end span-inline-start;
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
  }
}
.menu-form { display: flex; gap: 6px; }
.menu-form .inp { flex: 1; min-width: 0; }
</style>
