<script setup>
import { computed } from 'vue'

import DropStatusBadge from '@/components/drop/DropStatusBadge.vue'
import { useDropStore } from '@/stores/drop'
import { getCountdown, getDropCountdownLabel, pad2 } from '@/utils/drop'

const props = defineProps({
  drop: { type: Object, required: true }
})

const store = useDropStore()

const effectiveStatus = computed(() => {
  const phase = getCountdown(props.drop.schedule, store.serverNow).phase
  if (phase === 'ended') return 'ended'
  if (phase === 'live' && props.drop.status === 'upcoming') return 'live'
  return props.drop.status
})

const effectiveDrop = computed(() => ({ ...props.drop, status: effectiveStatus.value }))
const countdown = computed(() => getDropCountdownLabel(effectiveDrop.value, store.serverNow))
const soldOut = computed(() => effectiveStatus.value === 'sold_out')
const isUpcoming = computed(() => effectiveStatus.value === 'upcoming')
</script>

<template>
  <RouterLink
    :to="`/drops/${drop.slug}`"
    class="drop-card group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white"
  >
    <div class="relative overflow-hidden bg-gray-100">
      <div class="aspect-[4/3] overflow-hidden">
        <img
          :src="drop.hero?.image"
          :alt="drop.hero?.alt || drop.title"
          class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          :class="soldOut ? 'opacity-60 grayscale' : ''"
          loading="lazy"
        />
      </div>

      <div class="absolute left-3 top-3 flex items-center gap-2">
        <span class="rounded-full bg-white/90 p-0.5 shadow-sm backdrop-blur">
          <DropStatusBadge :status="effectiveStatus" size="sm" />
        </span>
      </div>

      <span
        class="absolute right-3 top-3 rounded-full border border-gray-900 bg-white/90 px-2.5 py-0.5 text-[9px] font-black tracking-[0.16em] text-gray-900 backdrop-blur"
      >
        {{ pad2(drop.no) }}
      </span>

      <div
        v-if="isUpcoming"
        class="absolute inset-x-0 bottom-0 flex items-center justify-between bg-white/90 px-4 py-2.5 text-[10px] font-semibold text-gray-600 backdrop-blur"
      >
        <span>{{ drop.category }}</span>
        <span class="text-gray-900">{{ countdown }}</span>
      </div>
    </div>

    <div class="flex flex-1 flex-col p-5">
      <div class="flex items-center justify-between gap-2 text-[9px] font-bold uppercase tracking-[0.22em] text-gray-400">
        <span>DROP {{ pad2(drop.no) }} / {{ pad2(drop.seriesTotal || 4) }}</span>
        <span>{{ drop.category }}</span>
      </div>

      <h3 class="mt-2 text-xl font-black leading-tight tracking-tight text-gray-900">
        {{ drop.title }}
      </h3>
      <p class="mt-1 line-clamp-2 text-xs leading-5 text-gray-500">
        {{ drop.subtitle }}
      </p>

      <div class="mt-auto flex items-end justify-between gap-3 pt-5">
        <div>
          <p class="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#E23D28]">
            {{ drop.offer?.label }}
          </p>
          <p class="mt-1 text-[11px] text-gray-400">
            {{ isUpcoming ? '开抢前可设置提醒' : countdown }}
          </p>
        </div>

        <span
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-300 text-gray-600 transition-all duration-300 group-hover:border-gray-900 group-hover:bg-gray-900 group-hover:text-white"
        >
          <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              d="M5 12h14m0 0l-6-6m6 6l-6 6"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
            />
          </svg>
        </span>
      </div>
    </div>
  </RouterLink>
</template>
