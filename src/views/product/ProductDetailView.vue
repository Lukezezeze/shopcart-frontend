<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

import AllReviewsDialog from '@/components/reviews/AllReviewsDialog.vue'
import ReviewCard from '@/components/reviews/ReviewCard.vue'
import ReviewDetailDialog from '@/components/reviews/ReviewDetailDialog.vue'
import ReviewStars from '@/components/reviews/ReviewStars.vue'
import ShopFooter from '@/components/shop/ShopFooter.vue'
import ShopHeader from '@/components/shop/ShopHeader.vue'
import ShopProductCard from '@/components/shop/ShopProductCard.vue'
import InfiniteMovingCards from '@/components/ui/InfiniteMovingCards.vue'
import { getProductReviews, getReviewStats } from '@/data/reviews'
import { categories, products } from '@/data/shop'
import { useCartStore } from '@/stores/cart'

const route = useRoute()
const router = useRouter()
const cart = useCartStore()

const product = computed(() => products.find((item) => String(item.id) === String(route.params.id)))

const reviews = computed(() => getProductReviews(product.value))
const reviewStats = computed(() => getReviewStats(reviews.value))

const activeReview = ref(null)
const showAllReviews = ref(false)

const category = computed(() =>
  categories.find((item) => item.slug === product.value?.categories?.[0])
)

const colors = computed(() => {
  if (product.value?.colors?.length) return product.value.colors
  return [{ name: 'Default', value: '#d1d5db', filter: 'none' }]
})

const galleryColors = computed(() => colors.value.slice(0, 4))
const selectedColor = ref(null)
const activeThumb = ref(0)
const quantity = ref(1)

const detailImage = computed(() => product.value?.detailImage || product.value?.image || '')
const monthlyPrice = computed(() => ((product.value?.price ?? 0) / 6).toFixed(2))
const specTitle = computed(() => {
  const current = product.value
  if (!current) return ''
  return `${current.brand ? `${current.brand} ` : ''}${current.modelName || current.name} 完整规格`
})

const specLabelMap = {
  Brand: '品牌',
  Model: '型号',
  Price: '价格',
  'Release date': '发售日期',
  'Model Number': '型号编号',
  'Headphone Type': '耳机类型',
  Category: '分类',
  Connectivity: '连接方式',
  Material: '材质',
  Warranty: '保修',
  'Water Resistant': '防水',
  'Weight (g)': '重量（g）',
  'Battery Life (Hrs)': '续航（小时）',
  'In the Box': '包装清单',
  Microphone: '麦克风',
  'Driver Type': '驱动类型',
  'Driver Size (mm)': '驱动单元尺寸（mm）',
  'Number of Drivers': '驱动单元数量'
}

const specValueMap = {
  Yes: '是',
  No: '否',
  Dynamic: '动圈',
  Wireless: '无线',
  'Over-Ear': '头戴式',
  'Premium composite': '优质复合材料',
  '12 Months': '12 个月',
  'Shopcart Select': 'Shopcart 精选'
}

const translateSpecLabel = (label) => specLabelMap[label] || label
const translateSpecValue = (value) => specValueMap[value] || value

const colorNameMap = {
  Default: '默认',
  Coral: '珊瑚色',
  Black: '黑色',
  Green: '绿色',
  Silver: '银色',
  Blue: '蓝色',
  Lavender: '薰衣草紫',
  'Space Gray': '深空灰',
  White: '白色',
  Yellow: '黄色',
  Purple: '紫色',
  Terracotta: '陶土色',
  Sand: '沙色',
  Olive: '橄榄绿',
  Floral: '花卉',
  Blush: '腮红粉',
  Slate: '石板灰',
  Violet: '紫罗兰',
  Red: '红色'
}

const translateColorName = (name) => colorNameMap[name] || name

watch(
  product,
  (value) => {
    if (!value) return
    selectedColor.value = value.colors?.[0] || {
      name: 'Default',
      value: '#d1d5db',
      filter: 'none'
    }
    activeThumb.value = 0
    quantity.value = 1
    activeReview.value = null
    showAllReviews.value = false
    document.title = `${value.name} - ${import.meta.env.VITE_APP_TITLE || 'Shopcart'}`
  },
  { immediate: true }
)

