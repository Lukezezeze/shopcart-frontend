<script setup>
import { computed } from 'vue'

import { getDropStatusMeta, pad2 } from '@/utils/drop'

const props = defineProps({
  status: { type: String, default: 'upcoming' },
  no: { type: Number, default: 1 }
})

const RING_WORD = {
  upcoming: 'COMING SOON',
  live: 'LIVE NOW',
  low_stock: 'LOW STOCK',
  sold_out: 'SOLD OUT',
  ended: 'ENDED',
  paused: 'PAUSED'
}

const PALETTES = {
  upcoming: { bg: '#ffffff', ink: '#111827' },
  live: { bg: '#e23d28', ink: '#ffffff' },
  low_stock: { bg: '#f4b400', ink: '#111827' },
  sold_out: { bg: '#d6d3d1', ink: '#44403c' },
  ended: { bg: '#111827', ink: '#ffffff' },
  paused: { bg: '#fde68a', ink: '#92400e' }
}

const meta = computed(() => getDropStatusMeta(props.status))
const palette = computed(() => PALETTES[props.status] || PALETTES.upcoming)

const pathId = `drop-status-sticker-${props.no}-${Math.random().toString(36).slice(2, 8)}`
const ringText = computed(() => {
  const word = RING_WORD[props.status] || 'LIMITED DROP'
  return `${word} · DROP ${pad2(props.no)} · ${word} · `
})
const stickerStyle = computed(() => ({
  '--drop-sticker-bg': palette.value.bg,
  '--drop-sticker-ink': palette.value.ink
}))
</script>

<template>
  <div
    class="drop-status-sticker"
    :style="stickerStyle"
    role="img"
    :aria-label="`第 ${pad2(no)} 场 · ${meta.label}`"
  >
    <svg class="drop-status-sticker__ring" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <path
          :id="pathId"
          d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0"
          fill="none"
        />
      </defs>
      <text>
        <textPath :href="`#${pathId}`" startOffset="0%">{{ ringText }}</textPath>
      </text>
    </svg>

    <span class="drop-status-sticker__icon" aria-hidden="true">
      <svg
        v-if="status === 'live'"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          d="M12 22c4.4 0 7-2.8 7-6.4 0-2.4-1.2-4.3-3.2-6.2-.4 2-1.4 3.2-2.6 3.8.3-3.6-1.2-6.2-3.8-8.2.1 3.3-1.6 5.1-2.8 7.3A8.9 8.9 0 005 15.6C5 19.2 7.6 22 12 22z"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="1.8"
        />
      </svg>

      <svg
        v-else-if="status === 'low_stock'"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          d="M13 2L4.2 13.2c-.4.5 0 1.3.7 1.3H11l-1 7.5 8.8-11.2c.4-.5 0-1.3-.7-1.3H12l1-7.5z"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="1.8"
        />
      </svg>

      <svg
        v-else-if="status === 'sold_out'"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          d="M6 6l12 12M18 6L6 18"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2.2"
        />
      </svg>

      <svg
        v-else-if="status === 'ended'"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          d="M5 13l4 4L19 7"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2.2"
        />
      </svg>

      <svg
        v-else-if="status === 'paused'"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          d="M9 5v14M15 5v14"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2.4"
        />
      </svg>

      <svg v-else fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="8.5" stroke-width="1.8" />
        <path
          d="M12 7v5l3 2"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="1.8"
        />
      </svg>
    </span>

    <span class="drop-status-sticker__label">{{ meta.label }}</span>
  </div>
</template>
