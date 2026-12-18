<script setup lang="ts">
// 弹出菜单(见 composables/useMenu.ts)。放在顶层(popover),不会被滚动区裁掉;
// 点外面、Esc 由浏览器关,关掉后焦点回到打开它的按钮。
// 这里只管语义;怎么出来、怎么走在 motion/menu/。浏览器一关,菜单对键盘和读屏就已经没了,
// 留在屏幕上的那一份(data-leaving)点不到,走完才拿掉。所以同时可能有一个开着的和几个正在走的。
import { nextTick, onBeforeUnmount, onMounted, reactive, shallowReactive, watch } from 'vue'
import { announce } from '../composables/useAnnounce'
import {
  isLine, menuRequest, type MenuContent, type MenuForm, type MenuItem, type MenuLine, type MenuPage, type MenuSubmit,
} from '../composables/useMenu'
import flip from '../motion/menu/flip'
import panorama from '../motion/menu/panorama'
import { calm, mountStage, page, Scene, watchPage, type Outcome, type Row } from '../motion/menu/stage'

interface Session {
  id: number
  anchor: HTMLElement
  content: MenuContent
  label: string
  /** 表单里每个输入框的字 */
  values: string[]
  /** 表单提交后服务器说不行:field 是哪个输入框,没有就是整个表单 */
  error: { text: string; field?: number } | null
  busy: boolean
  /** 走进来的路:Esc 一层层退回去 */
  trail: MenuContent[]
  /** 刚换完内容的时刻:双击的第二下不能落到新出来的那一行上 */
  changedAt: number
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
/** 比双击的间隔长一点 */
const SETTLE = 300

const pageOf = (c: MenuContent): MenuPage | null => (!Array.isArray(c) && 'rows' in c ? c : null)
const formOf = (c: MenuContent): MenuForm | null => (!Array.isArray(c) && 'submit' in c ? c : null)
const itemsOf = (c: MenuContent): MenuItem[] => (Array.isArray(c) ? c : [])
/** 页面上从上到下的每一行(字和按钮),和 .mi 一一对应 */
const linesOf = (c: MenuContent): (MenuItem | MenuLine)[] => {
  const p = pageOf(c)
  if (!p) return itemsOf(c)
  return [...p.about, ...p.rows, ...(p.error ? [{ line: p.error, kind: 'oops' as const }] : [])]
}
const controls = () => [...(open?.el?.querySelectorAll<HTMLElement>('.menu-box:not(.menu-old) :is(button.mi, input)') ?? [])]
/** 换汤不换药(只是"喜欢"变成了"取消喜欢"):原地改字,不用整组换 */
const alike = (a: MenuContent, b: MenuContent) => Array.isArray(a) && Array.isArray(b) && a.length === b.length
  && a.every((x, i) => (x.checked === undefined) === (b[i]!.checked === undefined))
const valuesOf = (c: MenuContent) => reactive(formOf(c)?.fields?.map((f) => f.value ?? '') ?? [''])
const isError = (r: MenuSubmit): r is { error: string; field?: number } =>
  !!r && !Array.isArray(r) && !('rows' in r) && !('submit' in r)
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
      id: ++ids, anchor: req.anchor, content: req.content, label: req.label, values: valuesOf(req.content), error: null, busy: false,
      trail: [], changedAt: 0, turn: 0, look, el: null, scene: null, outcome: null,
    })
    sessions.push(s)
    await nextTick()
    if (!s.el || !req.anchor.isConnected) return drop(s)
    const mine = s
    s.scene = new Scene(s.el, req.anchor, look === 'panorama' ? panorama : flip, () => {
      // 浏览器可能正关到一半,等它关完再把元素拿走
      setTimeout(() => drop(mine), calm.matches ? FADE : 0)
    })
    s.scene.items = () => linesOf(mine.content).map((x) => (isLine(x) ? null : x))
    show(s)
    s.scene.place()
  } else {
    show(s)
    s.label = req.label
    if (alike(s.content, req.content)) {
      s.content = req.content
      await nextTick()
      s.scene!.place(true)
    } else {
      s.trail = []
      await change(s, req.content, null)
    }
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
  s.values = valuesOf(content)
  s.error = null
  s.turn++
  s.changedAt = performance.now()
  await nextTick()
  s.scene!.after(was, picked)
  const error = pageOf(content)?.error
  if (error) announce(error, { assertive: true })
}

