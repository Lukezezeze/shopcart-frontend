<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import ReviewAvatar from '@/components/reviews/ReviewAvatar.vue'
import ReviewStars from '@/components/reviews/ReviewStars.vue'
import { formatReviewDate } from '@/data/reviews'

const props = defineProps({
  review: { type: Object, default: null },
  reviews: { type: Array, default: () => [] },
  productName: { type: String, default: '' }
})

const emit = defineEmits(['close', 'select'])

const closeButton = ref(null)
const contentRef = ref(null)
const markedHelpful = ref(false)
let previousFocus = null

const reviewIndex = computed(() =>
  props.reviews.findIndex((item) => item.id === props.review?.id)
)
const total = computed(() => props.reviews.length)
const hasPrev = computed(() => reviewIndex.value > 0)
const hasNext = computed(
  () => reviewIndex.value >= 0 && reviewIndex.value < total.value - 1
)
const paragraphs = computed(() =>
  (props.review?.content || '')
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
)
const helpfulCount = computed(
  () => Number(props.review?.helpful || 0) + (markedHelpful.value ? 1 : 0)
)

watch(
  () => props.review?.id,
  () => {
    markedHelpful.value = false
    nextTick(() => {
      if (contentRef.value) contentRef.value.scrollTop = 0
    })
  }
)

function handleKeydown(event) {
  if (event.key === 'Escape') {
    emit('close')
  }
}

function go(step) {
  const next = props.reviews[reviewIndex.value + step]
  if (next) emit('select', next)
}

onMounted(() => {
  previousFocus = document.activeElement
  window.addEventListener('keydown', handleKeydown)
  nextTick(() => closeButton.value?.focus())
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
  previousFocus?.focus?.()
})
</script>

