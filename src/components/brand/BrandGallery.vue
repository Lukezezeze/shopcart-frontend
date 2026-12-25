<script setup>
defineProps({
  brand: { type: Object, required: true }
})
</script>

<template>
  <section
    id="brand-detail"
    data-horizontal
    class="relative scroll-mt-[56px] border-t border-gray-200 bg-white text-gray-900"
  >
    <div
      class="relative overflow-hidden py-16 lg:sticky lg:top-[56px] lg:flex lg:h-[calc(100vh-56px)] lg:flex-col lg:justify-center lg:py-0"
    >
      <span
        class="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap text-[15vw] font-black leading-none tracking-[-0.06em] text-gray-900/[0.035] lg:block"
        aria-hidden="true"
      >
        IN DETAIL
      </span>

      <div
        class="relative z-10 flex flex-wrap items-end justify-between gap-4 px-5 md:px-10 lg:px-[8vw]"
      >
        <div>
          <div
            class="flex items-center gap-3 text-[9px] font-bold uppercase tracking-[0.3em] text-gray-500 md:text-[10px]"
          >
            <span class="inline-block h-px w-8" :style="{ backgroundColor: brand.accent }"></span>
            03 / 工艺细节 In Detail
          </div>
          <h2 class="mt-4 text-3xl font-black tracking-tight text-gray-900 md:text-4xl">
            把「好」拆开来看
          </h2>
        </div>

        <p
          class="hidden items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.28em] text-gray-400 lg:flex"
        >
          向下滚动 · 横向浏览
          <svg class="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              d="M5 12h14m0 0l-6-6m6 6l-6 6"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
            />
          </svg>
        </p>
      </div>

      <div
        data-horizontal-track
        class="brand-horizontal-track relative z-10 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-6 md:gap-6 md:px-10 lg:mt-12 lg:overflow-visible lg:px-[8vw] lg:pb-0"
      >
        <figure
          v-for="(item, i) in brand.gallery"
          :key="item.no"
          class="group w-[76vw] shrink-0 snap-start sm:w-[52vw] lg:w-[40vw] xl:w-[34vw]"
          :class="i % 2 === 1 ? 'lg:mt-14' : ''"
        >
          <div class="overflow-hidden rounded-xl bg-gray-100">
            <div class="aspect-[4/5] overflow-hidden lg:aspect-auto lg:h-[52vh] lg:min-h-[280px]">
              <img
                :src="item.image"
                :alt="item.title"
                class="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                loading="lazy"
              />
            </div>
          </div>

          <figcaption class="mt-4 flex items-start justify-between gap-4">
            <div>
              <p class="text-[9px] font-bold tracking-[0.3em] text-gray-400">{{ item.no }}</p>
              <p class="mt-1.5 text-sm font-bold text-gray-900">{{ item.title }}</p>
            </div>
            <p class="max-w-[10rem] text-right text-[10px] leading-5 text-gray-400">
              {{ item.note }}
            </p>
          </figcaption>
        </figure>

        <figure
          class="flex w-[76vw] shrink-0 snap-start flex-col justify-between rounded-xl border border-gray-200 bg-gray-50 p-8 text-gray-900 sm:w-[52vw] lg:w-[34vw] xl:w-[28vw]"
        >
          <span
            class="text-[10px] font-bold uppercase tracking-[0.3em]"
            :style="{ color: brand.accent }"
          >
            {{ brand.en }} / NOTE
          </span>
          <blockquote class="mt-10 text-[clamp(1.3rem,2vw,1.9rem)] font-extrabold leading-snug">
            「{{ brand.quote.text }}」
          </blockquote>
          <figcaption
            class="mt-8 text-[10px] font-semibold uppercase tracking-[0.22em] text-gray-400"
          >
            {{ brand.quote.source }}
          </figcaption>
        </figure>
      </div>
    </div>
  </section>
</template>
