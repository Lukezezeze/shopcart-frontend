<script setup>
defineProps({
  brand: { type: Object, required: true }
})
</script>

<template>
  <section class="border-t border-gray-200 bg-white">
    <div
      class="mx-auto grid max-w-[1240px] items-center gap-10 px-5 py-20 md:grid-cols-12 md:gap-14 md:px-10 md:py-28"
    >
      <div class="md:col-span-7">
        <p class="text-[9px] font-bold uppercase tracking-[0.4em] text-gray-400 md:text-[10px]">
          {{ brand.en }} / Manifesto
        </p>

        <blockquote
          class="mt-8 text-[clamp(1.6rem,3.2vw,2.9rem)] font-extrabold leading-[1.35] tracking-[-0.02em] text-gray-900"
        >
          <span :style="{ color: brand.accent }">「</span>{{ brand.quote.text }}<span
            :style="{ color: brand.accent }"
            >」</span
          >
        </blockquote>

        <div class="mt-9 h-px w-16" :style="{ backgroundColor: brand.accent }"></div>

        <p class="mt-6 text-[10px] font-semibold uppercase tracking-[0.3em] text-gray-400">
          {{ brand.quote.source }}
        </p>
      </div>

      <div class="md:col-span-5">
        <div class="relative overflow-hidden rounded-2xl bg-gray-100">
          <div class="aspect-[4/5] overflow-hidden">
            <img
              :src="brand.poster"
              :alt="`${brand.name} 品牌影像`"
              class="h-full w-full object-cover"
              data-parallax
              data-speed="0.05"
              data-parallax-scale="1.12"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
