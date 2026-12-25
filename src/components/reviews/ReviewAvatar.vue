<script setup>
import { computed } from 'vue'

const props = defineProps({
  name: { type: String, default: '' },
  tone: { type: String, default: 'slate' },
  size: { type: String, default: 'md' }
})

const TONES = {
  rose: 'bg-rose-100 text-rose-700',
  amber: 'bg-amber-100 text-amber-700',
  emerald: 'bg-emerald-100 text-emerald-700',
  sky: 'bg-sky-100 text-sky-700',
  violet: 'bg-violet-100 text-violet-700',
  slate: 'bg-slate-200 text-slate-700'
}

const SIZES = {
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-14 w-14 text-lg'
}

const toneClass = computed(() => TONES[props.tone] || TONES.slate)
const sizeClass = computed(() => SIZES[props.size] || SIZES.md)
const initial = computed(() => props.name.trim().slice(0, 1).toUpperCase() || 'U')
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center justify-center rounded-full font-bold tracking-wide ring-1 ring-inset ring-black/5"
    :class="[toneClass, sizeClass]"
    aria-hidden="true"
  >
    {{ initial }}
  </span>
</template>
