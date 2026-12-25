<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: { type: String, default: 'upcoming' },
  reminded: { type: Boolean, default: false },
  waitlisted: { type: Boolean, default: false },
  reserved: { type: Boolean, default: false },
  busy: { type: Boolean, default: false },
  block: { type: Boolean, default: true }
})

const emit = defineEmits(['click'])

const isLive = computed(() => ['live', 'low_stock'].includes(props.status))

const label = computed(() => {
  if (props.busy) return '处理中…'
  if (props.reserved) return '查看中签记录'
  if (props.status === 'upcoming') return props.reminded ? '已设置提醒 · 修改' : '提醒我'
  if (isLive.value) return '立即抢购'
  if (props.status === 'sold_out') return props.waitlisted ? '已加入候补' : '加入候补'
  if (props.status === 'ended') return '本场已结束'
  if (props.status === 'paused') return '本场暂停'
  return '暂不可抢'
})

const disabled = computed(() => {
  if (props.busy) return true
  if (props.reserved) return false
  return (
    props.status === 'ended' ||
    props.status === 'paused' ||
    (props.status === 'sold_out' && props.waitlisted)
  )
})

const buttonClass = computed(() => {
  if (props.busy) return 'bg-brand text-white opacity-80'
  if (props.reserved) return 'bg-brand text-white hover:bg-brand-dark'
  if (isLive.value) return 'bg-brand text-white hover:bg-brand-dark'
  if (props.status === 'upcoming') return 'border-2 border-gray-900 bg-white text-gray-900 hover:bg-gray-50'
  if (props.status === 'sold_out' && !props.waitlisted) {
    return 'border-2 border-gray-900 bg-white text-gray-900 hover:bg-gray-50'
  }
  return 'border-2 border-gray-200 bg-gray-100 text-gray-400'
})
</script>

<template>
  <button
    type="button"
    class="inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 text-sm font-bold transition-all duration-200 active:scale-[0.99] disabled:cursor-not-allowed"
    :class="[
      buttonClass,
      block ? 'w-full' : '',
      status === 'low_stock' && !busy && !reserved ? 'drop-cta-pulse' : ''
    ]"
    :disabled="disabled"
    @click="emit('click')"
  >
    <svg
      v-if="busy"
      class="h-4 w-4 animate-spin"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle class="opacity-25" cx="12" cy="12" r="9" stroke="currentColor" stroke-width="3" />
      <path
        class="opacity-75"
        d="M21 12a9 9 0 00-9-9"
        stroke="currentColor"
        stroke-linecap="round"
        stroke-width="3"
      />
    </svg>
    {{ label }}
    <svg
      v-if="!busy && (isLive || reserved)"
      class="h-4 w-4"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        d="M5 12h14m0 0l-6-6m6 6l-6 6"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="2"
      />
    </svg>
  </button>
</template>
