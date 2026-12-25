<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { featuredCategories, products } from '@/data/shop'
import { useCartStore } from '@/stores/cart'
import { useUserStore } from '@/stores/user'

const props = defineProps({
  showTopBar: { type: Boolean, default: false },
  showNav: { type: Boolean, default: true },
  stickyHeader: { type: Boolean, default: false }
})

const router = useRouter()
const route = useRoute()
const cart = useCartStore()
const userStore = useUserStore()

const keyword = ref(typeof route.query.keyword === 'string' ? route.query.keyword : '')
const searchOpen = ref(false)
const searchBoxRef = ref(null)
const panelRef = ref(null)

const popularCategoryItems = featuredCategories.map((category) => ({
  ...category,
  count: products.filter((product) => product.categories.includes(category.slug)).length
}))

watch(
  () => route.query.keyword,
  (value) => {
    keyword.value = typeof value === 'string' ? value : ''
  }
)

watch(
  () => route.fullPath,
  () => {
    searchOpen.value = false
  }
)

const accountLink = computed(() => (userStore.isLoggedIn ? '/user' : '/login'))

function openSearchPanel() {
  searchOpen.value = true
}

function closeSearchPanel() {
  searchOpen.value = false
}

function submitSearch() {
  const value = keyword.value.trim()
  searchOpen.value = false
  router.push({
    name: 'product-list',
    query: value ? { keyword: value } : {}
  })
}

function goCart() {
  router.push({ name: 'cart' })
}

function onDocumentPointerDown(event) {
  if (!searchOpen.value) return
  if (searchBoxRef.value?.contains(event.target) || panelRef.value?.contains(event.target)) return
  searchOpen.value = false
}

function onDocumentKeydown(event) {
  if (event.key === 'Escape') searchOpen.value = false
}

onMounted(() => {
  document.addEventListener('pointerdown', onDocumentPointerDown)
  document.addEventListener('keydown', onDocumentKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocumentPointerDown)
  document.removeEventListener('keydown', onDocumentKeydown)
})
</script>

