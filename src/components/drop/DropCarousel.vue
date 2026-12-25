<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import DropCarouselCard from '@/components/drop/DropCarouselCard.vue'
import { pad2 } from '@/utils/drop'

const props = defineProps({
  drops: { type: Array, default: () => [] }
})

const router = useRouter()

const COPIES = 5
const GAP = 28
const CARD_WIDTH = 'clamp(250px, 30vw, 430px)'

const viewportRef = ref(null)
const trackRef = ref(null)

const viewportWidth = ref(0)
const cardWidth = ref(360)
const centerIndex = ref(0)
const dragOffset = ref(0)
const dragging = ref(false)
const animating = ref(false)
const suppressClick = ref(false)

let pointerId = null
let startX = 0
let startY = 0
let startOffset = 0
let dragStarted = false
let raf = null
let resizeObserver = null

const count = computed(() => props.drops.length)
const isSingle = computed(() => count.value <= 1)
const step = computed(() => cardWidth.value + GAP)

const items = computed(() => {
  if (isSingle.value) return props.drops
  return Array.from({ length: COPIES }, () => props.drops).flat()
})

const activeIndex = computed(() => {
  const n = count.value
  if (!n) return 0
  return ((centerIndex.value % n) + n) % n
})

const activeDrop = computed(() => props.drops[activeIndex.value] || null)

const trackStyle = computed(() => ({
  transform: `translate3d(${
    viewportWidth.value / 2 -
    centerIndex.value * step.value -
    cardWidth.value / 2 +
    dragOffset.value
  }px, 0, 0)`
}))

function relativeSteps(index) {
  if (!step.value) return 0
  return ((index - centerIndex.value) * step.value + dragOffset.value) / step.value
}

function cardStyle(index) {
  const distance = Math.abs(relativeSteps(index))
  const clamped = Math.min(distance, 2.5)

  let scale
  let opacity
  if (clamped <= 1) {
    scale = 1.16 - 0.3 * clamped
    opacity = 1 - 0.05 * clamped
  } else {
    scale = Math.max(0.58, 0.86 - 0.18 * (clamped - 1))
    opacity = Math.max(0, 0.95 - 0.95 * (clamped - 1))
  }

  return {
    transform: `scale(${scale})`,
    opacity,
    zIndex: Math.round(100 - clamped * 10),
    visibility: clamped >= 2.4 ? 'hidden' : 'visible',
    pointerEvents: clamped >= 2.2 ? 'none' : 'auto',
    willChange: 'transform, opacity'
  }
}

function measure() {
  const card = trackRef.value?.querySelector('[data-carousel-card]')
  if (card) {
    const width = card.offsetWidth
    if (width > 0) cardWidth.value = width
  }
  if (viewportRef.value) viewportWidth.value = viewportRef.value.clientWidth
}

function cancelAnimation() {
  if (raf) {
    window.cancelAnimationFrame(raf)
    raf = null
  }
  animating.value = false
}

function settle() {
  const n = count.value
  if (n > 1) {
    const active = ((centerIndex.value % n) + n) % n
    centerIndex.value = n * 2 + active
    dragOffset.value = 0
  }
}

function animateTo(target = 0) {
  cancelAnimation()

  const start = dragOffset.value
  const delta = target - start

  if (Math.abs(delta) < 0.5) {
    dragOffset.value = target
    settle()
    return
  }

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (reducedMotion) {
    dragOffset.value = target
    settle()
    return
  }

  const duration = 460
  const startedAt = performance.now()
  animating.value = true

  function tick(now) {
    const progress = Math.min(1, (now - startedAt) / duration)
    const eased = 1 - Math.pow(1 - progress, 3)
    dragOffset.value = start + delta * eased

    if (progress < 1) {
      raf = window.requestAnimationFrame(tick)
      return
    }

    dragOffset.value = target
    raf = null
    animating.value = false
    settle()
  }

  raf = window.requestAnimationFrame(tick)
}

