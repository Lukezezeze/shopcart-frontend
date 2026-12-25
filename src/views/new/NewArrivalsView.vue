<script setup>
import { onBeforeUnmount, onMounted, ref, watchEffect } from 'vue'

import NewArrivalRow from '@/components/new/NewArrivalRow.vue'
import NewArrivalsHero from '@/components/new/NewArrivalsHero.vue'
import ShopFooter from '@/components/shop/ShopFooter.vue'
import ShopHeader from '@/components/shop/ShopHeader.vue'
import { useNewArrivalDeck } from '@/composables/useNewArrivalDeck'
import { newArrivalCount, newArrivalHeroImages, newArrivals } from '@/data/newArrivals'

const deckRef = ref(null)
const now = ref(Date.now())

const { activeIndex, rowOpacity, scrollToRow } = useNewArrivalDeck(deckRef, newArrivalCount)

/** 首屏的“下拉展开”把第一张折页滚到导航下方。 */
function unfoldDeck() {
  scrollToRow(0)
}

let clock = null
let previousBodyBg = ''

onMounted(() => {
  previousBodyBg = document.body.style.backgroundColor
  document.body.style.backgroundColor = '#fff'
  clock = window.setInterval(() => {
    now.value = Date.now()
  }, 30000)
})

onBeforeUnmount(() => {
  if (clock) window.clearInterval(clock)
  document.body.style.backgroundColor = previousBodyBg
})

watchEffect(() => {
  const appTitle = import.meta.env.VITE_APP_TITLE || 'Shopcart'
  document.title = `新品上市 - ${appTitle}`
})
</script>

<template>
  <div class="new-page min-h-screen bg-white font-sans text-[#111111] antialiased">
    <ShopHeader :show-nav="true" sticky-header />

    <main>
      <!-- 首屏：NEW ARRIVALS + 图片甬道，向下滚动时收起 -->
      <NewArrivalsHero :images="newArrivalHeroImages" @unfold="unfoldDeck" />

      <!-- 折叠新品叠层 -->
      <section ref="deckRef" class="new-deck" aria-label="新品列表">
        <NewArrivalRow
          v-for="(item, index) in newArrivals"
          :key="item.id"
          :item="item"
          :index="index"
          :total="newArrivalCount"
          :active-index="activeIndex"
          :opacity="rowOpacity[index] ?? 1"
          :now="now"
          @jump="scrollToRow"
        />
      </section>

      <!-- 尾页 -->
      <section class="new-outro">
        <div class="new-outro__inner">
          <div class="new-outro__meta">
            <span>NEXT ARRIVAL</span>
            <span>EVERY FRIDAY / 10:00</span>
          </div>

          <div class="new-outro__grid">
            <div>
              <p class="new-kicker">THE NEXT FOLD</p>
              <h2 class="new-outro__title">
                下一件，<br />
                <span>正在路上。</span>
              </h2>
            </div>

            <div class="new-outro__aside">
              <p>
                每一件新品都从一个很小的想法开始。我们把它做出来，折好，再交到你手上。
              </p>
              <div class="new-outro__actions">
                <RouterLink to="/products" class="new-cta">
                  浏览全部商品
                  <svg
                    class="h-3.5 w-3.5"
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
                </RouterLink>
                <RouterLink to="/drops" class="new-outline-link">看看限时掉落</RouterLink>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>

    <ShopFooter variant="full" />
  </div>
</template>
