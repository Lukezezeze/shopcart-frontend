<script setup>
import { computed } from 'vue'

const props = defineProps({
  items: { type: Array, default: () => ['LIMITED DROP', '限时掉落'] },
  speed: { type: Number, default: 30 },
  pillLabel: { type: String, default: '' },
  bandColor: { type: String, default: '' },
  bandTextColor: { type: String, default: '' },
  sticky: { type: Boolean, default: false }
})

const repeatedItems = computed(() => {
  const base = props.items.length ? props.items : ['LIMITED DROP', '限时掉落']
  return Array.from({ length: 3 }).flatMap(() => base)
})

const duration = computed(() => `${Math.max(12, Number(props.speed) || 30)}s`)
</script>

<template>
  <div
    class="drop-band"
    :class="{ 'drop-band-sticky': sticky }"
    :style="{
      '--drop-marquee-duration': duration,
      '--drop-band': bandColor || undefined,
      '--drop-band-text': bandTextColor || undefined
    }"
  >
    <div class="drop-band-track" aria-hidden="true">
      <div v-for="copy in 2" :key="copy" class="drop-band-group">
        <template v-for="(item, index) in repeatedItems" :key="`${copy}-${index}`">
          <span class="drop-band-word">{{ item }}</span>
          <span class="drop-band-dot"></span>
        </template>
      </div>
    </div>

    <div v-if="pillLabel" class="drop-band-pill">
      <span class="h-1.5 w-1.5 rounded-full bg-[#E23D28]"></span>
      {{ pillLabel }}
    </div>

    <span class="sr-only">{{ items.join(' · ') }}</span>
  </div>
</template>