<template>
  <div class="contents font-sans">
    <!-- 顶部服务条（首页） -->
    <div
      v-if="props.showTopBar"
      class="border-b border-[#004b30] bg-brand px-4 py-2.5 text-xs font-medium text-white md:px-10"
    >
      <div
        class="mx-auto flex max-w-[1360px] flex-col items-center justify-between gap-2 md:flex-row"
      >
        <div class="flex items-center gap-2">
          <svg class="h-3.5 w-3.5 opacity-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
            />
          </svg>
          <span>服务热线: +00 123 456 7890</span>
        </div>

        <div class="hidden items-center gap-2 sm:flex">
          <span>全场指定热门商品限时立享 5 折特惠</span>
          <span class="opacity-50">|</span>
          <RouterLink
            to="/#deals"
            class="font-semibold underline transition-colors hover:text-green-200"
          >
            立即选购
          </RouterLink>
        </div>

        <div class="hidden items-center gap-5 md:flex">
          <div class="flex cursor-pointer items-center gap-1 hover:text-green-200">
            <span>简体中文</span>
            <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                d="M19 9l-7 7-7-7"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
              />
            </svg>
          </div>
          <div class="hidden items-center gap-1 hover:text-green-200 sm:flex">
            <svg
              class="h-3.5 w-3.5 text-green-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
              />
              <path
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
              />
            </svg>
            <span>配送至: 北京市朝阳区</span>
            <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                d="M19 9l-7 7-7-7"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- 主导航 -->
    <header
      class="z-50 border-b border-gray-100 bg-white shadow-sm"
      :class="props.stickyHeader ? 'sticky top-0' : 'relative'"
    >
      <div
        class="relative mx-auto flex max-w-[1360px] items-center justify-between gap-6 px-4 py-3.5 md:px-10"
      >
        <RouterLink to="/" class="group flex shrink-0 items-center gap-2">
          <div
            class="flex h-10 w-10 items-center justify-center transition-transform group-hover:scale-105"
            :class="
              props.showTopBar
                ? 'rounded-xl bg-brand/10 text-brand'
                : 'rounded-full bg-brand text-white'
            "
          >
            <svg class="h-6 w-6 stroke-current" fill="none" viewBox="0 0 24 24">
              <path
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
              />
            </svg>
          </div>
          <span class="text-2xl font-black tracking-tight text-brand">Shopcart</span>
        </RouterLink>

        <nav
          v-if="props.showNav"
          class="hidden items-center gap-7 text-[15px] font-medium text-gray-700 lg:flex"
        >
          <RouterLink to="/products" class="flex items-center gap-1.5 py-2 hover:text-brand">
            全部分类
            <svg
              class="h-4 w-4 text-gray-400"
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
          </RouterLink>
          <RouterLink to="/#deals" class="transition-colors hover:text-brand">超值特惠</RouterLink>
          <RouterLink
            to="/drops"
            class="transition-colors hover:text-brand"
            :class="{ 'text-brand': route.path.startsWith('/drops') }"
            >限时抢</RouterLink
          >
          <RouterLink to="/brands" class="transition-colors hover:text-brand"
            >精选品牌</RouterLink
          >
          <RouterLink
            to="/trending"
            class="flex items-center gap-1.5 transition-colors hover:text-brand"
            :class="{ 'text-brand': route.path.startsWith('/trending') }"
          >
            热销榜
            <span class="ml-0.5 h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true"></span>
          </RouterLink>
          <RouterLink
            to="/new-arrivals"
            class="transition-colors hover:text-brand"
            :class="{ 'text-brand': route.path.startsWith('/new-arrivals') }"
            >新品上市</RouterLink
          >
          <RouterLink to="/products" class="transition-colors hover:text-brand"
            >极速达专区</RouterLink
          >
        </nav>

        <form
          ref="searchBoxRef"
          class="relative hidden w-full max-w-lg flex-1 md:block lg:hidden xl:block"
          @submit.prevent="submitSearch"
        >
          <input
            v-model="keyword"
            class="w-full rounded-full border-0 bg-[#f4f5f7] py-2.5 pl-4 pr-11 text-sm text-gray-900 outline-none transition-all placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-brand"
            placeholder="搜索您喜欢的商品、品牌或类别..."
            type="search"
            aria-label="搜索商品"
            aria-haspopup="dialog"
            aria-controls="popular-categories-panel"
            :aria-expanded="searchOpen"
            autocomplete="off"
            @focus="openSearchPanel"
            @click="openSearchPanel"
            @keydown.esc="closeSearchPanel"
          />
          <button
            type="submit"
            class="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-brand"
            aria-label="搜索"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.5"
              />
            </svg>
          </button>
          <Transition name="search-panel">
            <div
              v-if="searchOpen"
              id="popular-categories-panel"
              ref="panelRef"
              class="absolute left-1/2 top-full z-[60] mt-3.5 w-[566px] max-w-[calc(100vw_-_32px)] -translate-x-1/2 overflow-hidden rounded-b-2xl border border-t-0 border-gray-100 bg-white shadow-[0_24px_60px_-24px_rgba(0,0,0,0.35)]"
              role="dialog"
              aria-label="热门类目"
            >
              <div class="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                <h3 class="text-lg font-bold text-gray-900">热门类目</h3>
                <RouterLink
                  to="/products"
                  class="text-xs font-semibold text-brand transition hover:underline"
                  @click="closeSearchPanel"
                >
                  查看全部类目 →
                </RouterLink>
              </div>

              <div class="grid grid-cols-2 gap-3 p-4">
                <RouterLink
                  v-for="category in popularCategoryItems"
                  :key="category.label"
                  :to="{ name: 'product-list', query: { category: category.slug } }"
                  class="group flex items-center gap-3 rounded-xl bg-[#f7f8f9] p-3 transition-colors hover:bg-gray-100"
                  @click="closeSearchPanel"
                >
                  <div class="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gray-200">
                    <img
                      :src="category.image"
                      :alt="category.label"
                      class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <div class="min-w-0">
                    <p class="truncate text-sm font-semibold text-gray-900">{{ category.label }}</p>
                    <p class="mt-0.5 text-xs text-gray-500">{{ category.count }} 件商品在售</p>
                  </div>
                </RouterLink>
              </div>
            </div>
          </Transition>
        </form>

        <div class="flex items-center gap-5 text-sm font-medium text-gray-700">
          <RouterLink
            :to="accountLink"
            class="flex items-center gap-2 transition-colors hover:text-brand"
          >
            <svg
              class="h-5 w-5 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
              />
            </svg>
            <span class="hidden sm:inline lg:hidden xl:inline">{{
              userStore.isLoggedIn ? '我的账户' : '登录 / 注册'
            }}</span>
          </RouterLink>

          <button
            type="button"
            class="relative flex items-center gap-2 transition-colors hover:text-brand"
            aria-label="购物车"
            @click="goCart"
          >
            <div class="relative">
              <svg
                class="h-5 w-5 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                />
              </svg>
              <span
                v-if="cart.totalCount > 0"
                :key="cart.totalCount"
                class="badge-bounce absolute -right-2 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-white"
              >
                {{ cart.totalCount > 99 ? '99+' : cart.totalCount }}
              </span>
            </div>
            <span class="hidden sm:inline lg:hidden xl:inline">购物车</span>
          </button>
        </div>
      </div>
    </header>
  </div>
</template>

<style scoped>
.search-panel-enter-active,
.search-panel-leave-active {
  transition:
    opacity 0.16s ease,
    transform 0.16s ease;
}

.search-panel-enter-from,
.search-panel-leave-to {
  opacity: 0;
  transform: translate(-50%, -6px);
}
</style>
