<script setup>
import { ElMessage } from 'element-plus'

import { useCartStore } from '@/stores/cart'
import { formatMoney } from '@/utils/drop'

defineProps({
  products: { type: Array, default: () => [] },
  accent: { type: String, default: '#E23D28' }
})

const cart = useCartStore()

function addToCart(product) {
  cart.addItem(
    {
      id: product.id,
      name: product.name,
      price: product.price / 100,
      image: product.image,
      stock: product.stock
    },
    1
  )
  ElMessage.success(`已将「${product.name}」加入购物车`)
}

function hasDiscount(product) {
  return Number(product.originalPrice) > Number(product.price)
}
</script>

<template>
  <section v-if="products.length" class="border-t border-gray-200 bg-white">
    <div class="mx-auto max-w-[1240px] px-4 py-14 md:px-8 md:py-20">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div class="flex items-center gap-3 text-[9px] font-bold uppercase tracking-[0.3em] text-gray-400 md:text-[10px]">
            <span class="inline-block h-px w-8" :style="{ backgroundColor: accent }"></span>
            THE EDIT / 本场精选
          </div>
          <h2 class="mt-4 text-3xl font-black tracking-tight text-gray-900 md:text-4xl">
            {{ products.length }} 件同场好物
          </h2>
        </div>

        <p class="text-[12px] text-gray-400">同场加购，优惠在结算时自动计算</p>
      </div>

      <div class="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 md:gap-x-6 lg:grid-cols-4">
        <article v-for="product in products" :key="product.id" class="group flex flex-col">
          <RouterLink
            :to="`/products/${product.id}`"
            class="block overflow-hidden rounded-xl border border-gray-200 bg-gray-100"
            :aria-label="`查看 ${product.name}`"
          >
            <div class="aspect-square overflow-hidden">
              <img
                :src="product.image"
                :alt="product.name"
                class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
            </div>
          </RouterLink>

          <div class="mt-3 flex flex-1 flex-col">
            <div class="flex items-start justify-between gap-3">
              <h3 class="min-w-0 text-sm font-bold leading-snug text-gray-900">
                <RouterLink :to="`/products/${product.id}`" class="hover:text-brand">
                  {{ product.name }}
                </RouterLink>
              </h3>
              <div class="shrink-0 text-right">
                <p class="text-sm font-black text-gray-900">{{ formatMoney(product.price) }}</p>
                <p
                  v-if="hasDiscount(product)"
                  class="text-[10px] text-gray-400 line-through"
                >
                  {{ formatMoney(product.originalPrice) }}
                </p>
              </div>
            </div>

            <p class="mt-1 text-[10px] text-gray-400">
              {{ product.stock ? `剩 ${product.stock} 件` : '本场精选' }}
            </p>

            <button
              type="button"
              class="mt-3 inline-flex h-9 items-center justify-center rounded-full border border-gray-300 px-4 text-[11px] font-semibold text-gray-700 transition hover:border-gray-900 hover:bg-gray-900 hover:text-white"
              @click="addToCart(product)"
            >
              同场加购
            </button>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