function reset() {
  cancelAnimation()
  centerIndex.value = isSingle.value ? 0 : count.value * 2
  dragOffset.value = 0
  suppressClick.value = false
  nextTick(measure)
}

function goTo(delta) {
  if (isSingle.value || animating.value || !delta) return

  centerIndex.value += delta
  dragOffset.value = delta * step.value
  animateTo(0)
}

function prev() {
  goTo(-1)
}

function next() {
  goTo(1)
}

function goToDrop(index) {
  const n = count.value
  if (!n || index === activeIndex.value) return

  let delta = index - activeIndex.value
  if (delta > n / 2) delta -= n
  if (delta < -n / 2) delta += n
  goTo(delta)
}

function rebaseDuringDrag() {
  const n = count.value
  const cycle = step.value * n
  if (n <= 1 || !cycle) return

  while (dragOffset.value > cycle) {
    centerIndex.value -= n
    dragOffset.value -= cycle
  }

  while (dragOffset.value < -cycle) {
    centerIndex.value += n
    dragOffset.value += cycle
  }

  if (centerIndex.value < n) {
    centerIndex.value += n
    dragOffset.value += cycle
  } else if (centerIndex.value >= n * 3) {
    centerIndex.value -= n
    dragOffset.value -= cycle
  }
}

function onPointerDown(event) {
  if (isSingle.value || event.button !== 0) return

  cancelAnimation()
  dragging.value = true
  dragStarted = false
  pointerId = event.pointerId
  startX = event.clientX
  startY = event.clientY
  startOffset = dragOffset.value
}

function onPointerMove(event) {
  if (!dragging.value || event.pointerId !== pointerId) return

  const deltaX = event.clientX - startX
  const deltaY = event.clientY - startY

  if (!dragStarted) {
    if (Math.abs(deltaX) < 6) return
    if (Math.abs(deltaX) <= Math.abs(deltaY)) return
    dragStarted = true

    // 只有确认是横向拖动后才捕获指针；直接点击时保持原目标，
    // 否则 click 会被重定向到轮播容器，卡片和“进入本场”都点不进去。
    try {
      viewportRef.value?.setPointerCapture?.(event.pointerId)
    } catch {
      // 少数浏览器在指针已释放时会抛错，忽略即可
    }
  }

  dragOffset.value = startOffset + deltaX
  rebaseDuringDrag()
}

function onPointerUp(event) {
  if (!dragging.value || (event && event.pointerId !== pointerId)) return

  dragging.value = false

  try {
    if (pointerId !== null && viewportRef.value?.hasPointerCapture?.(pointerId)) {
      viewportRef.value.releasePointerCapture(pointerId)
    }
  } catch {
    // ignore
  }

  if (dragStarted) {
    suppressClick.value = true
    window.setTimeout(() => {
      suppressClick.value = false
    }, 300)

    const steps = Math.round(-dragOffset.value / step.value)
    centerIndex.value += steps
    dragOffset.value += steps * step.value
    animateTo(0)
  } else {
    dragOffset.value = startOffset
  }

  pointerId = null
  dragStarted = false
}

function onClickCapture(event) {
  if (!suppressClick.value) return
  event.preventDefault()
  event.stopPropagation()
}

function handleCardClick(index) {
  if (suppressClick.value) return

  const drop = items.value[index]
  if (!drop) return

  if (index === centerIndex.value) {
    router.push(`/drops/${drop.slug}`)
    return
  }

  goTo(index - centerIndex.value)
}

function onKeydown(event) {
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    prev()
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    next()
  }
}

watch(
  () => props.drops.map((drop) => drop.slug).join('|'),
  () => reset(),
  { immediate: true }
)

onMounted(() => {
  measure()

  if (typeof ResizeObserver !== 'undefined' && viewportRef.value) {
    resizeObserver = new ResizeObserver(() => measure())
    resizeObserver.observe(viewportRef.value)
  }
})

onBeforeUnmount(() => {
  cancelAnimation()
  resizeObserver?.disconnect()
  resizeObserver = null
})
</script>