/** 往里走一层:现在这一组记进来时的路(同一页刷新不算) */
async function enter(s: Session, content: MenuContent, picked: Row | null) {
  if (!pageOf(content)?.refresh) s.trail.push(s.content)
  await change(s, content, picked)
  focusFirst()
}
/** 退回上一层;given:上一层换成这个新的样子(表单存好了) */
async function back(s: Session, given?: MenuContent) {
  const last = s.trail.pop()
  const to = given ?? (last && pageOf(last)?.again?.()) ?? last
  if (!to) return
  await change(s, to, null)
  focusFirst()
}
function focusFirst() {
  const first = controls()[0]
  first?.focus()
  // 改名:框里已经是现在的名字,一打字就整个换掉;想改一个字就先按方向键
  if (first instanceof HTMLInputElement) first.select()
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
  if (s.busy || performance.now() - s.changedAt < SETTLE) return
  const row = s.scene?.rows[i] ?? null
  const went = watchPage()
  const result = item.run()
  let next: MenuContent | void
  if (result && 'then' in result) {
    // 只有"去下一页要先问服务器"才会等(类型上等完一定是一页),等的时候那一行亮着
    if (row) s.scene?.pressed(row)
    s.busy = true
    try {
      next = await result
    } finally {
      s.busy = false
    }
    if (open !== s) return
  } else next = result
  if (!next) {
    // 页面已经换好了,翻页也已经开始:菜单和它在同一帧里走
    await nextTick()
    return close(s, { picked: row, ...went() })
  }
  await enter(s, next, row)
}

