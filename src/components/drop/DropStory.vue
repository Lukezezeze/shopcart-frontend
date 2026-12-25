<script setup>
defineProps({
  story: { type: Object, default: () => ({}) },
  accent: { type: String, default: '#E23D28' }
})
</script>

<template>
  <section class="relative overflow-hidden border-t border-gray-200 bg-white">
    <div
      class="relative z-10 mx-auto grid max-w-[1240px] gap-10 px-4 py-16 md:px-8 md:py-24 lg:grid-cols-12 lg:gap-14"
    >
      <div class="order-2 lg:order-1 lg:col-span-5">
        <div class="flex items-center gap-3 text-[9px] font-bold uppercase tracking-[0.3em] text-gray-400 md:text-[10px]">
          <span class="inline-block h-px w-8" :style="{ backgroundColor: accent }"></span>
          {{ story.eyebrow || 'WHY THIS DROP' }}
        </div>

        <h2 class="mt-5 text-3xl font-black leading-[1.1] tracking-tight text-gray-900 md:text-5xl">
          {{ story.title }}
        </h2>

        <div class="mt-6 space-y-4">
          <p
            v-for="(paragraph, index) in story.paragraphs || []"
            :key="index"
            class="text-sm leading-8 text-gray-600"
          >
            {{ paragraph }}
          </p>
        </div>

        <p v-if="story.caption" class="mt-6 text-[11px] italic text-gray-400">
          — {{ story.caption }}
        </p>
      </div>

      <div class="order-1 lg:order-2 lg:col-span-7">
        <div class="overflow-hidden rounded-[1.5rem] border border-gray-200 bg-gray-100">
          <div class="aspect-[4/3] overflow-hidden">
            <img
              :src="story.image"
              :alt="story.title"
              class="h-full w-full object-cover"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