<template>
  <div class="relative" :style="{ '--drop-card-w': CARD_WIDTH }">
    <div
      ref="viewportRef"
      class="drop-carousel-viewport relative touch-pan-y select-none overflow-hidden pb-8 pt-16 outline-none focus-visible:ring-2 focus-visible:ring-gray-900/30 md:pb-10 md:pt-24"
      :class="dragging ? 'cursor-grabbing' : 'cursor-grab'"
      role="region"
      aria-roledescription="carousel"
      aria-label="限时场次轮播"
      tabindex="0"
      @click.capture="onClickCapture"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @keydown="onKeydown"
    >
      <div ref="trackRef" class="flex items-center gap-7" :style="trackStyle">
        <div
          v-for="(drop, index) in items"
          :key="`${drop.slug}-${index}`"
          class="w-[var(--drop-card-w)] shrink-0"
          :style="cardStyle(index)"
          :aria-hidden="Math.abs(relativeSteps(index)) > 0.5"
          data-carousel-card
          @click="handleCardClick(index)"
        >
          <DropCarouselCard :drop="drop" :active="index === centerIndex" />
        </div>
      </div>
    </div>

    <p class="sr-only" aria-live="polite">
      当前场次：{{ activeDrop?.title || '暂无' }}，{{ pad2(activeIndex + 1) }} / {{ pad2(count) }}
    </p>

    <button
      type="button"
      class="absolute left-2 top-[30%] z-40 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border-2 border-gray-900 bg-white text-gray-900 shadow-[4px_4px_0_#111827] transition-all hover:scale-105 hover:shadow-[6px_6px_0_#111827] focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:opacity-30 sm:flex lg:left-6"
      aria-label="上一场"
      :disabled="isSingle"
      @click="prev"
    >
      <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M15 19l-7-7 7-7"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2.2"
        />
      </svg>
    </button>

    <button
      type="button"
      class="absolute right-2 top-[30%] z-40 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border-2 border-gray-900 bg-white text-gray-900 shadow-[4px_4px_0_#111827] transition-all hover:scale-105 hover:shadow-[6px_6px_0_#111827] focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:opacity-30 sm:flex lg:right-6"
      aria-label="下一场"
      :disabled="isSingle"
      @click="next"
    >
      <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 5l7 7-7 7" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" />
      </svg>
    </button>

    <div class="mt-1 flex flex-col items-center gap-3">
      <div class="flex items-center gap-2.5">
        <button
          type="button"
          class="flex h-9 w-9 items-center justify-center rounded-full border border-gray-900/20 text-gray-700 transition hover:border-gray-900 hover:text-gray-900 disabled:opacity-30 sm:hidden"
          aria-label="上一场"
          :disabled="isSingle"
          @click="prev"
        >
          <svg
            class="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              d="M15 19l-7-7 7-7"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
            />
          </svg>
        </button>

        <div class="flex items-center gap-1">
          <button
            v-for="(drop, index) in drops"
            :key="drop.slug"
            type="button"
            class="flex h-7 w-7 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900/40"
            :aria-label="`切换到第 ${index + 1} 场：${drop.title}`"
            :aria-current="index === activeIndex ? 'true' : undefined"
            @click="goToDrop(index)"
          >
            <span
              class="block h-1.5 rounded-full transition-all duration-300"
              :class="
                index === activeIndex ? 'w-6 bg-gray-900' : 'w-1.5 bg-gray-300 hover:bg-gray-500'
              "
            ></span>
          </button>
        </div>

        <button
          type="button"
          class="flex h-9 w-9 items-center justify-center rounded-full border border-gray-900/20 text-gray-700 transition hover:border-gray-900 hover:text-gray-900 disabled:opacity-30 sm:hidden"
          aria-label="下一场"
          :disabled="isSingle"
          @click="next"
        >
          <svg
            class="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              d="M9 5l7 7-7 7"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
            />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>
