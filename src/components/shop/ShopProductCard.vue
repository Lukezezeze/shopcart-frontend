<script setup>
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'

import { getProductReviews, getReviewStats } from '@/data/reviews'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'

const props = defineProps({
  product: { type: Object, required: true },
  aspect: { type: String, default: 'square' },
  buttonLabel: { type: String, default: '加入购物车' },
  currency: { type: String, default: '¥' }
})

const cart = useCartStore()
const wishlist = useWishlistStore()
const added = ref(false)

const aspectClass = computed(() => (props.aspect === '4/3' ? 'aspect-[4/3]' : 'aspect-square'))
const liked = computed(() => wishlist.has(props.product.id))
const reviewTotal = computed(() => getReviewStats(getProductReviews(props.product)).total)

function toggleFavorite() {
  wishlist.toggle(props.product)
}

function addToCart() {
  cart.addItem(props.product, 1)
  added.value = true
  ElMessage.success(`已将「${props.product.name}」加入购物车`)
  window.setTimeout(() => {
    added.value = false
  }, 1200)
}
</script>

<template>
  <article class="group flex flex-col">
    <div
      class="relative flex w-full items-center justify-center overflow-hidden rounded-2xl bg-[#f2f3f5] p-5"
      :class="aspectClass"
    >
      <RouterLink
        :to="`/products/${product.id}`"
        class="flex h-full w-full items-center justify-center"
        :aria-label="`查看 ${product.name} 详情`"
      >
        <img
          :src="product.image"
          :alt="product.name"
          class="h-full w-full object-contain mix-blend-multiply transition-transform duration-300 ease-out group-hover:scale-105"
          loading="lazy"
        />
      </RouterLink>
      <button
        type="button"
        class="heart-btn absolute right-3.5 top-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm transition hover:bg-gray-50"
        :class="{ 'is-active': liked }"
        :aria-label="liked ? '取消收藏' : '收藏商品'"
        @click="toggleFavorite"
      >
        <svg
          class="h-4 w-4 text-gray-600"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          viewBox="0 0 24 24"
        >
          <path
            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>

    <div class="mt-4 flex flex-1 flex-col">
      <div class="flex items-baseline justify-between gap-2">
        <h3 class="truncate text-base font-semibold leading-snug text-gray-900 md:text-lg">
          <RouterLink :to="`/products/${product.id}`" class="transition-colors hover:text-brand">
            {{ product.name }}
          </RouterLink>
        </h3>
        <span class="shrink-0 text-base font-bold text-gray-900 md:text-lg">
          {{ currency }}{{ product.price }}<span class="text-xs font-semibold">.00</span>
        </span>
      </div>
      <p class="mt-2 truncate text-[15px] leading-6 text-black">{{ product.description }}</p>
      <div class="mt-2 flex items-center gap-1.5 text-[15px] text-black">
        <div class="flex text-[#00875a]">★★★★★</div>
        <span>{{ reviewTotal }} 条评价</span>
      </div>
      <div class="mt-4 pt-1">
        <button
          type="button"
          class="add-to-cart-btn w-fit rounded-full border border-gray-900 px-7 py-3 text-base font-semibold text-gray-900"
          :class="{ added }"
          @click="addToCart"
        >
          {{ added ? '已加入购物车' : buttonLabel }}
        </button>
      </div>
    </div>
  </article>
</template>
