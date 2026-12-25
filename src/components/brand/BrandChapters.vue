<script setup>
defineProps({
  brand: { type: Object, required: true }
})
</script>

<template>
  <section
    id="brand-chronicle"
    class="scroll-mt-[56px] bg-white px-5 pb-24 md:px-10 md:pb-32"
  >
    <div class="mx-auto grid max-w-[1240px] gap-12 lg:grid-cols-12 lg:gap-16">
      <aside class="lg:col-span-4">
        <div class="lg:sticky lg:top-[80px]">
          <div
            class="flex items-center gap-3 text-[9px] font-bold uppercase tracking-[0.3em] text-gray-500 md:text-[10px]"
          >
            <span class="inline-block h-px w-8" :style="{ backgroundColor: brand.accent }"></span>
            02 / 品牌历程 Chronicle
          </div>

          <h2 class="mt-5 text-3xl font-black leading-[1.1] tracking-tight md:text-4xl">
            品牌时间线
          </h2>
          <p class="mt-3 text-[13px] leading-7 text-gray-500">
            关于{{ brand.cn }}，两个被记住的时刻。
          </p>

          <ol class="mt-9 space-y-5">
            <li
              v-for="chapter in brand.chapters"
              :key="chapter.no"
              class="flex items-start gap-4 border-t border-gray-200 pt-4"
            >
              <span class="text-[11px] font-black tabular-nums" :style="{ color: brand.accent }">
                {{ chapter.no }}
              </span>
              <div class="min-w-0">
                <p class="text-[13px] font-bold leading-snug">{{ chapter.title }}</p>
                <p
                  class="mt-1 text-[9px] font-semibold uppercase tracking-[0.24em] text-gray-400"
                >
                  {{ chapter.kicker }}
                </p>
              </div>
            </li>
          </ol>

          <div class="mt-10 flex items-center gap-4 border-t border-gray-200 pt-5">
            <span
              class="brand-vertical hidden text-[9px] uppercase tracking-[0.36em] text-gray-400 lg:block"
            >
              {{ brand.origin }}
            </span>
            <p class="text-[11px] leading-6 text-gray-500">
              从 {{ brand.origin }} 出发，<br />
              {{ brand.since }} 年走到今天。
            </p>
          </div>
        </div>
      </aside>

      <div class="space-y-16 md:space-y-24 lg:col-span-8">
        <article v-for="chapter in brand.chapters" :key="chapter.no">
          <div class="overflow-hidden rounded-[1.5rem] bg-gray-100" data-reveal="clip">
            <div class="aspect-[4/3] overflow-hidden">
              <img
                :src="chapter.image"
                :alt="chapter.title"
                class="h-full w-full object-cover"
                data-parallax
                data-speed="0.05"
                data-parallax-scale="1.16"
                loading="lazy"
              />
            </div>
          </div>

          <div class="mt-6 flex gap-5" data-reveal :style="{ '--reveal-delay': '90ms' }">
            <span
              class="shrink-0 text-4xl font-black leading-none md:text-5xl"
              :style="{ color: brand.accent }"
            >
              {{ chapter.no }}
            </span>
            <div>
              <p class="text-[9px] font-bold uppercase tracking-[0.3em] text-gray-400">
                {{ chapter.kicker }}
              </p>
              <h3 class="mt-2 text-xl font-bold tracking-tight md:text-2xl">
                {{ chapter.title }}
              </h3>
              <p class="mt-3 max-w-xl text-[13px] leading-7 text-gray-600">
                {{ chapter.text }}
              </p>
              <p class="mt-3 text-[11px] italic leading-6 text-gray-400">
                — {{ chapter.caption }}
              </p>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