const specGroups = computed(() => {
  const current = product.value
  if (!current) return []

  const general = [
    { label: '品牌', value: current.brand || 'Shopcart 精选' },
    { label: '型号', value: current.modelName || current.name },
    { label: '价格', value: `¥${current.price.toFixed(2)}` },
    { label: '发售日期', value: current.releaseDate || '2024' },
    { label: '型号编号', value: current.modelNumber || current.id.toUpperCase() }
  ]

  if (current.headphoneType) {
    general.push({ label: '耳机类型', value: translateSpecValue(current.headphoneType) })
  } else {
    general.push({ label: '分类', value: category.value?.zh || '—' })
  }

  general.push({
    label: '连接方式',
    value: translateSpecValue(
      current.connectivity || (current.categories.includes('gadgets') ? 'Wireless' : '—')
    )
  })

  const details = current.techSpecs
    ? current.techSpecs.map((spec) => ({
        label: translateSpecLabel(spec.label),
        value: translateSpecValue(spec.value)
      }))
    : [
        { label: '材质', value: '优质复合材料' },
        { label: '保修', value: '12 个月' },
        { label: '防水', value: '否' },
        { label: '重量（g）', value: '—' },
        { label: '续航（小时）', value: '—' },
        { label: '包装清单', value: `1 × ${current.name}` }
      ]

  return [
    { title: '基本信息', rows: general },
    { title: '商品详情', rows: details }
  ]
})

const similarProducts = computed(() => {
  const current = product.value
  if (!current) return []

  return [...products]
    .filter((item) => item.id !== current.id)
    .sort((a, b) => {
      const aMatch = a.categories.some((slug) => current.categories.includes(slug)) ? 0 : 1
      const bMatch = b.categories.some((slug) => current.categories.includes(slug)) ? 0 : 1
      return aMatch - bMatch
    })
    .slice(0, 4)
})

function selectColor(color) {
  selectedColor.value = color
  activeThumb.value = galleryColors.value.findIndex((item) => item.name === color.name)
}

function selectThumb(color, index) {
  selectedColor.value = color
  activeThumb.value = index
}

function decreaseQuantity() {
  quantity.value = Math.max(1, quantity.value - 1)
}

function increaseQuantity() {
  quantity.value = Math.min(product.value?.stock || 99, quantity.value + 1)
}

function addToCart(buyNow = false) {
  if (!product.value) return

  cart.addItem(
    {
      ...product.value,
      image: detailImage.value,
      color: selectedColor.value?.name || '',
      filter: selectedColor.value?.filter || 'none'
    },
    quantity.value
  )
  if (buyNow) {
    router.push({ name: 'checkout' })
  } else {
    ElMessage.success(`已加入购物车：${product.value.name} × ${quantity.value}`)
  }
}

function showDeliveryInfo() {
  ElMessage.info('配送范围查询接口待接入')
}

function openReview(review) {
  activeReview.value = review
}

function closeReview() {
  activeReview.value = null
}

function openAllReviews() {
  showAllReviews.value = true
}

function closeAllReviews() {
  showAllReviews.value = false
}

function scrollToReviews() {
  const section = document.getElementById('reviews')
  if (!section) return
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  section.scrollIntoView({
    behavior: reduceMotion ? 'auto' : 'smooth',
    block: 'start'
  })
}

watch([activeReview, showAllReviews], ([review, allOpen]) => {
  document.body.style.overflow = review || allOpen ? 'hidden' : ''
})

onBeforeUnmount(() => {
  document.body.style.overflow = ''
})
</script>

