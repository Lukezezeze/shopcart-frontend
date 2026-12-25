<script setup>
import { computed } from 'vue'

import DropStatusSticker from '@/components/drop/DropStatusSticker.vue'
import { useDropStore } from '@/stores/drop'
import {
  getCountdown,
  getDropCountdownLabel,
  getDropStatusLabel,
  isDropUrgent,
  pad2
} from '@/utils/drop'

const props = defineProps({
  drop: { type: Object, required: true },
  active: { type: Boolean, default: false }
})

const store = useDropStore()

const effectiveStatus = computed(() => {
  const phase = getCountdown(props.drop.schedule, store.serverNow).phase
  if (phase === 'ended') return 'ended'
  if (phase === 'live' && props.drop.status === 'upcoming') return 'live'
  return props.drop.status
})

const effectiveDrop = computed(() => ({ ...props.drop, status: effectiveStatus.value }))
const parts = computed(() => getCountdown(props.drop.schedule, store.serverNow))
const countdown = computed(() => getDropCountdownLabel(effectiveDrop.value, store.serverNow))
const statusLabel = computed(() => getDropStatusLabel(effectiveStatus.value))

const soldOut = computed(() => effectiveStatus.value === 'sold_out')
const ended = computed(() => effectiveStatus.value === 'ended')
const isLive = computed(() => ['live', 'low_stock'].includes(effectiveStatus.value))
const urgent = computed(() => isLive.value && isDropUrgent(parts.value))

const offerLabel = computed(() => props.drop.offer?.label || '限时掉落')
</script>

<template>
  <article class="drop-carousel-card group flex h-full w-full flex-col items-center text-center">
    <div class="relative w-full">
      <div
        class="relative aspect-[4/3] w-full overflow-hidden rounded-[26px] bg-gray-100 shadow-[0_34px_70px_-36px_rgba(17,24,39,0.6)] ring-1 ring-black/5"
      >
        <img
          :src="drop.hero?.image"
          :alt="drop.hero?.alt || drop.title"
          class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          :class="soldOut || ended ? 'opacity-60 grayscale' : ''"
          :loading="active ? 'eager' : 'lazy'"
          draggable="false"
        />
        <div
          class="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/25 to-transparent"
          aria-hidden="true"
        ></div>

        <span
          class="absolute right-3 top-3 items-center rounded-full border border-gray-900/70 bg-white/95 px-2.5 py-1 text-[9px] font-black tracking-[0.18em] text-gray-900 backdrop-blur"
          :class="active ? 'inline-flex' : 'hidden sm:inline-flex'"
        >
          DROP {{ pad2(drop.no) }}
        </span>

        <span
          v-if="soldOut || ended"
          class="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/40 bg-black/65 px-3 py-1 text-[10px] font-bold tracking-wide text-white backdrop-blur"
        >
          {{ statusLabel }}
        </span>
      </div>

      <div
        class="absolute -left-3 -top-3 z-10 sm:-left-4 sm:-top-4"
        :class="active ? '' : 'hidden sm:block'"
      >
        <DropStatusSticker :status="effectiveStatus" :no="drop.no" />
      </div>
    </div>

    <div class="mt-7 flex w-full flex-1 flex-col px-2">
      <h3
        class="text-[26px] font-black leading-tight tracking-[-0.035em] text-gray-900 sm:text-[30px]"
      >
        {{ drop.title }}
      </h3>

      <div class="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[13px]">
        <span class="font-black text-[#E23D28]">{{ offerLabel }}</span>
        <span class="h-1 w-1 rounded-full bg-gray-300" aria-hidden="true"></span>
        <span class="font-semibold" :class="urgent ? 'text-[#E23D28]' : 'text-gray-900'">
          {{ countdown }}
        </span>
      </div>

      <div class="mt-7 flex items-center justify-center">
        <RouterLink
          v-if="active"
          :to="`/drops/${drop.slug}`"
          class="inline-flex items-center gap-2 rounded-full border border-gray-900 bg-gray-900 px-6 py-3 text-[12px] font-black tracking-[0.08em] text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_#111827] focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
          @click.stop
        >
          进入本场
          <svg
            class="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              d="M5 12h14m-6-6l6 6-6 6"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
            />
          </svg>
        </RouterLink>
      </div>
    </div>
  </article>
</template>
