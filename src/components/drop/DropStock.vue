<script setup>
import { computed } from 'vue'

const props = defineProps({
  stock: { type: Object, required: true },
  status: { type: String, default: 'live' },
  accent: { type: String, default: '#E23D28' }
})

const soldOut = computed(
  () => props.status === 'sold_out' || Number(props.stock?.remaining) <= 0
)

const low = computed(
  () =>
    !soldOut.value &&
    ['live', 'low_stock'].includes(props.status) &&
    Number(props.stock?.remaining) <= Number(props.stock?.lowThreshold || 0)
)

const percent = computed(() => {
  if (soldOut.value) return 100
  if (props.status === 'upcoming') return 0
  return Math.min(100, Math.max(0, Number(props.stock?.soldPercent) || 0))
})

const leftLabel = computed(() => {
  if (soldOut.value) return '已售罄'
  if (props.status === 'upcoming') return `限量 ${props.stock?.total || 0} 份`
  return `已抢 ${percent.value}%`
})

const rightLabel = computed(() => {
  if (soldOut.value) return '本场已抢完'
  if (props.status === 'upcoming') return '待开抢'
  if (low.value) return `仅剩 ${props.stock?.remaining || 0} 份`
  return `剩 ${props.stock?.remaining || 0} 份`
})

const barColor = computed(() => {
  if (soldOut.value) return '#D1D5DB'
  if (low.value) return '#E23D28'
  return props.accent
})
</script>

<template>
  <div>
    <div class="flex items-center justify-between gap-3 text-[10px] font-semibold tracking-wide">
      <span class="text-gray-500">{{ leftLabel }}</span>
      <span :class="low || soldOut ? 'font-bold text-[#E23D28]' : 'text-gray-400'">
        {{ rightLabel }}
      </span>
    </div>

    <div class="mt-2 h-2 overflow-hidden rounded-full bg-gray-100">
      <div
        class="h-full rounded-full transition-all duration-700 ease-out"
        :style="{ width: `${percent}%`, backgroundColor: barColor }"
      ></div>
    </div>
  </div>
</template>
