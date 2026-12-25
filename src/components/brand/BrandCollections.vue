<script setup>
import { computed } from 'vue'

import ShopProductCard from '@/components/shop/ShopProductCard.vue'
import { products } from '@/data/shop'

const props = defineProps({
  brand: { type: Object, required: true }
})

const groups = computed(() =>
  props.brand.collections.map((collection) => ({
    ...collection,
    products: collection.productIds
      .map((id) => products.find((product) => product.id === id))
      .filter(Boolean)
  }))
)

const productCount = computed(
  () => new Set(groups.value.flatMap((group) => group.products.map((product) => product.id))).size
)

const pad = (value) => String(value).padStart(2, '0')
</script>

<template>
  <section class="bg-white px-5 py-20 md:px-10 md:py-28">
    <div class="mx-auto max-w-[1240px]">
      <div class="flex flex-wrap items-end justify-between gap-6 border-b border-gray-200 pb-8">
        <div>
          <div
            class="flex items-center gap-3 text-[9px] font-bold uppercase tracking-[0.3em] text-gray-500 md:text-[10px]"
          >
            <span class="inline-block h-px w-8" :style="{ backgroundColor: brand.accent }"></span>
            04 / 品牌精选 The Edit
          </div>
          <h2 class="mt-4 max-w-[22ch] text-3xl font-black leading-[1.12] tracking-tight md:text-5xl">
            为{{ brand.cn }}挑选的 {{ productCount }} 件好物
          </h2>
        </div>

        <RouterLink
          to="/products"
          class="group inline-flex items-center gap-2 text-[12px] font-bold text-gray-600 transition hover:text-gray-900"
        >
          浏览全部商品
          <span class="h-px w-6 bg-current transition-all group-hover:w-10"></span>
        </RouterLink>
      </div>

      <div
        v-for="(group, i) in groups"
        :id="`collection-${group.key}`"
        :key="group.key"
        class="scroll-mt-[56px] border-b border-gray-200 py-12 last:border-b-0 md:py-16"
      >
        <div class="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div class="lg:col-span-4">
            <div class="flex items-baseline gap-3">
              <span class="text-[11px] font-black tabular-nums" :style="{ color: brand.accent }">
                {{ pad(i + 1) }}
              </span>
              <p class="text-[9px] font-bold uppercase tracking-[0.28em] text-gray-400">
                {{ group.en }}
              </p>
            </div>

            <h3 class="mt-4 text-2xl font-black tracking-tight md:text-3xl">
              {{ group.name }}
            </h3>
            <p class="mt-3 max-w-xs text-[13px] leading-7 text-gray-500">
              {{ group.desc }}
            </p>
            <p
              class="mt-5 inline-flex items-center gap-2 rounded-full border border-gray-200 px-3 py-1 text-[10px] font-semibold text-gray-500"
            >
              {{ group.products.length }} 件单品
            </p>
          </div>

          <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-8 lg:gap-8">
            <div
              v-for="(product, productIndex) in group.products"
              :key="product.id"
              data-reveal
              :style="{ '--reveal-delay': `${productIndex * 90}ms` }"
            >
              <ShopProductCard :product="product" aspect="4/3" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
