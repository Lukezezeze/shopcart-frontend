<script setup>
import { computed } from 'vue'

import { getDropStatusMeta } from '@/utils/drop'

const props = defineProps({
  status: { type: String, default: 'upcoming' },
  size: { type: String, default: 'md' }
})

const meta = computed(() => getDropStatusMeta(props.status))
const isLive = computed(() => ['live', 'low_stock'].includes(props.status))
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full border font-bold tracking-wide"
    :class="[meta.badge, size === 'sm' ? 'px-2.5 py-0.5 text-[9px]' : 'px-3 py-1 text-[10px]']"
  >
    <span
      class="h-1.5 w-1.5 rounded-full"
      :class="[meta.dot, isLive ? 'animate-pulse' : '']"
    ></span>
    {{ meta.label }}
  </span>
</template>
