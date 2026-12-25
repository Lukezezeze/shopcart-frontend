<script setup>
import { computed } from 'vue'

import { pad2 } from '@/utils/drop'

const props = defineProps({
  no: { type: Number, default: 1 },
  total: { type: Number, default: 0 },
  label: { type: String, default: 'DROP' }
})

const pathId = `drop-sticker-${props.no}-${Math.random().toString(36).slice(2, 8)}`
const ringText = computed(
  () => `${props.label} ${pad2(props.no)} · ONLY ${props.total || '—'} · `
)
</script>

<template>
  <div class="drop-sticker" aria-hidden="true">
    <svg class="drop-sticker-ring" viewBox="0 0 100 100">
      <defs>
        <path
          :id="pathId"
          d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0"
          fill="none"
        />
      </defs>
      <text class="fill-[#111827] text-[7px] font-black uppercase tracking-[0.2em]">
        <textPath :href="`#${pathId}`" startOffset="0%">{{ ringText }}</textPath>
      </text>
    </svg>
    <span class="drop-sticker-center">{{ pad2(no) }}</span>
    <span class="drop-sticker-caption">DROP</span>
  </div>
</template>
