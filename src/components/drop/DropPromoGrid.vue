<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

import DropCard from '@/components/drop/DropCard.vue'
import { useDropStore } from '@/stores/drop'

const store = useDropStore()
const loading = ref(true)
let refreshTimer = null

async function load() {
  loading.value = true
  try {
    await store.loadList({ placement: 'home' })
  } catch {
    // 错误由 store.error 展示
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  store.startClock()
  load()
  refreshTimer = window.setInterval(() => {
    store.loadList({ placement: 'home' }).catch(() => {})
  }, 30000)
})

onBeforeUnmount(() => {
  store.stopClock()
  if (refreshTimer) window.clearInterval(refreshTimer)
})
</script>

<template>
  <section id="drops" class="mx-auto max-w-[1360px] px-4 py-12 md:px-10">
    <div class="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <div class="flex items-center gap-3 text-[9px] font-bold uppercase tracking-[0.3em] text-[#E23D28] md:text-[10px]">
          <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-[#E23D28]"></span>
          LIMITED DROP / 限时掉落
        </div>
        <h2 class="mt-3 text-2xl font-black tracking-tight text-gray-900 md:text-3xl">
          限时掉落
        </h2>
        <p class="mt-1 text-sm text-gray-500">
          每天 {{ store.drops.length || 4 }} 场，售完即止。点进去看倒计时和本场精选。
        </p>
      </div>

      <RouterLink
        to="/drops"
        class="group inline-flex items-center gap-1.5 text-sm font-bold text-gray-600 transition hover:text-gray-900"
      >
        查看全部场次
        <svg class="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path d="M9 5l7 7-7 7" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" />
        </svg>
      </RouterLink>
    </div>

    <div v-if="loading" class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
      <div v-for="index in 4" :key="index" class="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div class="drop-skeleton aspect-[4/3]"></div>
        <div class="space-y-3 p-5">
          <div class="drop-skeleton h-3 w-2/3 rounded"></div>
          <div class="drop-skeleton h-6 w-1/2 rounded"></div>
          <div class="drop-skeleton h-3 w-full rounded"></div>
        </div>
      </div>
    </div>

    <div v-else-if="store.error" class="rounded-2xl border border-gray-200 bg-gray-50 px-6 py-10 text-center">
      <p class="text-sm font-semibold text-gray-700">{{ store.error }}</p>
      <button
        type="button"
        class="mt-4 rounded-full border border-gray-900 px-5 py-2 text-xs font-bold text-gray-900 transition hover:bg-gray-900 hover:text-white"
        @click="load"
      >
        重新加载
      </button>
    </div>

    <div v-else class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <DropCard v-for="drop in store.drops" :key="drop.slug" :drop="drop" />
    </div>
  </section>
</template>
