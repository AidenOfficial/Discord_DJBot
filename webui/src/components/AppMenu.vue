<script setup lang="ts">
// 弹出菜单(见 composables/useMenu.ts)。放在顶层(popover),不会被滚动区裁掉;
// 点外面、Esc 由浏览器关,关掉后焦点回到打开它的按钮。
// 这里只管语义;怎么出来、怎么走在 motion/menu/。浏览器一关,菜单对键盘和读屏就已经没了,
// 留在屏幕上的那一份(data-leaving)点不到,走完才拿掉。所以同时可能有一个开着的和几个正在走的。
import { nextTick, onBeforeUnmount, onMounted, shallowReactive, watch } from 'vue'
import { menuRequest, type MenuContent, type MenuForm, type MenuItem } from '../composables/useMenu'
import flip from '../motion/menu/flip'
import panorama from '../motion/menu/panorama'
import { calm, mountStage, page, Scene, watchPage, type Outcome, type Row } from '../motion/menu/stage'

interface Session {
  id: number
  anchor: HTMLElement
  content: MenuContent
  label: string
  text: string
  /** 换一组内容就加一:旧的那几行整个换下来,不在原地改字 */
  turn: number
  look: string
  el: HTMLElement | null
  scene: Scene | null
  outcome: Outcome | null
}
const sessions = shallowReactive<Session[]>([])
let open: Session | null = null
let ids = 0
/** 按住已经打开的那个按钮时,弹层会先被浏览器关掉;记下来,别让随后的点击又打开它 */
let pressedOpen: HTMLElement | null = null

const itemsOf = (c: MenuContent): MenuItem[] => (Array.isArray(c) ? c : [])
const formOf = (c: MenuContent): MenuForm | null => (Array.isArray(c) ? null : c)
const controls = () => [...(open?.el?.querySelectorAll<HTMLElement>('.menu-box:not(.menu-old) :is(.mi, input)') ?? [])]
/** 换汤不换药(只是"喜欢"变成了"取消喜欢"):原地改字,不用整组换 */
const alike = (a: MenuContent, b: MenuContent) => itemsOf(a).length === itemsOf(b).length && !formOf(a) && !formOf(b)
  && itemsOf(a).every((x, i) => (x.checked === undefined) === (itemsOf(b)[i]!.checked === undefined))
/** 页签里的"更多"推开整页;其余的菜单(⋯、筛选、服务器、歌单……)在按钮旁边翻出来。下一层跟着第一层走 */
const lookOf = (anchor: HTMLElement) => (anchor.closest('.tabs') ? 'panorama' : 'flip')
/** 减少动态效果时只淡出:等它淡完再拿走(见 ui.css) */
const FADE = 100

watch(menuRequest, async (req) => {
  if (!req) return
  menuRequest.value = null
  const again = pressedOpen === req.anchor
  pressedOpen = null
  if (again) return
  let s = sessions.find((x) => x.anchor === req.anchor && x.scene?.state !== 'gone') ?? null
  if (!s) {
    const look = lookOf(req.anchor)
    s = shallowReactive<Session>({
      id: ++ids, anchor: req.anchor, content: req.content, label: req.label, text: '', turn: 0, look, el: null, scene: null, outcome: null,
    })
    sessions.push(s)
    await nextTick()
    if (!s.el || !req.anchor.isConnected) return drop(s)
    const mine = s
    s.scene = new Scene(s.el, req.anchor, look === 'panorama' ? panorama : flip, () => {
      // 浏览器可能正关到一半,等它关完再把元素拿走
      setTimeout(() => drop(mine), calm.matches ? FADE : 0)
    })
    s.scene.items = () => itemsOf(mine.content)
    show(s)
    s.scene.place()
  } else {
    show(s)
    s.label = req.label
    if (alike(s.content, req.content)) {
      s.content = req.content
      await nextTick()
      s.scene!.place(true)
    } else await change(s, req.content, null)
  }
  s.scene!.open()
  if (req.byKey) controls()[0]?.focus()
})

function show(s: Session) {
  s.outcome = null
  s.scene!.wake()
  s.anchor.setAttribute('aria-expanded', 'true')
  if (!s.el!.matches(':popover-open')) s.el!.showPopover()
  open = s
}
function drop(s: Session) {
  const i = sessions.indexOf(s)
  if (i >= 0) sessions.splice(i, 1)
}

async function change(s: Session, content: MenuContent, picked: Row | null) {
  const was = s.scene!.before()
  s.content = content
  s.text = ''
  s.turn++
  await nextTick()
  s.scene!.after(was, picked)
}

