<script setup>
/**
 * 热销榜单页
 *
 * 首屏占满视口，向下滚动时内容缩放淡出、榜单面板盖上来（--p 由滚动进度驱动）。
 * 结构：StockX 的榜单信息密度 + Billboard 的名次升降 + Phenomenon 的排版节奏。
 */
import { computed, onBeforeUnmount, onMounted, ref, watchEffect } from 'vue'

import ShopHeader from '@/components/shop/ShopHeader.vue'
import ShopFooter from '@/components/shop/ShopFooter.vue'
import TrendingHero from '@/components/trending/TrendingHero.vue'
import TrendingPodium from '@/components/trending/TrendingPodium.vue'
import TrendingRow from '@/components/trending/TrendingRow.vue'
import {
  itemsWithBaseline,
  marketSummary,
  mostActive,
  tickerWords,
  trendTabs
} from '@/data/trending'

const activeTab = ref('heat')

const comparators = {
  heat: (a, b) => b.heat - a.heat,
  sold7d: (a, b) => b.sold7d - a.sold7d,
  change24h: (a, b) => b.change24h - a.change24h,
  rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
  releasedAt: (a, b) => String(b.releasedAt).localeCompare(String(a.releasedAt))
}

const activeTabMeta = computed(
  () => trendTabs.find((tab) => tab.key === activeTab.value) ?? trendTabs[0]
)

const ranked = computed(() => {
  const compare = comparators[activeTab.value] ?? comparators.heat
  return [...itemsWithBaseline]
    .sort(compare)
    .map((item, index) => ({
      ...item,
      rank: index + 1,
      delta: item.prevRank - (index + 1)
    }))
})

const podium = computed(() => ranked.value.slice(0, 3))
const rows = computed(() => ranked.value.slice(3))
const maxSold = computed(() => Math.max(...itemsWithBaseline.map((item) => item.sold7d)))

const updatedAt = new Date().toLocaleTimeString('zh-CN', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false
})

/* ---------- 首屏收起 ---------- */
const pageRef = ref(null)
let rafId = 0

function syncHeadOffset() {
  const page = pageRef.value
  if (!page) return
  const header = page.querySelector('header')
  page.style.setProperty('--tr-head', `${header?.offsetHeight ?? 0}px`)
}

function syncHeroProgress() {
  const page = pageRef.value
  const hero = page?.querySelector('.tr-hero')
  if (!hero) return

  const height = hero.offsetHeight || 1
  const progress = Math.min(1, Math.max(0, window.scrollY / (height * 0.7)))
  hero.style.setProperty('--p', progress.toFixed(3))
}

function onScroll() {
  if (rafId) return
  rafId = requestAnimationFrame(() => {
    rafId = 0
    syncHeroProgress()
  })
}

function onResize() {
  syncHeadOffset()
  syncHeroProgress()
}

onMounted(() => {
  syncHeadOffset()
  syncHeroProgress()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onResize)
  if (rafId) cancelAnimationFrame(rafId)
})

watchEffect(() => {
  const appTitle = import.meta.env.VITE_APP_TITLE || 'Shopcart'
  document.title = `热销榜单 - ${appTitle}`
})
</script>

<template>
  <div ref="pageRef" class="tr-page">
    <ShopHeader :show-nav="true" />

    <main>
      <TrendingHero
        :summary="marketSummary"
        :active="mostActive"
        :words="tickerWords"
        :items="ranked"
        :updated-at="`更新于 ${updatedAt}`"
      />

      <section class="tr-board" aria-labelledby="tr-board-title">
        <div class="tr-container">
          <header class="tr-board__head">
            <div class="tr-board__headline">
              <h2 id="tr-board-title" class="tr-board__title">实时名次</h2>
            </div>
            <p class="tr-board__desc">
              升降幅度来自与上一期榜单名次的对比。切换维度只改变排序方式、不改变基线，
              因此同一件商品在不同维度下会呈现不同的升降状态。
            </p>
          </header>

          <div class="tr-tabs" role="tablist" aria-label="榜单排序维度">
            <button
              v-for="tab in trendTabs"
              :key="tab.key"
              class="tr-tabs__item"
              :class="{ 'is-active': activeTab === tab.key }"
              type="button"
              role="tab"
              :aria-selected="activeTab === tab.key"
              @click="activeTab = tab.key"
            >
              <span class="tr-tabs__label">{{ tab.label }}</span>
            </button>

            <p class="tr-tabs__meta">
              按 <b>{{ activeTabMeta.label }}</b> 排序 · {{ activeTabMeta.hint }}
            </p>
          </div>

          <TrendingPodium :key="`podium-${activeTab}`" :items="podium" />

          <div class="tr-list">
            <div class="tr-list__head" aria-hidden="true">
              <span class="tr-list__col tr-list__col--rank">排名</span>
              <span class="tr-list__col tr-list__col--item">商品 / 评分</span>
              <span class="tr-list__col tr-list__col--spark">近 7 日走势</span>
              <span class="tr-list__col tr-list__col--price">成交价</span>
              <span class="tr-list__col"></span>
            </div>

            <TransitionGroup tag="div" name="tr-stagger" class="tr-list__body">
              <TrendingRow
                v-for="(item, index) in rows"
                :key="item.key"
                :item="item"
                :rank="item.rank"
                :delta="item.delta"
                :max-sold="maxSold"
                :index="index"
              />
            </TransitionGroup>
          </div>

          <aside v-reveal class="tr-note">
            <div class="tr-note__item">
              <span class="tr-note__k">▲ / ▼</span>
              <p>较上一期的名次变化，数字为跨越的位数；<b>新</b> 表示本期新上榜。</p>
            </div>
            <div class="tr-note__item">
              <span class="tr-note__k">¥ 成交价</span>
              <p>取近 24 小时成交的中位价，随市场浮动，非官方吊牌价。</p>
            </div>
            <div class="tr-note__item">
              <span class="tr-note__k">★ 评分</span>
              <p>仅统计已签收订单的评价，括号内为评价条数。</p>
            </div>
            <div class="tr-note__item">
              <span class="tr-note__k">走势</span>
              <p>近 7 日成交均价折线，末端圆点为当前价，颜色随涨跌变化。</p>
            </div>
          </aside>
        </div>
      </section>
    </main>

    <ShopFooter variant="full" />
  </div>
</template>