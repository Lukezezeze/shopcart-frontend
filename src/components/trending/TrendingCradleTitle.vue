<script setup>
/**
 * 吊绳标题
 *
 * 每个字用一根细绳挂在同一根横杆上，可以抓住单字往两边荡；
 * 松手后按单摆阻尼回正。视觉参考 Kokonut UI 的 cradle-text。
 * 只改标题的呈现，不影响页面其它内容。
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  text: { type: String, default: '热销榜单' },
  drop: { type: Number, default: 64 }
})

const chars = computed(() => Array.from(props.text || ''))

const states = []
const drag = ref(null)

let raf = 0
let lastFrame = 0
let reduced = false
let finePointer = true

function setUnit(el, index) {
  if (!el) return
  if (!states[index]) states[index] = { a: 0, v: 0, el, len: 120 }
  states[index].el = el
}

function render(state) {
  state.el.style.transform = `rotate(${state.a.toFixed(4)}rad)`
}

function tick(now) {
  const dt = Math.min(0.032, (now - (lastFrame || now)) / 1000)
  lastFrame = now
  let alive = false

  states.forEach((state, index) => {
    if (!state?.el) return
    if (drag.value && drag.value.index === index) {
      alive = true
      return
    }

    const accel = -(2200 / Math.max(90, state.len)) * Math.sin(state.a) - 1.45 * state.v
    state.v += accel * dt
    state.a += state.v * dt

    if (Math.abs(state.a) > 0.001 || Math.abs(state.v) > 0.003) alive = true
    render(state)
  })

  if (alive) {
    raf = requestAnimationFrame(tick)
  } else {
    raf = 0
    states.forEach((state) => {
      if (!state?.el) return
      state.a = 0
      state.v = 0
      render(state)
    })
  }
}

function startLoop() {
  cancelAnimationFrame(raf)
  lastFrame = performance.now()
  raf = requestAnimationFrame(tick)
}

function onDown(event, index) {
  if (reduced || !finePointer || event.button !== 0) return
  const state = states[index]
  if (!state?.el) return

  const rect = state.el.getBoundingClientRect()
  drag.value = {
    index,
    pivotX: rect.left + rect.width / 2,
    length: Math.max(90, rect.height),
    lastT: performance.now()
  }
  state.el.classList.add('is-dragging')
  state.el.setPointerCapture?.(event.pointerId)
  cancelAnimationFrame(raf)
  raf = 0
  event.preventDefault()
}

function onMove(event) {
  const current = drag.value
  if (!current) return
  const state = states[current.index]
  if (!state?.el) return

  const dx = event.clientX - current.pivotX
  const next = Math.max(-0.62, Math.min(0.62, dx / current.length))
  const now = performance.now()
  const dt = Math.max(8, now - current.lastT) / 1000

  state.v = (next - state.a) / dt
  state.a = next
  current.lastT = now
  render(state)
}

function onUp(event) {
  const current = drag.value
  if (!current) return
  const state = states[current.index]

  state?.el?.classList.remove('is-dragging')
  if (state?.el?.hasPointerCapture?.(event.pointerId)) state.el.releasePointerCapture(event.pointerId)
  if (state) state.v = Math.max(-4, Math.min(4, state.v))

  drag.value = null
  startLoop()
}

onMounted(() => {
  reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  finePointer = window.matchMedia?.('(pointer: fine)').matches ?? true

  states.forEach((state) => {
    if (!state?.el) return
    state.len = Math.max(90, state.el.getBoundingClientRect().height)
  })

  if (reduced) return

  states.forEach((state, index) => {
    if (!state?.el) return
    state.a = index % 2 === 0 ? -0.04 : 0.04
    state.v = 0
    render(state)
  })
  startLoop()
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
})
</script>

<template>
  <div class="tr-cradle" :style="{ '--drop': `${drop}px` }">
    <h1 class="tr-cradle__h1">
      <span class="tr-sr">{{ text }}</span>
      <span class="tr-cradle__row" aria-hidden="true">
        <span
          v-for="(char, index) in chars"
          :key="`${char}-${index}`"
          :ref="(el) => setUnit(el, index)"
          class="tr-cradle__unit"
          @pointerdown="onDown($event, index)"
          @pointermove="onMove"
          @pointerup="onUp"
          @pointercancel="onUp"
        >
          <span class="tr-cradle__string"></span>
          <span class="tr-cradle__glyph">{{ char }}</span>
        </span>
      </span>
    </h1>
  </div>
</template>
