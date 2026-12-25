<script setup>
import { computed, ref } from 'vue'

import ShopFooter from '@/components/shop/ShopFooter.vue'
import ShopHeader from '@/components/shop/ShopHeader.vue'
import ShopProductCard from '@/components/shop/ShopProductCard.vue'
import ShopScrollBar from '@/components/shop/ShopScrollBar.vue'
import DropPromoGrid from '@/components/drop/DropPromoGrid.vue'
import {
  dealProducts,
  featuredCategories,
  heroSlides,
  weeklyProducts
} from '@/data/shop'
import { brandProfiles } from '@/data/brands'

const activeSlide = ref(0)
const dealsRail = ref(null)
const weeklyRail = ref(null)

const currentSlide = computed(() => heroSlides[activeSlide.value])

function prevSlide() {
  activeSlide.value = (activeSlide.value - 1 + heroSlides.length) % heroSlides.length
}

function nextSlide() {
  activeSlide.value = (activeSlide.value + 1) % heroSlides.length
}

function scrollRail(rail, direction) {
  if (!rail) return
  const card = rail.firstElementChild
  const step = card ? card.getBoundingClientRect().width + 24 : 420
  rail.scrollBy({ left: direction * step, behavior: 'smooth' })
}
</script>

<template>
  <div class="min-h-screen bg-[#fafbfc] font-sans text-[#222222] antialiased">
    <ShopHeader show-top-bar show-nav />

    <main>
      <!-- Hero 轮播 -->
      <section class="relative overflow-hidden border-b border-gray-100 bg-[#eef6f2]">
        <div class="absolute inset-y-0 right-0 hidden w-[56%] lg:block">
          <img
            src="/images/login-hero.png"
            alt=""
            class="h-full w-full object-cover object-center"
          />
          <div
            class="absolute inset-0 bg-gradient-to-r from-[#eef6f2] via-[#eef6f2]/45 to-transparent"
          ></div>
          <div
            class="absolute inset-0 bg-gradient-to-t from-[#eef6f2]/50 via-transparent to-transparent"
          ></div>
        </div>
        <div
          class="absolute -right-20 top-0 h-80 w-80 rounded-full bg-emerald-200/40 blur-3xl"
        ></div>
        <div
          class="absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-amber-100/60 blur-3xl"
        ></div>

        <div
          class="relative mx-auto flex min-h-[480px] max-w-[1360px] flex-col justify-between px-4 py-16 md:px-10 md:py-20"
        >
          <div
            class="absolute bottom-5 right-5 z-20 hidden items-center gap-2 md:bottom-6 md:right-8 md:flex"
          >
            <button
              type="button"
              class="flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-white/45 text-brand shadow-md backdrop-blur-md transition-all duration-300 hover:scale-110 active:scale-95"
              aria-label="上一张"
              @click="prevSlide"
            >
              <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  d="M15 19l-7-7 7-7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2.5"
                />
              </svg>
            </button>

            <button
              type="button"
              class="flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-white/45 text-brand shadow-md backdrop-blur-md transition-all duration-300 hover:scale-110 active:scale-95"
              aria-label="下一张"
              @click="nextSlide"
            >
              <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  d="M9 5l7 7-7 7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2.5"
                />
              </svg>
            </button>
          </div>

          <Transition name="hero-fade" mode="out-in">
            <div
              :key="activeSlide"
              class="my-auto grid grid-cols-1 items-center gap-8 lg:grid-cols-12"
            >
              <div class="z-10 space-y-6 lg:col-span-8">
                <div
                  class="inline-flex items-center gap-2 rounded-full border border-green-200/80 bg-white/75 px-3.5 py-1.5 text-xs font-semibold text-brand shadow-sm backdrop-blur-md"
                >
                  <span class="h-2 w-2 animate-pulse rounded-full bg-brand"></span>
                  {{ currentSlide.badge }}
                </div>

                <h1
                  class="text-4xl font-extrabold leading-tight tracking-tight text-brand drop-shadow-sm md:text-5xl lg:text-6xl"
                >
                  {{ currentSlide.line1 }}<br />
                  {{ currentSlide.line2 }}
                </h1>

                <p class="max-w-lg text-base font-medium leading-relaxed text-gray-700 md:text-lg">
                  {{ currentSlide.description }}
                </p>

                <div class="flex flex-wrap items-center gap-4 pt-3">
                  <RouterLink
                    to="/products"
                    class="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full border border-white/75 bg-white/55 px-8 py-3.5 text-sm font-bold text-brand shadow-[0_8px_32px_rgba(0,56,36,0.18)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 active:scale-95"
                  >
                    <span
                      class="pointer-events-none absolute inset-0 -translate-x-full -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-1000 group-hover:translate-x-[300%]"
                    ></span>
                    <span class="relative z-10 flex items-center gap-2">
                      立即探索更多
                      <svg
                        class="h-4 w-4 transition-transform group-hover:translate-x-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          d="M14 5l7 7m0 0l-7 7m7-7H3"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="2.5"
                        />
                      </svg>
                    </span>
                  </RouterLink>
                </div>
              </div>
            </div>
          </Transition>

          <div class="z-20 flex items-center justify-center gap-2.5 pt-8">
            <button
              v-for="(slide, index) in heroSlides"
              :key="slide.badge"
              type="button"
              class="h-2.5 rounded-full transition-all duration-300"
              :class="
                index === activeSlide
                  ? 'w-8 bg-brand shadow-sm'
                  : 'w-2.5 bg-gray-400/60 hover:bg-gray-600'
              "
              :aria-label="`第 ${index + 1} 张`"
              @click="activeSlide = index"
            ></button>
          </div>
        </div>
      </section>

      <!-- 热门分类精选 -->
      <section id="categories" class="mx-auto max-w-[1360px] px-4 py-16 md:px-10">
        <div class="mb-8 flex items-center justify-between">
          <div>
            <h2 class="text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
              热门分类精选
            </h2>
            <p class="mt-1 text-sm text-gray-500">涵盖品质生活方方面面，轻松找到心仪之选</p>
          </div>
          <RouterLink
            to="/products"
            class="hidden items-center gap-1 text-sm font-semibold text-brand hover:underline sm:flex"
          >
            查看全部类目
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                d="M9 5l7 7-7 7"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
              />
            </svg>
          </RouterLink>
        </div>

        <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6">
          <RouterLink
            v-for="category in featuredCategories"
            :key="category.label"
            :to="{ name: 'product-list', query: { category: category.slug } }"
            class="group relative aspect-[4/5] overflow-hidden rounded-2xl shadow-sm transition-all hover:shadow-md"
            :class="category.bgClass"
          >
            <img
              :src="category.image"
              :alt="category.label"
              class="h-full w-full transition-transform duration-500 group-hover:scale-105"
              :class="category.imageClass"
              loading="lazy"
            />
            <div class="absolute left-3 top-3">
              <span
                class="rounded-full bg-white/85 px-3 py-1 text-sm font-bold text-brand shadow-sm backdrop-blur-sm md:text-base"
              >
                {{ category.label }}
              </span>
            </div>
          </RouterLink>
        </div>
      </section>

      <!-- 今日超值特惠 -->
      <section id="deals" class="mx-auto max-w-[1360px] px-4 py-10 md:px-10">
        <div class="mb-8 flex items-center justify-between">
          <div>
            <h2 class="text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
              今日超值特惠
            </h2>
            <p class="mt-1 text-sm text-gray-500">限时爆品直降，抢购从速</p>
          </div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              class="flex h-9 w-9 items-center justify-center rounded-full border border-gray-300 transition-colors hover:bg-gray-100"
              aria-label="向左滚动特惠"
              @click="scrollRail(dealsRail, -1)"
            >
              <svg
                class="h-4 w-4 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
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
              class="flex h-9 w-9 items-center justify-center rounded-full border border-gray-300 transition-colors hover:bg-gray-100"
              aria-label="向右滚动特惠"
              @click="scrollRail(dealsRail, 1)"
            >
              <svg
                class="h-4 w-4 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M9 5l7 7-7 7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                />
              </svg>
            </button>
          </div>
        </div>

        <div
          ref="dealsRail"
          class="product-rail custom-scroll-hide flex snap-x snap-mandatory gap-6 overflow-x-auto pb-3"
        >
          <ShopProductCard
            v-for="product in dealProducts"
            :key="product.id"
            :product="product"
            aspect="4/3"
            class="product-rail-card shrink-0 snap-start"
          />
        </div>

        <ShopScrollBar :target="dealsRail" class="mt-8" />
      </section>

      <!-- 精选合作品牌 -->
      <section id="brands" class="mx-auto max-w-[1360px] px-4 py-12 md:px-10">
        <div class="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 class="text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
              精选合作品牌
            </h2>
            <p class="mt-1 text-sm text-gray-500">点击品牌，进入专属品牌故事与精选系列</p>
          </div>
          <RouterLink
            to="/brands"
            class="hidden items-center gap-1 text-sm font-semibold text-brand hover:underline sm:flex"
          >
            查看全部品牌
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                d="M9 5l7 7-7 7"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
              />
            </svg>
          </RouterLink>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
          <RouterLink
            v-for="brand in brandProfiles"
            :key="brand.slug"
            :to="`/brands/${brand.slug}`"
            class="group flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-gray-300 hover:shadow-lg"
          >
            <div
              class="flex h-14 w-14 shrink-0 items-center justify-center rounded-full px-1 text-center text-xs font-bold transition-transform duration-300 group-hover:scale-105"
              :style="{ backgroundColor: brand.accent, color: brand.accentInk }"
            >
              {{ brand.mark }}
            </div>
            <div class="min-w-0 flex-1">
              <h4 class="truncate text-sm font-bold text-gray-900">{{ brand.name }}</h4>
              <p class="mt-1 truncate text-xs text-gray-400">{{ brand.tagline }}</p>
            </div>
            <svg
              class="h-4 w-4 shrink-0 text-gray-300 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-brand"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                d="M9 5l7 7-7 7"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
              />
            </svg>
          </RouterLink>
        </div>
      </section>

      <!-- 限时掉落 -->
      <DropPromoGrid />

      <!-- 每周爆款推荐 -->
      <section id="popular" class="mx-auto max-w-[1360px] px-4 py-12 md:px-10">
        <div class="mb-8 flex items-center justify-between">
          <div>
            <h2 class="text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
              每周爆款推荐
            </h2>
            <p class="mt-1 text-sm text-gray-500">根据千万用户购买与好评精选呈现</p>
          </div>
          <div class="flex items-center gap-4">
            <RouterLink
              to="/products"
              class="hidden text-sm font-semibold text-brand hover:underline sm:block"
            >
              查看完整热榜 →
            </RouterLink>
            <div class="ml-2 hidden items-center gap-1.5 sm:flex">
              <button
                type="button"
                class="flex h-8 w-8 items-center justify-center rounded-full border border-gray-300 text-gray-600 transition-colors hover:bg-gray-100"
                aria-label="向左滚动"
                @click="scrollRail(weeklyRail, -1)"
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
                class="flex h-8 w-8 items-center justify-center rounded-full border border-gray-300 text-gray-600 transition-colors hover:bg-gray-100"
                aria-label="向右滚动"
                @click="scrollRail(weeklyRail, 1)"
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
          </div>
        </div>

        <div
          ref="weeklyRail"
          class="product-rail custom-scroll-hide flex snap-x snap-mandatory gap-6 overflow-x-auto pb-3"
        >
          <ShopProductCard
            v-for="product in weeklyProducts"
            :key="product.id"
            :product="product"
            aspect="4/3"
            class="product-rail-card shrink-0 snap-start"
          />
        </div>

        <ShopScrollBar :target="weeklyRail" class="mt-8" />
      </section>
    </main>

    <ShopFooter variant="full" />
  </div>
</template>

<style scoped>
.hero-fade-enter-active,
.hero-fade-leave-active {
  transition:
    opacity 0.3s ease,
    transform 0.3s ease;
}

.hero-fade-enter-from,
.hero-fade-leave-to {
  opacity: 0;
  transform: translateY(6px);
}
</style>
