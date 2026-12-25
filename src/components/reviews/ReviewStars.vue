<script setup>
import { computed } from 'vue'

const props = defineProps({
  rating: { type: Number, default: 0 },
  size: { type: String, default: 'sm' },
  tone: { type: String, default: 'brand' },
  showValue: { type: Boolean, default: false }
})

const SIZES = {
  xs: 'h-3 w-3',
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6'
}

const filledStars = computed(() => Math.max(0, Math.min(5, Math.round(props.rating))))
const sizeClass = computed(() => SIZES[props.size] || SIZES.sm)
const toneClass = computed(() => (props.tone === 'amber' ? 'text-amber-500' : 'text-brand'))
</script>

<template>
  <span
    class="inline-flex items-center gap-0.5"
    role="img"
    :aria-label="`${rating} 分，满分 5 分`"
  >
    <svg
      v-for="star in 5"
      :key="star"
      :class="[sizeClass, star <= filledStars ? toneClass : 'text-gray-300']"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        d="M10 1.6l2.6 5.27 5.82.85-4.21 4.1.99 5.79L10 14.87l-5.2 2.74.99-5.79-4.21-4.1 5.82-.85L10 1.6z"
      />
    </svg>
    <span v-if="showValue" class="ml-1 text-sm font-semibold text-gray-900">
      {{ rating.toFixed(1) }}
    </span>
  </span>
</template>
