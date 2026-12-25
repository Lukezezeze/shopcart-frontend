<script setup>
import { computed } from 'vue'

import { formatCountdown, isDropUrgent, pad2 } from '@/utils/drop'

const props = defineProps({
  parts: { type: Object, required: true },
  status: { type: String, default: 'live' },
  label: { type: String, default: '' }
})

const urgent = computed(
  () => isDropUrgent(props.parts) || props.status === 'low_stock'
)

const units = computed(() => [
  { value: props.parts.days, label: '天' },
  { value: props.parts.hours, label: '时' },
  { value: props.parts.minutes, label: '分' },
  { value: props.parts.seconds, label: '秒' }
])

const ariaLabel = computed(
  () =>
    `${props.label || '倒计时'} ${props.parts.days}天 ${pad2(props.parts.hours)}小时 ${pad2(
      props.parts.minutes
    )}分 ${pad2(props.parts.seconds)}秒`
)
</script>

<template>
  <div
    class="flex items-end gap-1.5"
    role="timer"
    :aria-label="ariaLabel"
  >
    <template v-for="(unit, index) in units" :key="unit.label">
      <span
        v-if="index > 0"
        class="pb-5 text-lg font-black leading-none"
        :class="urgent ? 'text-[#E23D28]/50' : 'text-gray-300'"
        aria-hidden="true"
      >
        :
      </span>
      <div
        class="flex min-w-[54px] flex-col items-center rounded-xl border-2 px-2 py-2 md:min-w-[62px]"
        :class="
          urgent
            ? 'border-red-200 bg-red-50/60'
            : 'border-gray-900 bg-white'
        "
      >
        <span
          class="drop-number text-[clamp(1.6rem,3vw,2.5rem)] font-black leading-none"
          :class="urgent ? 'text-[#E23D28]' : 'text-gray-900'"
        >
          {{ pad2(unit.value) }}
        </span>
        <span class="mt-1.5 text-[9px] font-bold tracking-[0.2em] text-gray-400">
          {{ unit.label }}
        </span>
      </div>
    </template>
    <span class="sr-only">{{ formatCountdown(parts) }}</span>
  </div>
</template>
