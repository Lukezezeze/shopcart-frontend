<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import ShopFooter from '@/components/shop/ShopFooter.vue'
import ShopHeader from '@/components/shop/ShopHeader.vue'
import ShopProductCard from '@/components/shop/ShopProductCard.vue'
import { categories, products } from '@/data/shop'

const route = useRoute()
const router = useRouter()

const priceRange = ref('all')
const ratingFilter = ref('all')
const sortBy = ref('featured')
const inStockOnly = ref(false)

const activeCategory = computed(() => {
  const slug = typeof route.query.category === 'string' ? route.query.category : 'all'
  return categories.some((category) => category.slug === slug) ? slug : 'all'
})

const activeCategoryInfo = computed(() =>
  categories.find((category) => category.slug === activeCategory.value)
)

const keyword = computed(() =>
  typeof route.query.keyword === 'string' ? route.query.keyword.trim() : ''
)

const sectionTitle = computed(() => {
  if (keyword.value) return '搜索结果'
  if (activeCategory.value === 'all') return '为你精选'
  return `${activeCategoryInfo.value?.zh || ''}精选`
})

const filteredProducts = computed(() => {
  const search = keyword.value.toLowerCase()

  const list = products.filter((product) => {
    const inCategory =
      activeCategory.value === 'all' || product.categories.includes(activeCategory.value)
    const matchesKeyword =
      !search ||
      product.name.toLowerCase().includes(search) ||
      product.description.toLowerCase().includes(search)
    const matchesRating =
      ratingFilter.value === 'all' || product.rating >= Number(ratingFilter.value)
    const matchesPrice =
      priceRange.value === 'all' ||
      (priceRange.value === 'under-100' && product.price < 100) ||
      (priceRange.value === '100-500' && product.price >= 100 && product.price <= 500) ||
      (priceRange.value === 'over-500' && product.price > 500)
    const matchesStock = !inStockOnly.value || product.stock === undefined || product.stock > 0

    return inCategory && matchesKeyword && matchesRating && matchesPrice && matchesStock
  })

  if (sortBy.value === 'price-asc') return [...list].sort((a, b) => a.price - b.price)
  if (sortBy.value === 'price-desc') return [...list].sort((a, b) => b.price - a.price)
  return list
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredProducts.value.length / 8)))

function resetFilters() {
  priceRange.value = 'all'
  ratingFilter.value = 'all'
  sortBy.value = 'featured'
  inStockOnly.value = false
  router.push({ name: 'product-list' })
}

const bannerSlides = [
  {
    eyebrow: '限时优惠',
    line1: '精选耳机',
    line2: '限时 5 折',
    description: 'AirPods Max、Bose 等热门耳机，精选好价限时开启。',
    cta: '立即选购',
    to: { name: 'product-list', query: { category: 'gadgets' } },
    image: '/images/airpods-max-red.png',
    imageClass: 'h-full w-full object-contain drop-shadow-2xl',
    bgClass: 'bg-[#f7f1e6]'
  },
  {
    eyebrow: '数码焕新季',
    line1: '高性能数码',
    line2: '焕新你的桌面',
    description: 'MacBook Pro 与 iPad 精选，释放创作与娱乐的更多可能。',
    cta: '查看数码',
    to: { name: 'product-list', query: { category: 'gadgets' } },
    image: '/images/macbook-pro-13.jpg',
    imageClass: 'h-full w-full rounded-2xl object-cover shadow-sm',
    bgClass: 'bg-[#eef4f0]'
  },
  {
    eyebrow: '家居好物',
    line1: '品质生活',
    line2: '从家开始',
    description: 'HomePod mini 与桌面收纳精选，打造舒适自在的生活空间。',
    cta: '探索家居',
    to: { name: 'product-list', query: { category: 'furniture' } },
    image: '/images/homepod-mini.jpg',
    imageClass: 'h-full w-full rounded-2xl object-cover shadow-sm',
    bgClass: 'bg-[#f5efe9]'
  }
]

const activeSlide = ref(0)
const currentSlide = computed(() => bannerSlides[activeSlide.value])
let bannerTimer = null

function nextSlide() {
  activeSlide.value = (activeSlide.value + 1) % bannerSlides.length
}

