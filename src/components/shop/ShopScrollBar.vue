<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps({
  target: { type: Object, default: null }
})

const trackRef = ref(null)
const progress = ref(0)
const visibleRatio = ref(1)
const scrollable = ref(false)

let dragging = false
let resizeObserver = null
let boundElement = null

function measure() {
  const element = props.target
  if (!element) return

  const maxScroll = element.scrollWidth - element.clientWidth
  scrollable.value = maxScroll > 2
  visibleRatio.value =
    element.scrollWidth > 0 ? Math.min(1, element.clientWidth / element.scrollWidth) : 1
  progress.value = maxScroll > 0 ? Math.min(1, Math.max(0, element.scrollLeft / maxScroll)) : 0
}

function onScroll() {
  measure()
}

function unbind() {
  if (boundElement) {
    boundElement.removeEventListener('scroll', onScroll)
    boundElement = null
  }

  resizeObserver?.disconnect()
  resizeObserver = null
}

function bind(element) {
  unbind()
  if (!element) return

  boundElement = element
  element.addEventListener('scroll', onScroll, { passive: true })

  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(measure)
    resizeObserver.observe(element)
    Array.from(element.children).forEach((child) => resizeObserver.observe(child))
  }

  measure()
}

watch(() => props.target, bind, { immediate: true })

onBeforeUnmount(unbind)

function seek(clientX) {
  const track = trackRef.value
  const element = props.target
  if (!track || !element) return

  const rect = track.getBoundingClientRect()
  const thumbWidth = rect.width * visibleRatio.value
  const usableWidth = rect.width - thumbWidth
  const offset = clientX - rect.left - thumbWidth / 2
  const ratio = usableWidth > 0 ? Math.min(1, Math.max(0, offset / usableWidth)) : 0
  const maxScroll = element.scrollWidth - element.clientWidth
  element.scrollLeft = ratio * maxScroll
}

function onPointerDown(event) {
  if (!scrollable.value) return

  event.preventDefault()
  dragging = true
  trackRef.value?.setPointerCapture?.(event.pointerId)
  seek(event.clientX)
}

function onPointerMove(event) {
  if (!dragging) return
  seek(event.clientX)
}

function onPointerUp(event) {
  if (!dragging) return

  dragging = false
  trackRef.value?.releasePointerCapture?.(event.pointerId)
}

function scrollByStep(direction) {
  const element = props.target
  if (!element) return

  const card = element.firstElementChild
  const step = card ? card.getBoundingClientRect().width + 24 : 360
  element.scrollBy({ left: direction * step, behavior: 'smooth' })
}
</script>

<template>
  <div
    ref="trackRef"
    class="group flex w-full cursor-grab touch-none select-none items-center py-3 active:cursor-grabbing"
    role="scrollbar"
    aria-orientation="horizontal"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="Math.round(progress * 100)"
    tabindex="0"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerUp"
    @keydown.left.prevent="scrollByStep(-1)"
    @keydown.right.prevent="scrollByStep(1)"
  >
    <div
      class="h-1 w-full rounded-full bg-[#231f1e]/20 transition-colors group-hover:bg-[#231f1e]/30"
    >
      <div
        class="h-full rounded-full bg-[#231f1e]"
        :style="{
          width: `${visibleRatio * 100}%`,
          marginLeft: `${progress * (100 - visibleRatio * 100)}%`
        }"
      ></div>
    </div>
  </div>
</template>
