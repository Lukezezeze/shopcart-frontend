<script setup>
import { computed } from 'vue'

const props = defineProps({
  brand: { type: Object, required: true },
  index: { type: Number, default: 1 }
})

const characters = computed(() => [...props.brand.manifesto])
const pad = (value) => String(value).padStart(2, '0')
</script>

<template>
  <section
    id="brand-story"
    class="relative scroll-mt-[56px] bg-white px-5 pb-20 pt-20 md:px-10 md:pb-28 md:pt-28"
  >
    <div class="mx-auto max-w-[1240px]">
      <div class="flex flex-wrap items-end justify-between gap-5 border-b border-gray-200 pb-6">
        <div
          class="flex items-center gap-3 text-[9px] font-bold uppercase tracking-[0.3em] text-gray-500 md:text-[10px]"
        >
          <span class="inline-block h-px w-8" :style="{ backgroundColor: brand.accent }"></span>
          {{ pad(index) }} / 品牌宣言 Manifesto
        </div>
        <div
          class="flex items-center gap-5 text-[9px] font-semibold uppercase tracking-[0.22em] text-gray-400 md:text-[10px]"
        >
          <span>{{ brand.origin }}</span>
          <span class="h-3 w-px bg-gray-200"></span>
          <span>Since {{ brand.since }}</span>
        </div>
      </div>

      <p
        data-fill-text
        :aria-label="brand.manifesto"
        class="brand-manifesto mt-12 text-[clamp(1.75rem,4.1vw,3.8rem)] font-extrabold leading-[1.3] tracking-[-0.035em] md:mt-16"
      >
        <span
          v-for="(char, i) in characters"
          :key="i"
          class="brand-char"
          aria-hidden="true"
          >{{ char }}</span
        >
      </p>

      <div class="mt-14 grid gap-10 border-t border-gray-200 pt-8 lg:grid-cols-12">
        <div class="lg:col-span-7">
          <p class="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400">
            关于 {{ brand.cn }}
          </p>
          <p class="mt-4 max-w-2xl text-sm leading-8 text-gray-600">
            {{ brand.intro }}
          </p>
        </div>

        <div class="lg:col-span-4 lg:col-start-9">
          <p class="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400">
            Keywords
          </p>
          <div class="mt-4 flex flex-wrap gap-2">
            <span
              v-for="keyword in brand.keywords"
              :key="keyword"
              class="rounded-full border border-gray-300 px-3.5 py-1.5 text-[11px] font-medium text-gray-600"
            >
              {{ keyword }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