<template>
  <div class="min-h-screen bg-white font-sans text-black antialiased">
    <ShopHeader show-top-bar show-nav />

    <main v-if="product" class="mx-auto max-w-[1360px] px-4 pb-20 pt-8 md:px-10">
      <!-- 面包屑 -->
      <nav
        class="mb-8 flex flex-wrap items-center gap-2 text-[15px] font-medium text-black"
        aria-label="面包屑"
      >
        <RouterLink to="/" class="transition hover:text-brand">首页</RouterLink>
        <span class="text-black/30">/</span>
        <RouterLink
          v-if="category"
          :to="{ name: 'product-list', query: { category: category.slug } }"
          class="transition hover:text-brand"
        >
          {{ category.zh }}
        </RouterLink>
        <span class="text-black/30">/</span>
        <span>{{ product.name }}</span>
      </nav>

      <div class="grid gap-12 lg:grid-cols-2 lg:gap-20">
        <!-- 商品图库 -->
        <div>
          <div
            class="flex aspect-square w-full items-center justify-center rounded-2xl bg-[#f7f8f9] p-4"
          >
            <img
              :src="detailImage"
              :alt="product.name"
              class="h-full w-full object-contain transition-[filter] duration-500"
              :style="{ filter: selectedColor?.filter || 'none' }"
            />
          </div>

          <div class="mt-4 grid grid-cols-4 gap-4">
            <button
              v-for="(color, index) in galleryColors"
              :key="color.name"
              type="button"
              class="flex aspect-square items-center justify-center rounded-xl border-2 bg-[#f7f8f9] p-2 transition"
              :class="
                activeThumb === index ? 'border-brand' : 'border-transparent hover:border-gray-200'
              "
              :aria-label="`切换到 ${translateColorName(color.name)}`"
              @click="selectThumb(color, index)"
            >
              <img
                :src="detailImage"
                :alt="`${product.name} ${translateColorName(color.name)}`"
                class="h-full w-full object-contain"
                :style="{ filter: color.filter }"
              />
            </button>
          </div>
        </div>

        <!-- 商品信息 -->
        <div>
          <h1 class="text-3xl font-bold tracking-tight text-black md:text-4xl">
            {{ product.name }}
          </h1>

          <p class="mt-4 max-w-lg text-base leading-8 text-black">
            {{ product.description }}
          </p>

          <div class="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-base font-medium text-black">
            <ReviewStars :rating="reviewStats.average" size="sm" tone="brand" />
            <span class="font-semibold">{{ reviewStats.average.toFixed(1) }}</span>
            <span class="text-black/25">·</span>
            <button
              type="button"
              class="underline decoration-black/20 underline-offset-4 transition hover:text-brand hover:decoration-brand"
              @click="scrollToReviews"
            >
              {{ reviewStats.total }} 条评价
            </button>
          </div>

          <hr class="my-7 border-gray-100" />

          <div class="flex flex-wrap items-baseline gap-2">
            <span class="text-4xl font-bold text-black">¥{{ product.price }}.00</span>
            <span class="text-lg text-black">或 ¥{{ monthlyPrice }}/月</span>
          </div>
          <p class="mt-2 text-base text-black">支持 6 个月分期付款</p>

          <hr class="my-7 border-gray-100" />

          <div>
            <div class="flex items-center justify-between gap-4">
              <h2 class="text-lg font-semibold text-black">选择颜色</h2>
              <span class="text-base font-medium text-black">{{
                translateColorName(selectedColor?.name)
              }}</span>
            </div>

            <div class="mt-4 flex flex-wrap items-center gap-3">
              <button
                v-for="color in colors"
                :key="color.name"
                type="button"
                class="h-9 w-9 rounded-full border transition"
                :class="
                  selectedColor?.name === color.name
                    ? 'border-white ring-2 ring-brand ring-offset-2'
                    : 'border-gray-200 hover:scale-105'
                "
                :style="{ backgroundColor: color.value }"
                :aria-label="`选择颜色 ${translateColorName(color.name)}`"
                @click="selectColor(color)"
              ></button>
            </div>
          </div>

          <hr class="my-7 border-gray-100" />

          <div class="flex flex-wrap items-center gap-5">
            <div class="inline-flex items-center rounded-full border border-gray-200">
              <button
                type="button"
                class="flex h-11 w-11 items-center justify-center text-lg text-black transition hover:text-brand"
                aria-label="减少数量"
                @click="decreaseQuantity"
              >
                −
              </button>
              <span class="w-10 text-center text-base font-semibold text-black">
                {{ quantity }}
              </span>
              <button
                type="button"
                class="flex h-11 w-11 items-center justify-center text-lg text-black transition hover:text-brand"
                aria-label="增加数量"
                @click="increaseQuantity"
              >
                +
              </button>
            </div>

            <div>
              <p class="text-base font-semibold text-black">仅剩 {{ product.stock }} 件！</p>
              <p class="text-[15px] text-black">库存有限，别错过</p>
            </div>
          </div>

          <div class="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              class="flex-1 rounded-full bg-brand px-6 py-4 text-base font-semibold text-white transition hover:bg-brand-dark"
              @click="addToCart(true)"
            >
              立即购买
            </button>
            <button
              type="button"
              class="flex-1 rounded-full border border-brand px-6 py-4 text-base font-semibold text-brand transition hover:bg-brand hover:text-white"
              @click="addToCart(false)"
            >
              加入购物车
            </button>
          </div>

          <div class="mt-8 divide-y divide-gray-100 rounded-xl border border-gray-200">
            <div class="flex items-start gap-3 p-4">
              <svg
                class="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M3 7h11v10H3zM14 10h4l3 3v4h-7zM5.5 19.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3zm12 0a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.8"
                />
              </svg>
              <div>
                <h3 class="text-base font-semibold text-black">免费配送</h3>
                <button
                  type="button"
                  class="mt-1 text-left text-[15px] text-black underline underline-offset-2 hover:text-brand"
                  @click="showDeliveryInfo"
                >
                  输入邮编查询配送范围
                </button>
              </div>
            </div>

            <div class="flex items-start gap-3 p-4">
              <svg
                class="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M4 8h16v11H4zM7 8V5h10v3M9 12h6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.8"
                />
              </svg>
              <div>
                <h3 class="text-base font-semibold text-black">退换货保障</h3>
                <p class="mt-1 text-[15px] text-black">
                  30 天免费退换。
                  <button
                    type="button"
                    class="underline underline-offset-2 hover:text-brand"
                    @click="showDeliveryInfo"
                  >
                    查看详情
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 规格参数 -->
      <section class="mt-20 border-t border-gray-100 pt-14">
        <h2 class="text-3xl font-bold tracking-tight text-black md:text-4xl">
          {{ specTitle }}
        </h2>

        <div class="mt-6 grid gap-6 md:grid-cols-2">
          <div v-for="group in specGroups" :key="group.title" class="rounded-2xl bg-[#f7f8f9] p-6">
            <h3 class="text-2xl font-semibold text-black">{{ group.title }}</h3>
            <dl class="mt-4 space-y-2">
              <div
                v-for="row in group.rows"
                :key="row.label"
                class="flex items-start justify-between gap-6 rounded-lg bg-white px-4 py-3"
              >
                <dt class="text-[15px] font-semibold text-black">{{ row.label }}</dt>
                <dd class="text-right text-[15px] text-black">{{ row.value }}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <!-- 用户评价 -->
      <section id="reviews" class="mt-20 scroll-mt-24 border-t border-gray-100 pt-14">
        <div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="text-[10px] font-bold uppercase tracking-[0.32em] text-brand">
              Customer Reviews
            </p>
            <h2 class="mt-2 text-3xl font-bold tracking-tight text-black md:text-4xl">
              用户评价
            </h2>
            <div
              class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[15px] text-gray-600"
            >
              <div class="flex items-center gap-2">
                <span class="text-2xl font-bold leading-none text-black">
                  {{ reviewStats.average.toFixed(1) }}
                </span>
                <ReviewStars :rating="reviewStats.average" size="sm" tone="amber" />
              </div>
              <span class="hidden h-4 w-px bg-gray-200 sm:block"></span>
              <span>共 {{ reviewStats.total }} 条评价</span>
              <span class="hidden h-4 w-px bg-gray-200 sm:block"></span>
              <span>{{ reviewStats.recommend }}% 的买家推荐</span>
            </div>
          </div>

          <button
            type="button"
            class="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-gray-900 px-5 py-2.5 text-sm font-semibold text-gray-900 transition hover:bg-gray-900 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            @click="openAllReviews"
          >
            查看全部评价
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                d="M5 12h13M13 6l6 6-6 6"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.8"
              />
            </svg>
          </button>
        </div>

        <InfiniteMovingCards
          :items="reviews"
          :gap="20"
          speed="normal"
          direction="left"
          class="mt-8"
          aria-label="用户评价滚动列表，鼠标悬停或聚焦时暂停"
        >
          <template #item="{ item }">
            <ReviewCard :review="item" @select="openReview" />
          </template>
        </InfiniteMovingCards>

        <p class="mt-4 flex items-center gap-2 text-xs text-gray-400">
          <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              d="M9 6v12M15 6v12"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="1.8"
            />
          </svg>
          悬停暂停滚动 · 点击任意评价查看完整内容
        </p>
      </section>

      <!-- 相似商品 -->
      <section class="mt-20 border-t border-gray-100 pt-14">
        <h2 class="text-3xl font-bold tracking-tight text-black md:text-4xl">
          相似商品推荐
        </h2>

        <div class="mt-8 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          <ShopProductCard
            v-for="item in similarProducts"
            :key="item.id"
            :product="item"
            button-label="加入购物车"
          />
        </div>
      </section>
    </main>

    <main
      v-else
      class="mx-auto flex min-h-[55vh] max-w-[1360px] flex-col items-center justify-center px-4 py-20 text-center md:px-10"
    >
      <div class="flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand">
        <svg class="h-7 w-7 stroke-current" fill="none" viewBox="0 0 24 24">
          <path
            d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
          />
        </svg>
      </div>
      <h1 class="mt-6 text-2xl font-bold text-black">商品不存在</h1>
      <p class="mt-2 text-base text-black">请检查商品链接，或返回商品列表继续浏览。</p>
      <RouterLink
        to="/products"
        class="mt-6 rounded-full bg-brand px-6 py-2.5 text-base font-semibold text-white transition hover:bg-brand-dark"
      >
        返回商品列表
      </RouterLink>
    </main>

    <AllReviewsDialog
      v-if="showAllReviews"
      :reviews="reviews"
      :stats="reviewStats"
      :product-name="product?.name || ''"
      :detail-open="Boolean(activeReview)"
      @close="closeAllReviews"
      @select="openReview"
    />

    <ReviewDetailDialog
      v-if="activeReview"
      :review="activeReview"
      :reviews="reviews"
      :product-name="product?.name || ''"
      @close="closeReview"
      @select="openReview"
    />

    <ShopFooter variant="full" />
  </div>
</template>
