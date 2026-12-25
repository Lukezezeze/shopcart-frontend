<script setup>
import { computed, ref, watchEffect } from 'vue'
import { useRoute } from 'vue-router'

import BrandChapters from '@/components/brand/BrandChapters.vue'
import BrandCollections from '@/components/brand/BrandCollections.vue'
import BrandGallery from '@/components/brand/BrandGallery.vue'
import BrandHero from '@/components/brand/BrandHero.vue'
import BrandManifesto from '@/components/brand/BrandManifesto.vue'
import BrandNav from '@/components/brand/BrandNav.vue'
import BrandNext from '@/components/brand/BrandNext.vue'
import BrandQuote from '@/components/brand/BrandQuote.vue'
import ShopFooter from '@/components/shop/ShopFooter.vue'
import ShopHeader from '@/components/shop/ShopHeader.vue'
import { useScrollScene } from '@/composables/useScrollScene'
import {
  brandProfiles,
  brandCount,
  getBrandBySlug,
  getBrandIndex,
  getBrandSections,
  getNextBrand
} from '@/data/brands'

const route = useRoute()
const pageRef = ref(null)

const slug = computed(() => String(route.params.slug || ''))
const brand = computed(() => getBrandBySlug(slug.value))
const brandIndex = computed(() => getBrandIndex(slug.value) + 1)
const nextBrand = computed(() => getNextBrand(slug.value))
const sections = computed(() => (brand.value ? getBrandSections(brand.value) : []))

const tickerWords = computed(() => {
  if (!brand.value) return []
  return [
    brand.value.name,
    `Since ${brand.value.since}`,
    brand.value.origin,
    ...brand.value.keywords,
    brand.value.taglineEn
  ]
})

useScrollScene(pageRef, () => brand.value?.slug)

watchEffect(() => {
  const appTitle = import.meta.env.VITE_APP_TITLE || 'Shopcart'
  if (brand.value) document.title = `${brand.value.name} 品牌馆 - ${appTitle}`
})
</script>

<template>
  <div ref="pageRef" class="brand-page min-h-screen font-sans antialiased">
    <ShopHeader :show-nav="true" />

    <template v-if="brand">
      <BrandNav
        :brand="brand"
        :sections="sections"
        :index="brandIndex"
        :total="brandCount"
      />

      <main :key="brand.slug">
        <BrandHero :brand="brand" :index="brandIndex" :total="brandCount" />

        <!-- 品牌关键词跑马灯 -->
        <div
          class="brand-marquee border-y border-gray-200 bg-white py-3.5"
          aria-hidden="true"
        >
          <div class="brand-marquee-track">
            <span
              v-for="copy in 2"
              :key="copy"
              class="flex shrink-0 items-center text-[9px] font-bold uppercase tracking-[0.3em] text-gray-500 md:text-[10px]"
            >
              <span
                v-for="(word, i) in tickerWords"
                :key="`${copy}-${i}`"
                class="mx-5 inline-flex items-center gap-5 whitespace-nowrap"
              >
                {{ word }}
                <span
                  class="h-1 w-1 rounded-full"
                  :style="{ backgroundColor: brand.accent }"
                ></span>
              </span>
            </span>
          </div>
        </div>

        <BrandManifesto :brand="brand" :index="brandIndex" />
        <BrandChapters :brand="brand" />
        <BrandGallery :brand="brand" />
        <BrandCollections :brand="brand" />
        <BrandQuote :brand="brand" />
        <BrandNext :brand="brand" :next-brand="nextBrand" :brands="brandProfiles" />
      </main>
    </template>

    <div
      v-else
      class="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 text-center"
    >
      <p class="text-[10px] font-bold uppercase tracking-[0.32em] text-gray-400">
        Brand Not Found
      </p>
      <h1 class="mt-4 text-3xl font-black tracking-tight">这个品牌暂未入驻</h1>
      <p class="mt-3 text-sm leading-7 text-gray-500">
        换一个品牌逛逛，或回到首页看看本季精选。
      </p>
      <RouterLink
        to="/#brands"
        class="mt-7 rounded-full bg-brand px-6 py-3 text-xs font-bold text-white transition hover:bg-brand-dark"
      >
        返回品牌墙
      </RouterLink>
    </div>

    <ShopFooter variant="full" />
  </div>
</template>