<template>
  <Teleport to="body">
    <Transition name="review-fade" appear>
      <div
        v-if="review"
        class="fixed inset-0 z-[160] flex items-end justify-center bg-gray-950/45 backdrop-blur-sm sm:items-center sm:p-6"
        role="presentation"
        data-review-detail
        @click.self="$emit('close')"
      >
        <div
          class="review-sheet flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:max-w-[680px] sm:rounded-[28px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-detail-title"
        >
          <header
            class="flex items-start justify-between gap-4 border-b border-gray-100 px-6 py-5 sm:px-8"
          >
            <div>
              <p class="text-[10px] font-bold uppercase tracking-[0.3em] text-brand">
                Review Detail
              </p>
              <p class="mt-1.5 text-sm text-gray-500">
                <template v-if="reviewIndex >= 0">
                  第 {{ reviewIndex + 1 }} / {{ total }} 条评价
                </template>
                <template v-else>用户评价</template>
              </p>
            </div>
            <button
              ref="closeButton"
              type="button"
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-500 transition hover:border-gray-300 hover:bg-gray-50 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              aria-label="关闭评价详情"
              @click="$emit('close')"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round" stroke-width="1.8" />
              </svg>
            </button>
          </header>

          <div ref="contentRef" class="flex-1 overflow-y-auto px-6 py-6 sm:px-8 sm:py-7">
            <div class="flex flex-wrap items-center gap-3">
              <ReviewAvatar :name="review.author" :tone="review.tone" size="lg" />
              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  <p class="text-base font-semibold text-gray-900">{{ review.author }}</p>
                  <span
                    v-if="review.verified"
                    class="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-medium text-brand"
                  >
                    <svg class="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                      <path
                        d="M10 1.8l2.1 1.53 2.6-.18 1.02 2.4 2.3 1.23-.63 2.53L18.2 10l-1.45 2.16.6 2.53-2.32 1.2-1.05 2.39-2.6-.2L10 18.2l-2.1-1.54-2.6.19-1.02-2.4-2.3-1.23.63-2.53L1.8 10l1.45-2.16-.6-2.53 2.32-1.2 1.05-2.39 2.6.2L10 1.8zm3.4 5.1a1 1 0 00-1.42.06L9.4 10.2 8.1 8.9a1 1 0 10-1.42 1.42l2 2a1 1 0 001.42 0l3.3-3.36a1 1 0 00.02-1.42z"
                      />
                    </svg>
                    已验证购买
                  </span>
                </div>
                <p class="mt-1 text-xs text-gray-500">
                  {{ review.variant }} · {{ formatReviewDate(review.date) }}
                </p>
              </div>

              <div class="ml-auto flex items-center gap-3 rounded-2xl bg-[#f7f8f9] px-4 py-2.5">
                <span class="text-2xl font-bold leading-none text-gray-900">
                  {{ Number(review.rating).toFixed(1) }}
                </span>
                <div>
                  <ReviewStars :rating="review.rating" size="sm" tone="amber" />
                  <p class="mt-1 text-[10px] font-medium uppercase tracking-wider text-gray-400">
                    评分
                  </p>
                </div>
              </div>
            </div>

            <h2
              id="review-detail-title"
              class="mt-6 text-2xl font-bold leading-snug tracking-tight text-gray-900"
            >
              {{ review.title }}
            </h2>

            <div class="mt-4 space-y-3.5">
              <p
                v-for="(paragraph, index) in paragraphs"
                :key="`paragraph-${index}`"
                class="text-[15px] leading-8 text-gray-700"
              >
                {{ paragraph }}
              </p>
            </div>

            <div
              v-if="review.photos?.length"
              class="mt-6 grid gap-3"
              :class="review.photos.length > 1 ? 'grid-cols-2' : 'max-w-md grid-cols-1'"
            >
              <div
                v-for="photo in review.photos"
                :key="photo"
                class="overflow-hidden rounded-xl border border-gray-100 bg-[#f7f8f9] p-3"
              >
                <img
                  :src="photo"
                  :alt="`${review.author} 的买家秀`"
                  class="w-full object-contain"
                  :class="review.photos.length > 1 ? 'h-36' : 'h-52'"
                  loading="lazy"
                />
              </div>
            </div>

            <div v-if="review.tags?.length" class="mt-6 flex flex-wrap gap-2">
              <span
                v-for="tag in review.tags"
                :key="tag"
                class="rounded-full bg-brand-soft px-3 py-1.5 text-xs font-medium text-brand"
              >
                # {{ tag }}
              </span>
            </div>

            <dl class="mt-6 divide-y divide-gray-100 rounded-2xl border border-gray-200 px-4">
              <div class="flex items-center justify-between gap-4 py-3">
                <dt class="text-[13px] text-gray-500">购买款式</dt>
                <dd class="text-right text-[13px] font-medium text-gray-900">
                  {{ productName || '该商品' }}
                </dd>
              </div>
              <div class="flex items-center justify-between gap-4 py-3">
                <dt class="text-[13px] text-gray-500">所选颜色</dt>
                <dd class="text-right text-[13px] font-medium text-gray-900">
                  {{ review.variant }}
                </dd>
              </div>
              <div class="flex items-center justify-between gap-4 py-3">
                <dt class="text-[13px] text-gray-500">评价时间</dt>
                <dd class="text-right text-[13px] font-medium text-gray-900">
                  {{ formatReviewDate(review.date) }}
                </dd>
              </div>
            </dl>

            <div
              class="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#f7f8f9] px-4 py-3.5"
            >
              <p class="text-[13px] text-gray-600">这条评价对你有帮助吗？</p>
              <button
                type="button"
                class="inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                :class="
                  markedHelpful
                    ? 'border-brand bg-white text-brand'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-brand/40 hover:text-brand'
                "
                :aria-pressed="markedHelpful"
                @click="markedHelpful = !markedHelpful"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    d="M7 10v10H4V10h3zm0 0l4.2-7a2 2 0 013.6 1.3V9h4.3a2 2 0 011.97 2.35l-1.2 6A2 2 0 0117.9 19H7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="1.7"
                  />
                </svg>
                {{ markedHelpful ? '已标记有帮助' : '有帮助' }}
                <span class="tabular-nums">{{ helpfulCount }}</span>
              </button>
            </div>
          </div>

          <footer
            class="flex items-center justify-between gap-3 border-t border-gray-100 px-6 py-4 sm:px-8"
          >
            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-3.5 py-2 text-xs font-semibold text-gray-600 transition hover:border-gray-300 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gray-200 disabled:hover:text-gray-600"
              :disabled="!hasPrev"
              @click="go(-1)"
            >
              <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  d="M19 12H6M11 6l-6 6 6 6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.8"
                />
              </svg>
              上一条
            </button>

            <p class="text-xs text-gray-400">
              <template v-if="reviewIndex >= 0">{{ reviewIndex + 1 }} / {{ total }}</template>
              <template v-else>评价详情</template>
            </p>

            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-3.5 py-2 text-xs font-semibold text-gray-600 transition hover:border-gray-300 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gray-200 disabled:hover:text-gray-600"
              :disabled="!hasNext"
              @click="go(1)"
            >
              下一条
              <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  d="M5 12h13M13 6l6 6-6 6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.8"
                />
              </svg>
            </button>
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.review-fade-enter-active,
.review-fade-leave-active {
  transition: opacity 0.25s ease;
}

.review-fade-enter-from,
.review-fade-leave-to {
  opacity: 0;
}

.review-fade-enter-active .review-sheet {
  transition:
    transform 0.32s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.32s ease;
}

.review-fade-enter-from .review-sheet {
  transform: translateY(28px) scale(0.98);
  opacity: 0;
}

.review-fade-leave-active .review-sheet {
  transition:
    transform 0.2s ease,
    opacity 0.2s ease;
}

.review-fade-leave-to .review-sheet {
  transform: translateY(16px) scale(0.99);
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .review-fade-enter-active,
  .review-fade-leave-active,
  .review-fade-enter-active .review-sheet,
  .review-fade-leave-active .review-sheet {
    transition-duration: 0.01ms;
  }
}
</style>
