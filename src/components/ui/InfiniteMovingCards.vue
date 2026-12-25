<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const SPEED_PX_PER_SEC = {
  slow: 26,
  normal: 44,
  fast: 74
}

const props = defineProps({
  items: { type: Array, default: () => [] },
  direction: {
    type: String,
    default: 'left',
    validator: (value) => ['left', 'right'].includes(value)
  },
  speed: {
    type: String,
    default: 'normal',
    validator: (value) => ['slow', 'normal', 'fast'].includes(value)
  },
  pauseOnHover: { type: Boolean, default: true },
  gap: { type: Number, default: 16 },
  loop: { type: Boolean, default: true },
  showGradientMask: { type: Boolean, default: true },
  maskColor: { type: String, default: '#ffffff' },
  ariaLabel: { type: String, default: '无限滚动卡片列表，悬停或聚焦时暂停' },
  itemKey: { type: [String, Function], default: 'id' }
})

const viewportRef = ref(null)
const trackRef = ref(null)
const prefersReducedMotion = ref(false)
const isHovering = ref(false)
const isFocusWithin = ref(false)
const isInView = ref(true)
const isMeasured = ref(false)

const sets = computed(() => (props.loop && !prefersReducedMotion.value ? [0, 1] : [0]))
const isStatic = computed(() => prefersReducedMotion.value)

let distance = 0
let offset = 0
let lastTime = 0
let rafId = 0
let resizeObserver = null
let intersectionObserver = null
let motionQuery = null

const isPaused = computed(
  () =>
    !isInView.value ||
    props.items.length <= 1 ||
    (props.pauseOnHover && (isHovering.value || isFocusWithin.value))
)

function keyOf(item) {
  if (typeof props.itemKey === 'function') return props.itemKey(item)
  return item?.[props.itemKey] ?? 'item'
}

function applyTransform() {
  const track = trackRef.value
  if (!track) return
  const value = prefersReducedMotion.value ? 0 : offset
  track.style.transform = `translate3d(${value}px, 0, 0)`
}

function measure() {
  const track = trackRef.value
  const viewport = viewportRef.value
  const firstSet = track?.firstElementChild
  if (!track || !viewport || !firstSet) return

  const setWidth = firstSet.getBoundingClientRect().width
  const previousDistance = distance

  if (props.loop) {
    distance = setWidth > 0 ? setWidth + props.gap : 0
  } else {
    distance = Math.max(0, track.scrollWidth - viewport.clientWidth)
  }

  isMeasured.value = distance > 0

  if (distance !== previousDistance || !isMeasured.value) {
    offset = props.direction === 'right' ? -distance : 0
  }

  if (!props.loop) {
    offset = Math.min(0, Math.max(-distance, offset))
  }

  applyTransform()
}

function resetPosition() {
  offset = props.direction === 'right' ? -distance : 0
  applyTransform()
}

function tick(now) {
  rafId = requestAnimationFrame(tick)

  if (!lastTime) {
    lastTime = now
    return
  }

  const delta = Math.min(now - lastTime, 64)
  lastTime = now

  if (
    !isMeasured.value ||
    distance <= 0 ||
    prefersReducedMotion.value ||
    isPaused.value
  ) {
    return
  }

  const step = (SPEED_PX_PER_SEC[props.speed] ?? SPEED_PX_PER_SEC.normal) * (delta / 1000)
  offset += props.direction === 'left' ? -step : step

  if (props.loop) {
    if (props.direction === 'left') {
      while (offset <= -distance) offset += distance
    } else {
      while (offset >= 0) offset -= distance
    }
  } else if (props.direction === 'left') {
    offset = Math.max(-distance, offset)
  } else {
    offset = Math.min(0, offset)
  }

  applyTransform()
}

function handleMotionPreference(event) {
  prefersReducedMotion.value = event.matches
  lastTime = 0
  nextTick(() => {
    measure()
    applyTransform()
  })
}

function handleEnter() {
  if (window.matchMedia('(hover: hover)').matches) {
    isHovering.value = true
  }
}

function handleLeave() {
  isHovering.value = false
}

function handleFocusIn(event) {
  if (event.target?.matches?.(':focus-visible')) {
    isFocusWithin.value = true
  }
}

function handleFocusOut() {
  isFocusWithin.value = false
}

watch(
  () => [props.items.length, props.gap],
  () => nextTick(measure)
)

watch(
  () => [props.loop, props.direction, prefersReducedMotion.value],
  () =>
    nextTick(() => {
      measure()
      resetPosition()
    })
)

onMounted(() => {
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  prefersReducedMotion.value = motionQuery.matches
  motionQuery.addEventListener?.('change', handleMotionPreference)

  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(measure)
    if (trackRef.value) resizeObserver.observe(trackRef.value)
    if (viewportRef.value) resizeObserver.observe(viewportRef.value)
  }

  if (typeof IntersectionObserver !== 'undefined' && viewportRef.value) {
    intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isInView.value = entry.isIntersecting
      },
      { threshold: 0 }
    )
    intersectionObserver.observe(viewportRef.value)
  }

  measure()
  document.fonts?.ready.then(measure)
  rafId = requestAnimationFrame(tick)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(rafId)
  resizeObserver?.disconnect()
  intersectionObserver?.disconnect()
  motionQuery?.removeEventListener?.('change', handleMotionPreference)
})
</script>

