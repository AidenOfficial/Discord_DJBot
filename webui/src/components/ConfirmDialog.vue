<script setup lang="ts">
// The one confirmation dialog, driven by useConfirm(). Native <dialog> opened with
// showModal(): the browser makes the page inert, keeps focus inside, closes on Esc
// and the mobile back gesture, and returns focus to the opener on close.
import { nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { t } from '../i18n'
import { confirmRequest, fallbackConfirm, registerConfirmHost, type ConfirmRequest } from '../composables/useConfirm'

const dlg = ref<HTMLDialogElement>()
const cancelBtn = ref<HTMLButtonElement>()
// What is on screen. Kept after the request settles so the text does not blank out while closing.
const shown = ref<ConfirmRequest | null>(null)
const titleId = useId()
const descId = useId()

let unregister: (() => void) | undefined
onMounted(() => { unregister = registerConfirmHost() })
onBeforeUnmount(() => {
  unregister?.()
  shown.value?.resolve(false)
})

watch(confirmRequest, async (req) => {
  if (!req) return
  shown.value = req
  await nextTick()
  const d = dlg.value
  if (!d) {
    req.resolve(fallbackConfirm(req.message))
    return
  }
  if (d.open) {
    // Replaced while open: new text, focus back on the safe action.
    cancelBtn.value?.focus()
    return
  }
  d.returnValue = ''
  try {
    d.showModal()
  } catch {
    req.resolve(fallbackConfirm(req.message))
  }
})

function onClose() {
  const d = dlg.value
  // Esc / back gesture set no returnValue; browsers differ on clearing an old one, so reset it.
  const ok = d?.returnValue === 'confirm'
  if (d) d.returnValue = ''
  shown.value?.resolve(ok)
}
</script>

<template>
  <dialog
    ref="dlg"
    class="ask"
    :aria-labelledby="titleId"
    :aria-describedby="shown?.title ? descId : undefined"
    @close="onClose"
  >
    <form method="dialog">
      <h2 :id="titleId">{{ shown?.title || shown?.message }}</h2>
      <p v-if="shown?.title" :id="descId">{{ shown.message }}</p>
      <div class="do">
        <button ref="cancelBtn" value="cancel" autofocus class="btn">{{ shown?.cancelLabel || t('common.cancel') }}</button>
        <button value="confirm" class="btn btn-main" :class="{ 'is-danger': shown?.destructive }">{{ shown?.confirmLabel || t('common.confirm') }}</button>
      </div>
    </form>
  </dialog>
</template>

<style scoped>
.ask { width: min(26rem, calc(100vw - 2rem)); margin: auto; padding: 20px; border: 0; border-radius: var(--menu-r); background: var(--menu); color: var(--ink); box-shadow: 0 10px 34px rgb(0 0 0 / .32); }
h2 { font-size: 1.0625rem; font-weight: 600; line-height: 1.4; overflow-wrap: anywhere; }
p { margin-top: 8px; color: var(--soft); overflow-wrap: anywhere; }
.do { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 10px; margin-top: 20px; }
.is-danger { background: var(--danger); }
.is-danger:hover { background: color-mix(in oklab, var(--danger) 88%, var(--bg)); }
@media (forced-colors: active) { .ask { border: 1px solid CanvasText; } }
</style>
