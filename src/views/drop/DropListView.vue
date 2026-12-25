<script setup>
import { onBeforeUnmount, onMounted, ref, watchEffect } from 'vue'

import DropCarousel from '@/components/drop/DropCarousel.vue'
import ShopFooter from '@/components/shop/ShopFooter.vue'
import ShopHeader from '@/components/shop/ShopHeader.vue'
import { useDropStore } from '@/stores/drop'

const store = useDropStore()
const loading = ref(true)
let refreshTimer = null

async function load() {
  loading.value = true
  try {
    await store.loadList()
  } catch {
    // store.error 展示
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  store.startClock()
  load()
  refreshTimer = window.setInterval(() => {
    store.loadList().catch(() => {})
  }, 30000)
})

onBeforeUnmount(() => {
  store.stopClock()
  if (refreshTimer) window.clearInterval(refreshTimer)
})

watchEffect(() => {
  const appTitle = import.meta.env.VITE_APP_TITLE || 'Shopcart'
  document.title = `限时掉落 - ${appTitle}`
})
</script>

<template>
  <div class="min-h-screen bg-white font-sans text-gray-900 antialiased">
    <ShopHeader :show-nav="true" />

    <main>
      <section class="bg-white">
        <div class="mx-auto max-w-[900px] px-4 pb-8 pt-14 text-center md:pb-10 md:pt-20">
          <p class="text-[9px] font-bold uppercase tracking-[0.34em] text-[#E23D28] md:text-[10px]">
            DROP CALENDAR
          </p>
          <h1
            class="mt-4 text-[clamp(2.6rem,5vw,4.4rem)] font-black leading-[0.95] tracking-[-0.045em] text-gray-900"
          >
            限时掉落
          </h1>
        </div>
      </section>

      <section class="relative overflow-hidden bg-white">
        <div class="mx-auto max-w-[1440px]">
          <div
            v-if="loading"
            class="flex items-center justify-center gap-6 px-4 py-12 md:gap-8 md:py-16"
            aria-busy="true"
          >
            <div
              v-for="index in 3"
              :key="index"
              class="shrink-0"
              :class="index === 2 ? 'w-[min(78vw,400px)]' : 'hidden w-[280px] sm:block'"
            >
              <div class="drop-skeleton aspect-[4/3] rounded-[26px]"></div>
              <div class="mt-6 space-y-3 px-2">
                <div class="drop-skeleton mx-auto h-2.5 w-1/3 rounded"></div>
                <div class="drop-skeleton mx-auto h-6 w-1/2 rounded"></div>
                <div class="drop-skeleton mx-auto h-3 w-3/4 rounded"></div>
                <div class="drop-skeleton mx-auto h-8 w-24 rounded-full"></div>
              </div>
            </div>
          </div>

          <div v-else-if="store.error" class="px-4 py-14 md:px-10">
            <div
              class="mx-auto max-w-xl rounded-2xl border border-gray-200 bg-gray-50 px-6 py-12 text-center"
            >
              <p class="text-sm font-semibold text-gray-700">{{ store.error }}</p>
              <button
                type="button"
                class="mt-4 rounded-full border border-gray-900 px-5 py-2 text-xs font-bold text-gray-900 transition hover:bg-gray-900 hover:text-white"
                @click="load"
              >
                重新加载
              </button>
            </div>
          </div>

          <div v-else-if="!store.drops.length" class="px-4 py-14 md:px-10">
            <div
              class="mx-auto max-w-xl rounded-2xl border border-gray-200 bg-gray-50 px-6 py-16 text-center"
            >
              <p class="text-sm font-semibold text-gray-700">暂时没有进行中的场次</p>
              <button
                type="button"
                class="mt-4 text-xs font-bold text-gray-500 underline underline-offset-4 hover:text-gray-900"
                @click="load"
              >
                重新加载
              </button>
            </div>
          </div>

          <DropCarousel v-else :drops="store.drops" />
        </div>
      </section>
    </main>

    <ShopFooter variant="full" />
  </div>
</template>
