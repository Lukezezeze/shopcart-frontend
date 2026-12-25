<script setup>
import { formatDropDate } from '@/utils/drop'

defineProps({
  nextDrop: { type: Object, default: null },
  accent: { type: String, default: '#E23D28' }
})
</script>

<template>
  <section v-if="nextDrop" class="border-t border-gray-200 bg-white">
    <div class="mx-auto max-w-[1240px] px-4 py-12 md:px-8 md:py-16">
      <div class="flex flex-wrap items-end justify-between gap-8">
        <div>
          <p class="text-[9px] font-bold uppercase tracking-[0.32em] text-gray-400 md:text-[10px]">
            NEXT DROP / 下一场
          </p>
          <h2 class="mt-4 text-[clamp(2rem,4vw,3.6rem)] font-black leading-[0.95] tracking-tight text-gray-900">
            {{ nextDrop.title }}
          </h2>
          <p class="mt-3 text-sm text-gray-500">
            {{ formatDropDate(nextDrop.startsAt) }} 开抢
          </p>
        </div>

        <RouterLink
          :to="`/drops/${nextDrop.slug}`"
          class="group inline-flex items-center gap-2 rounded-full border-2 border-gray-900 px-6 py-3 text-sm font-bold text-gray-900 transition hover:bg-gray-900 hover:text-white"
        >
          查看下一场
          <svg
            class="h-4 w-4 transition-transform group-hover:translate-x-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              d="M5 12h14m0 0l-6-6m6 6l-6 6"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
            />
          </svg>
        </RouterLink>
      </div>
    </div>
  </section>
</template>
