<script setup>
defineProps({
  brand: { type: Object, required: true },
  nextBrand: { type: Object, required: true },
  brands: { type: Array, default: () => [] }
})

const pad = (value) => String(value).padStart(2, '0')

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <section class="border-t border-gray-200 bg-white text-gray-900">
    <RouterLink
      :to="`/brands/${nextBrand.slug}`"
      class="group block px-5 py-16 transition-colors duration-500 hover:bg-gray-50 md:px-10 md:py-24"
    >
      <div class="mx-auto max-w-[1240px]">
        <p class="text-[9px] font-bold uppercase tracking-[0.32em] text-gray-400 md:text-[10px]">
          下一个品牌 / Next Brand
        </p>

        <div class="mt-6 flex items-end justify-between gap-6">
          <h2
            class="text-[clamp(2.1rem,6.4vw,5.6rem)] font-black uppercase leading-[0.9] tracking-[-0.045em] text-gray-900 transition-transform duration-500 group-hover:translate-x-2 md:group-hover:translate-x-4"
          >
            {{ nextBrand.en }}
          </h2>

          <span
            class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gray-300 transition-all duration-500 group-hover:scale-110 group-hover:border-gray-900 md:h-16 md:w-16"
            :style="{ backgroundColor: `${nextBrand.accent}14` }"
          >
            <svg
              class="h-5 w-5 text-gray-900 transition-transform duration-500 group-hover:-rotate-45"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M5 12h14m0 0l-6-6m6 6l-6 6"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.6"
              />
            </svg>
          </span>
        </div>

        <div class="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
          <p class="text-sm text-gray-500">{{ nextBrand.tagline }}</p>
          <span class="h-3 w-px bg-gray-200"></span>
          <p class="text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-400">
            {{ nextBrand.origin }} · {{ nextBrand.since }}
          </p>
        </div>
      </div>
    </RouterLink>

    <div class="border-t border-gray-200 px-5 py-10 md:px-10 md:py-12">
      <div class="mx-auto max-w-[1240px]">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <p class="text-[9px] font-bold uppercase tracking-[0.32em] text-gray-400 md:text-[10px]">
            全部品牌 / All Brands
          </p>
          <button
            type="button"
            class="text-[11px] font-semibold text-gray-500 transition hover:text-gray-900"
            @click="scrollToTop"
          >
            回到顶部 ↑
          </button>
        </div>

        <div class="mt-5 flex flex-wrap gap-2">
          <RouterLink
            v-for="(item, i) in brands"
            :key="item.slug"
            :to="`/brands/${item.slug}`"
            class="inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[11px] font-semibold transition"
            :class="
              item.slug === brand.slug
                ? 'border-gray-900 text-gray-900'
                : 'border-gray-200 text-gray-500 hover:border-gray-400 hover:text-gray-900'
            "
            :aria-current="item.slug === brand.slug ? 'page' : undefined"
          >
            <span
              class="text-[9px] font-bold tabular-nums"
              :style="{ color: item.slug === brand.slug ? item.accent : 'inherit' }"
            >
              {{ pad(i + 1) }}
            </span>
            {{ item.mark }}
          </RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>
