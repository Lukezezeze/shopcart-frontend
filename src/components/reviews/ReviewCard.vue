<script setup>
import ReviewAvatar from '@/components/reviews/ReviewAvatar.vue'
import ReviewStars from '@/components/reviews/ReviewStars.vue'
import { formatReviewDate } from '@/data/reviews'

defineProps({
  review: { type: Object, required: true }
})

defineEmits(['select'])
</script>

<template>
  <button
    type="button"
    class="group flex h-full w-[300px] flex-col rounded-2xl border border-gray-200 bg-white p-6 text-left shadow-[0_18px_40px_-34px_rgba(15,23,42,0.45)] transition duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:w-[340px] sm:p-7"
    :aria-label="`查看${review.author}的评价详情：${review.title}`"
    @click="$emit('select', review)"
  >
    <div class="flex items-center justify-between gap-3">
      <ReviewStars :rating="review.rating" size="sm" tone="amber" />
      <span class="shrink-0 text-[11px] font-medium text-gray-400">
        {{ formatReviewDate(review.date) }}
      </span>
    </div>

    <h3 class="mt-4 line-clamp-1 text-[17px] font-semibold tracking-tight text-gray-900">
      {{ review.title }}
    </h3>
    <p class="mt-2 line-clamp-3 text-[14px] leading-7 text-gray-600">
      {{ review.content }}
    </p>

    <div class="mt-4 flex flex-wrap items-center gap-2">
      <span
        v-for="tag in review.tags?.slice(0, 2)"
        :key="tag"
        class="rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-medium text-brand"
      >
        {{ tag }}
      </span>
      <span
        v-if="review.photos?.length"
        class="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-medium text-gray-500"
      >
        <svg class="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            d="M4 8.5A2.5 2.5 0 016.5 6h1.2l.9-1.5h6.8l.9 1.5h1.2A2.5 2.5 0 0120 8.5v7A2.5 2.5 0 0117.5 18h-11A2.5 2.5 0 014 15.5v-7z"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.6"
          />
          <circle cx="12" cy="12" r="2.6" stroke-width="1.6" />
        </svg>
        {{ review.photos.length }}
      </span>
    </div>

    <div class="mt-auto flex items-center gap-3 border-t border-gray-100 pt-5">
      <ReviewAvatar :name="review.author" :tone="review.tone" size="sm" />
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-1.5">
          <p class="truncate text-sm font-semibold text-gray-900">{{ review.author }}</p>
          <svg
            v-if="review.verified"
            class="h-3.5 w-3.5 shrink-0 text-brand"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-label="已验证购买"
          >
            <path
              d="M10 1.8l2.1 1.53 2.6-.18 1.02 2.4 2.3 1.23-.63 2.53L18.2 10l-1.45 2.16.6 2.53-2.32 1.2-1.05 2.39-2.6-.2L10 18.2l-2.1-1.54-2.6.19-1.02-2.4-2.3-1.23.63-2.53L1.8 10l1.45-2.16-.6-2.53 2.32-1.2 1.05-2.39 2.6.2L10 1.8zm3.4 5.1a1 1 0 00-1.42.06L9.4 10.2 8.1 8.9a1 1 0 10-1.42 1.42l2 2a1 1 0 001.42 0l3.3-3.36a1 1 0 00.02-1.42z"
            />
          </svg>
        </div>
        <p class="truncate text-[11px] text-gray-500">
          {{ review.variant }} · 已验证购买
        </p>
      </div>
      <span
        class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-400 transition duration-300 group-hover:border-brand group-hover:bg-brand group-hover:text-white"
      >
        <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            d="M5 12h13M13 6l6 6-6 6"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.8"
          />
        </svg>
      </span>
    </div>
  </button>
</template>