async function submit(s: Session) {
  const f = formOf(s.content)
  if (!f || s.busy) return
  const values = s.values.map((v) => v.trim())
  // 新建歌单:空的不提交,和以前一样
  if (!f.fields && !values[0]) return
  s.error = null
  const result = f.submit(values)
  s.busy = !!result && 'then' in result
  let r: MenuSubmit
  try {
    r = await result
  } finally {
    s.busy = false
  }
  if (open !== s || s.content !== f) return
  if (!r) return close(s)
  if (!isError(r)) return back(s, r)
  s.error = { text: r.error, field: r.field }
  announce(r.error, { assertive: true })
  await nextTick()
  s.el!.querySelectorAll<HTMLInputElement>('.menu-box:not(.menu-old) input')[r.field ?? -1]?.focus()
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
  // 拦下这一下,浏览器就不会把整个菜单关掉
  if (e.key === 'Escape' && !e.isComposing && open.trail.length) {
    e.preventDefault()
    void back(open)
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
  if (!open) return
  open.scene!.place(true)
  // 键盘弹出来、菜单挪了位置:正在打字的那一格要看得见
  const on = document.activeElement
  if (on instanceof HTMLInputElement && open.el!.contains(on)) on.scrollIntoView({ block: 'nearest' })
}

let unmount = () => {}
onMounted(() => {
  unmount = mountStage()
  document.addEventListener('pointerdown', onPointerDown, true)
  document.addEventListener('keydown', onKey)
  document.addEventListener('scroll', onScroll, { capture: true, passive: true })
  window.addEventListener('resize', onResize)
  visualViewport?.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  unmount()
  document.removeEventListener('pointerdown', onPointerDown, true)
  document.removeEventListener('keydown', onKey)
  document.removeEventListener('scroll', onScroll, true)
  window.removeEventListener('resize', onResize)
  visualViewport?.removeEventListener('resize', onResize)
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
        <form
          v-if="formOf(s.content)?.fields"
          :key="s.turn"
          class="menu-form menu-fields"
          :aria-label="formOf(s.content)!.label"
          :aria-busy="s.busy || undefined"
          novalidate
          @submit.prevent="submit(s)"
        >
          <div v-for="(f, i) in formOf(s.content)!.fields" :key="i" class="mf">
            <label :for="`mf-${s.id}-${s.turn}-${i}`">{{ f.label }}</label>
            <input
              :id="`mf-${s.id}-${s.turn}-${i}`"
              v-model="s.values[i]"
              class="inp"
              :maxlength="f.max"
              autocomplete="off"
              autocapitalize="off"
              spellcheck="false"
              :enterkeyhint="i + 1 < formOf(s.content)!.fields!.length ? 'next' : 'done'"
              :aria-invalid="s.error?.field === i || undefined"
              :aria-describedby="s.error?.field === i ? `mf-${s.id}-err` : undefined"
              @input="s.error = null"
            >
            <p v-if="s.error && s.error.field === i" :id="`mf-${s.id}-err`" class="mf-oops">{{ s.error.text }}</p>
          </div>
          <p v-if="s.error && s.error.field === undefined" class="mf-oops">{{ s.error.text }}</p>
          <div class="mf-acts">
            <button v-if="formOf(s.content)!.backLabel && s.trail.length" type="button" class="btn" @click="back(s)">{{ formOf(s.content)!.backLabel }}</button>
            <button type="submit" class="btn btn-main" :aria-disabled="s.busy || undefined">{{ formOf(s.content)!.submitLabel }}</button>
          </div>
        </form>
        <form v-else-if="formOf(s.content)" :key="s.turn" class="menu-form" @submit.prevent="submit(s)">
          <input v-model="s.values[0]" class="inp" maxlength="60" autocomplete="off" :placeholder="formOf(s.content)!.label" :aria-label="formOf(s.content)!.label">
          <button type="submit" class="btn btn-main">{{ formOf(s.content)!.submitLabel }}</button>
        </form>
        <div v-else-if="pageOf(s.content)" :key="-1 - s.turn" class="menu-page">
          <div v-if="pageOf(s.content)!.about.length" :id="`menu-about-${s.id}`" class="menu-about">
            <div v-for="(x, i) in pageOf(s.content)!.about" :key="i" class="mi mi-line" :data-kind="x.kind ?? 'note'">
              <div class="mi-in">
                <span><small v-if="x.label">{{ x.label }}</small><b>{{ x.line }}</b><small v-if="x.kind === 'head'" class="mi-sub">{{ x.sub }}</small></span>
              </div>
            </div>
          </div>
          <div v-if="pageOf(s.content)!.rows.length" role="menu" :aria-label="s.label" :aria-describedby="pageOf(s.content)!.about.length ? `menu-about-${s.id}` : undefined">
            <template v-for="(it, i) in pageOf(s.content)!.rows" :key="i">
              <div v-if="isLine(it)" class="mi mi-line" role="none" :data-kind="it.kind ?? 'note'">
                <div class="mi-in"><span><b>{{ it.line }}</b><small v-if="it.sub">{{ it.sub }}</small></span></div>
              </div>
              <button
                v-else
                type="button"
                class="mi"
                :class="{ danger: it.danger }"
                role="menuitem"
                tabindex="-1"
                @click="pick(s, it, pageOf(s.content)!.about.length + i)"
              >
                <span class="mi-in">
                  <Icon v-if="it.icon" :icon="it.icon" />
                  <span>{{ it.label }}</span>
                  <small v-if="it.note">{{ it.note }}</small>
                </span>
              </button>
            </template>
          </div>
          <div v-if="pageOf(s.content)!.error" class="mi mi-line" data-kind="oops">
            <div class="mi-in"><span><b>{{ pageOf(s.content)!.error }}</b></span></div>
          </div>
        </div>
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