function prevSlide() {
  activeSlide.value = (activeSlide.value - 1 + bannerSlides.length) % bannerSlides.length
}

function goToSlide(index) {
  activeSlide.value = index
}

function stopBannerAutoPlay() {
  if (bannerTimer) {
    window.clearInterval(bannerTimer)
    bannerTimer = null
  }
}

function startBannerAutoPlay() {
  stopBannerAutoPlay()
  bannerTimer = window.setInterval(nextSlide, 5000)
}

function pauseBanner() {
  stopBannerAutoPlay()
}

function resumeBanner() {
  startBannerAutoPlay()
}

onMounted(startBannerAutoPlay)
onBeforeUnmount(stopBannerAutoPlay)
</script>

<template>
  <div class="flex min-h-screen flex-col bg-white font-sans text-[#111827] antialiased">
    <ShopHeader :show-top-bar="false" :show-nav="true" />

    <main class="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-6 md:py-8 lg:px-10">
      <!-- 活动轮播横幅 -->
      <section
        class="relative mb-8 overflow-hidden rounded-2xl transition-colors duration-500"
        :class="currentSlide.bgClass"
        aria-roledescription="carousel"
        aria-label="精选活动"
        @mouseenter="pauseBanner"
        @mouseleave="resumeBanner"
      >
        <div
          :key="activeSlide"
          class="grid grid-cols-1 items-center gap-4 px-6 pb-16 pt-8 md:grid-cols-2 md:gap-6 md:px-12 md:pb-16 md:pt-10"
        >
          <div class="relative z-10">
            <span class="text-xs font-semibold uppercase tracking-[0.18em] text-brand/70">
              {{ currentSlide.eyebrow }}
            </span>
            <h2
              class="mt-3 text-3xl font-extrabold leading-[1.15] tracking-tight text-brand sm:text-4xl md:text-[42px]"
            >
              {{ currentSlide.line1 }}<br />{{ currentSlide.line2 }}
            </h2>
            <p class="mt-4 max-w-md text-sm leading-6 text-gray-600">
              {{ currentSlide.description }}
            </p>
            <RouterLink
              :to="currentSlide.to"
              class="mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark"
            >
              {{ currentSlide.cta }}
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  d="M14 5l7 7m0 0l-7 7m7-7H3"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2.5"
                />
              </svg>
            </RouterLink>
          </div>

          <div class="relative flex h-[180px] items-center justify-center md:h-[260px]">
            <img
              :src="currentSlide.image"
              :alt="currentSlide.line1"
              class="max-h-full max-w-full"
              :class="currentSlide.imageClass"
            />
          </div>
        </div>

        <div class="absolute bottom-5 left-6 z-20 flex items-center gap-2">
          <button
            v-for="(slide, index) in bannerSlides"
            :key="slide.line1"
            type="button"
            class="h-2 rounded-full transition-all"
            :class="index === activeSlide ? 'w-6 bg-brand' : 'w-2 bg-brand/30 hover:bg-brand/50'"
            :aria-label="`第 ${index + 1} 张`"
            @click="goToSlide(index)"
          ></button>
        </div>

        <div class="absolute bottom-4 right-4 z-20 flex items-center gap-2 md:right-6">
          <button
            type="button"
            class="flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-brand shadow-sm transition hover:bg-white"
            aria-label="上一张"
            @click="prevSlide"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                d="M15 19l-7-7 7-7"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
              />
            </svg>
          </button>
          <button
            type="button"
            class="flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-brand shadow-sm transition hover:bg-white"
            aria-label="下一张"
            @click="nextSlide"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                d="M9 5l7 7-7 7"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
              />
            </svg>
          </button>
        </div>
      </section>

      <!-- 筛选栏 -->
      <div
        class="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-8 text-sm"
      >
        <div class="flex flex-wrap items-center gap-2">
          <span class="mr-1 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Filter by:
          </span>

          <label class="relative inline-flex items-center">
            <select
              v-model="priceRange"
              class="appearance-none rounded-full border-0 bg-gray-100 bg-none py-1.5 pl-3.5 pr-8 text-xs font-medium text-gray-800 outline-none transition hover:bg-gray-200 focus:ring-0"
              aria-label="价格筛选"
            >
              <option value="all">Price: All</option>
              <option value="under-100">Under ¥100</option>
              <option value="100-500">¥100 - ¥500</option>
              <option value="over-500">Over ¥500</option>
            </select>
            <svg
              class="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M19 9l-7 7-7-7"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
              />
            </svg>
          </label>

          <label class="relative inline-flex items-center">
            <select
              v-model="ratingFilter"
              class="appearance-none rounded-full border-0 bg-gray-100 bg-none py-1.5 pl-3.5 pr-8 text-xs font-medium text-gray-800 outline-none transition hover:bg-gray-200 focus:ring-0"
              aria-label="评分筛选"
            >
              <option value="all">Rating: All</option>
              <option value="4.5">Rating: 4.5+ ★</option>
            </select>
            <svg
              class="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M19 9l-7 7-7-7"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
              />
            </svg>
          </label>

          <button
            type="button"
            class="rounded-full px-3.5 py-1.5 text-xs font-medium transition"
            :class="
              inStockOnly ? 'bg-brand text-white' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
            "
            @click="inStockOnly = !inStockOnly"
          >
            In Stock Only
          </button>
        </div>

        <div class="ml-auto flex items-center gap-3 text-gray-500">
          <span>
            Showing
            <strong class="font-semibold text-gray-900">{{ filteredProducts.length }}</strong>
            Products
          </span>
          <span class="text-gray-300">|</span>

          <label class="flex items-center gap-1.5">
            <span>Sort by:</span>
            <span class="relative inline-flex items-center">
              <select
                v-model="sortBy"
                class="appearance-none border-0 bg-transparent bg-none py-0 pl-0 pr-5 text-xs font-semibold text-gray-900 outline-none focus:ring-0"
                aria-label="商品排序"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
              <svg
                class="pointer-events-none absolute right-0 h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M19 9l-7 7-7-7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                />
              </svg>
            </span>
          </label>
        </div>
      </div>

      <p v-if="keyword" class="mb-6 text-sm text-gray-500">
        搜索 “<span class="font-semibold text-gray-900">{{ keyword }}</span
        >” 的结果
      </p>

      <div class="mb-6 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-gray-900">{{ sectionTitle }}</h1>
          <p class="mt-1 text-sm text-gray-500">精选全球好物，品质生活从这里开始</p>
        </div>
        <span class="text-sm text-gray-400">共 {{ filteredProducts.length }} 件商品</span>
      </div>

      <!-- 商品网格 -->
      <div
        v-if="filteredProducts.length"
        class="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4"
      >
        <ShopProductCard
          v-for="product in filteredProducts"
          :key="product.id"
          :product="product"
          button-label="Add to Cart"
        />
      </div>

      <!-- 空状态 -->
      <div v-else class="flex flex-col items-center justify-center py-24 text-center">
        <div
          class="flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand"
        >
          <svg class="h-7 w-7 stroke-current" fill="none" viewBox="0 0 24 24">
            <path
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
            />
          </svg>
        </div>
        <h2 class="mt-6 text-lg font-semibold text-gray-900">该分类暂无商品</h2>
        <p class="mt-2 text-sm text-gray-500">试试切换分类，或查看全部商品。</p>
        <button
          type="button"
          class="mt-6 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
          @click="resetFilters"
        >
          查看全部商品
        </button>
      </div>

      <!-- 分页 -->
      <nav
        class="mt-16 flex items-center justify-between border-t border-gray-100 pt-8"
        aria-label="Pagination"
      >
        <div class="text-xs text-gray-500">
          Page <span class="font-semibold text-gray-900">1</span> of
          <span class="font-semibold text-gray-900">{{ totalPages }}</span>
          ({{ filteredProducts.length }} total items)
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="cursor-not-allowed rounded-full border border-gray-200 px-4 py-2 text-xs font-medium text-gray-300"
            disabled
          >
            Previous
          </button>
          <span class="rounded-full bg-brand px-3.5 py-1.5 text-xs font-semibold text-white"
            >1</span
          >
          <button
            type="button"
            class="cursor-not-allowed rounded-full border border-gray-200 px-4 py-2 text-xs font-medium text-gray-300"
            disabled
          >
            Next
          </button>
        </div>
      </nav>
    </main>

    <ShopFooter variant="compact" />
  </div>
</template>