<template>
  <div
    class="relative w-full"
    :style="{ '--imc-mask-color': maskColor }"
    role="region"
    :aria-label="ariaLabel"
    @mouseenter="handleEnter"
    @mouseleave="handleLeave"
    @focusin="handleFocusIn"
    @focusout="handleFocusOut"
  >
    <div
      ref="viewportRef"
      class="imc-viewport"
      :class="{ 'imc-viewport--static': isStatic }"
    >
      <div ref="trackRef" class="imc-track" :style="{ gap: `${gap}px` }">
        <div
          v-for="setIndex in sets"
          :key="`set-${setIndex}`"
          class="imc-set"
          :style="{ gap: `${gap}px` }"
          :aria-hidden="setIndex === 1 ? 'true' : undefined"
          :inert="setIndex === 1 ? true : undefined"
        >
          <div
            v-for="(item, index) in items"
            :key="`${keyOf(item)}-${setIndex}-${index}`"
            class="imc-card"
          >
            <slot name="item" :item="item" :index="index">
              <article
                class="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-transform hover:-translate-y-0.5"
                :style="{
                  minWidth: 'min(20rem, calc(100vw - 4rem))',
                  maxWidth: '356px'
                }"
              >
                <div v-if="item.image" class="h-36 w-full overflow-hidden border-b border-gray-200">
                  <img
                    :src="item.image"
                    :alt="item.title || 'Card image'"
                    class="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div class="space-y-3 p-4">
                  <h3
                    v-if="item.title"
                    class="text-base font-semibold tracking-tight text-gray-900"
                  >
                    {{ item.title }}
                  </h3>
                  <p v-if="item.description" class="text-sm leading-relaxed text-gray-600">
                    {{ item.description }}
                  </p>

                  <div
                    v-if="typeof item.rating === 'number'"
                    class="flex items-center gap-0.5 text-sm"
                  >
                    <span
                      v-for="star in Math.round(item.rating)"
                      :key="`star-${star}`"
                      class="text-amber-400"
                    >
                      ★
                    </span>
                  </div>

                  <div v-if="item.tags?.length" class="flex flex-wrap gap-1.5">
                    <span
                      v-for="tag in item.tags"
                      :key="tag"
                      class="rounded-full border border-gray-200 bg-gray-100 px-2 py-0.5 text-[11px] text-gray-600"
                    >
                      {{ tag }}
                    </span>
                  </div>

                  <div
                    v-if="item.avatar || item.name || item.role"
                    class="flex items-center gap-2 pt-1"
                  >
                    <img
                      v-if="item.avatar"
                      :src="item.avatar"
                      :alt="item.name || 'Avatar'"
                      class="h-8 w-8 rounded-full border border-gray-200 object-cover"
                      loading="lazy"
                    />
                    <div>
                      <p v-if="item.name" class="text-sm font-medium text-gray-900">
                        {{ item.name }}
                      </p>
                      <p v-if="item.role" class="text-xs text-gray-500">{{ item.role }}</p>
                    </div>
                  </div>
                </div>
              </article>
            </slot>
          </div>
        </div>
      </div>
    </div>

    <template v-if="showGradientMask && !isStatic">
      <div class="imc-mask imc-mask--left" aria-hidden="true"></div>
      <div class="imc-mask imc-mask--right" aria-hidden="true"></div>
    </template>
  </div>
</template>

<style scoped>
.imc-viewport {
  overflow: hidden;
}

.imc-viewport--static {
  overflow-x: auto;
  scrollbar-width: thin;
  scrollbar-color: #d1d5db transparent;
}

.imc-viewport--static::-webkit-scrollbar {
  height: 6px;
}

.imc-viewport--static::-webkit-scrollbar-thumb {
  border-radius: 9999px;
  background: #d1d5db;
}

.imc-track {
  display: flex;
  width: max-content;
  padding: 6px 0;
  will-change: transform;
}

.imc-set {
  display: flex;
  flex: 0 0 auto;
  align-items: stretch;
}

.imc-card {
  display: flex;
  flex: 0 0 auto;
}

.imc-mask {
  position: absolute;
  top: 0;
  bottom: 0;
  z-index: 1;
  width: 1.5rem;
  pointer-events: none;
}

@media (min-width: 640px) {
  .imc-mask {
    width: 2rem;
  }
}

.imc-mask--left {
  left: 0;
  background: linear-gradient(
    to right,
    var(--imc-mask-color) 0%,
    var(--imc-mask-color) 35%,
    transparent 100%
  );
}

.imc-mask--right {
  right: 0;
  background: linear-gradient(
    to left,
    var(--imc-mask-color) 0%,
    var(--imc-mask-color) 35%,
    transparent 100%
  );
}

@media (prefers-reduced-motion: reduce) {
  .imc-track {
    will-change: auto;
  }
}
</style>