/** 浏览器要关它了(点外面、Esc、另一个菜单打开、我们自己关):语义上这一刻就没了 */
function onBeforeToggle(s: Session, e: Event) {
  if ((e as ToggleEvent).newState !== 'closed') return
  if (open === s) open = null
  s.anchor.setAttribute('aria-expanded', 'false')
  s.scene?.leave(s.outcome ?? { picked: null, navigates: false, title: () => Promise.resolve(null) })
}
function onToggle(s: Session, e: Event) {
  // 放到关完之后:早了会影响浏览器把焦点还回去
  if ((e as ToggleEvent).newState === 'closed' && open !== s) s.el!.inert = true
}

function close(s: Session, outcome: Outcome | null = null) {
  const back = s.anchor
  s.outcome = outcome
  if (open === s) s.el!.hidePopover()
  // "上移"这类会重排列表:按钮跟着行换了位置,焦点会丢。换好之后再还一次
  void nextTick(() => {
    const on = document.activeElement
    if (back.isConnected && (!on || on === document.body)) back.focus({ preventScroll: true })
  })
}

async function pick(s: Session, item: MenuItem, i: number) {
  const row = s.scene?.rows[i] ?? null
  const went = watchPage()
  const result = item.run()
  if (result && 'then' in result && row) s.scene?.pressed(row)
  const next = await result
  if (open !== s) return
  if (!next) {
    // 页面已经换好了,翻页也已经开始:菜单和它在同一帧里走
    await nextTick()
    return close(s, { picked: row, ...went() })
  }
  await change(s, next, row)
  controls()[0]?.focus()
}

async function submit(s: Session) {
  const value = s.text.trim()
  const f = formOf(s.content)
  if (!value || !f) return
  close(s)
  await f.submit(value)
}

function onPointerDown(e: PointerEvent) {
  pressedOpen = open?.anchor.contains(e.target as Node) ? open.anchor : null
}

function onKey(e: KeyboardEvent) {
  pressedOpen = null
  if (!open) return
  const on = document.activeElement as HTMLElement | null
  const list = controls()
  if (e.key === 'ArrowDown' && on === open.anchor) {
    e.preventDefault()
    list[0]?.focus()
    return
  }
  if (!on || !open.el!.contains(on) || formOf(open.content)) return
  if (e.key === 'Tab') {
    open.el!.hidePopover()
    return
  }
  const i = list.indexOf(on)
  const n = list.length
  const to = { ArrowDown: (i + 1) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key]
  if (to === undefined) return
  e.preventDefault()
  list[to]!.focus()
}

const onScroll = (e: Event) => { if (open && !open.el!.contains(e.target as Node)) open.scene!.track() }
function onResize() {
  for (const s of sessions) if (s !== open) s.scene?.finish()
  page.refresh()
  open?.scene!.place(true)
}

let unmount = () => {}
onMounted(() => {
  unmount = mountStage()
  document.addEventListener('pointerdown', onPointerDown, true)
  document.addEventListener('keydown', onKey)
  document.addEventListener('scroll', onScroll, { capture: true, passive: true })
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  unmount()
  document.removeEventListener('pointerdown', onPointerDown, true)
  document.removeEventListener('keydown', onKey)
  document.removeEventListener('scroll', onScroll, true)
  window.removeEventListener('resize', onResize)
})
</script>

<template>
  <div
    v-for="s in sessions"
    :key="s.id"
    :ref="(e) => { if (e) s.el = e as HTMLElement }"
    popover="auto"
    class="menu"
    :data-look="s.look"
    @beforetoggle="onBeforeToggle(s, $event)"
    @toggle="onToggle(s, $event)"
  >
    <div class="menu-in">
      <div class="menu-under" aria-hidden="true" />
      <div class="menu-plate" aria-hidden="true"><div class="menu-face" /></div>
      <div class="menu-box">
        <form v-if="formOf(s.content)" :key="s.turn" class="menu-form" @submit.prevent="submit(s)">
          <input v-model="s.text" class="inp" maxlength="60" autocomplete="off" :placeholder="formOf(s.content)!.label" :aria-label="formOf(s.content)!.label">
          <button type="submit" class="btn btn-main">{{ formOf(s.content)!.submitLabel }}</button>
        </form>
        <div v-else :key="-1 - s.turn" role="menu" :aria-label="s.label">
          <button
            v-for="(it, i) in itemsOf(s.content)"
            :key="i"
            type="button"
            class="mi"
            :class="{ danger: it.danger }"
            :role="it.checked === undefined ? 'menuitem' : 'menuitemradio'"
            :aria-checked="it.checked"
            tabindex="-1"
            @click="pick(s, it, i)"
          >
            <span class="mi-in">
              <Icon v-if="it.checked !== undefined" icon="check" :style="{ visibility: it.checked ? 'visible' : 'hidden' }" />
              <Icon v-else-if="it.icon" :icon="it.icon" />
              <span>{{ it.label }}</span>
              <small v-if="it.note">{{ it.note }}</small>
            </span>
          </button>
        </div>
      </div>
      <div class="menu-olds" aria-hidden="true"><div class="menu-hold" /></div>
      <div class="menu-over" aria-hidden="true" />
    </div>
  </div>
</template>
