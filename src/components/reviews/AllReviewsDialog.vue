<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import ReviewAvatar from '@/components/reviews/ReviewAvatar.vue'
import ReviewStars from '@/components/reviews/ReviewStars.vue'
import { formatReviewDate } from '@/data/reviews'

const props = defineProps({
  reviews: { type: Array, default: () => [] },
  stats: { type: Object, default: () => ({}) },
  productName: { type: String, default: '' },
  detailOpen: { type: Boolean, default: false }
})

const emit = defineEmits(['close', 'select'])

const closeButton = ref(null)
const activeFilter = ref('all')
const sortMode = ref('recent')
const visibleCount = ref(6)
let previousFocus = null

const filters = computed(() => [
  { value: 'all', label: '全部', count: props.reviews.length },
  {
    value: 5,
    label: '5 星',
    count: props.reviews.filter((review) => Math.round(review.rating) === 5).length
  },
  {
    value: 4,
    label: '4 星',
    count: props.reviews.filter((review) => Math.round(review.rating) === 4).length
  },
  {
    value: 'low',
    label: '3 星及以下',
    count: props.reviews.filter((review) => Number(review.rating) <= 3).length
  }
])

const filteredReviews = computed(() => {
  let list = [...props.reviews]

  if (activeFilter.value === 'low') {
    list = list.filter((review) => Number(review.rating) <= 3)
  } else if (typeof activeFilter.value === 'number') {
    list = list.filter((review) => Math.round(review.rating) === activeFilter.value)
  }

  return list.sort((a, b) => {
    if (sortMode.value === 'helpful') return Number(b.helpful || 0) - Number(a.helpful || 0)
    return new Date(b.date).getTime() - new Date(a.date).getTime()
  })
})

const visibleReviews = computed(() => filteredReviews.value.slice(0, visibleCount.value))
const hasMore = computed(() => visibleCount.value < filteredReviews.value.length)

watch([activeFilter, sortMode], () => {
  visibleCount.value = 6
})

function handleKeydown(event) {
  if (event.key === 'Escape' && !props.detailOpen) {
    emit('close')
  }
}

function loadMore() {
  visibleCount.value += 6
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
    <Transition name="all-fade" appear>
      <div
        class="fixed inset-0 z-[150] flex items-end justify-center bg-gray-950/45 backdrop-blur-sm sm:items-center sm:p-6"
        role="presentation"
        @click.self="$emit('close')"
      >
        <div
          class="all-sheet flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:max-h-[88vh] sm:max-w-[760px] sm:rounded-[28px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="all-reviews-title"
        >
          <header class="border-b border-gray-100 px-6 pb-5 pt-6 sm:px-8">
            <div class="flex items-start justify-between gap-4">
              <div>
                <p class="text-[10px] font-bold uppercase tracking-[0.3em] text-brand">
                  All Reviews
                </p>
                <h2
                  id="all-reviews-title"
                  class="mt-1.5 text-2xl font-bold tracking-tight text-gray-900"
                >
                  全部评价
                </h2>
                <p class="mt-1 text-xs text-gray-500">
                  {{ productName || '该商品' }} · 共 {{ stats.total || reviews.length }} 条
                </p>
              </div>
              <button
                ref="closeButton"
                type="button"
                class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-500 transition hover:border-gray-300 hover:bg-gray-50 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                aria-label="关闭全部评价"
                @click="$emit('close')"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round" stroke-width="1.8" />
                </svg>
              </button>
            </div>

            <div class="mt-5 grid gap-5 sm:grid-cols-[190px_1fr] sm:items-center">
              <div class="flex items-center gap-3">
                <span class="text-4xl font-bold leading-none text-gray-900">
                  {{ Number(stats.average || 0).toFixed(1) }}
                </span>
                <div>
                  <ReviewStars :rating="stats.average || 0" size="sm" tone="amber" />
                  <p class="mt-1 text-[11px] text-gray-500">
                    {{ stats.recommend || 0 }}% 的买家推荐
                  </p>
                </div>
              </div>

              <div class="space-y-1.5">
                <div
                  v-for="row in stats.distribution || []"
                  :key="row.star"
                  class="flex items-center gap-2.5"
                >
                  <span class="w-7 shrink-0 text-[11px] font-medium text-gray-500">
                    {{ row.star }} 星
                  </span>
                  <span class="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100">
                    <span
                      class="block h-full rounded-full bg-brand/70"
                      :style="{ width: `${row.percent}%` }"
                    ></span>
                  </span>
                  <span class="w-7 shrink-0 text-right text-[11px] tabular-nums text-gray-400">
                    {{ row.count }}
                  </span>
                </div>
              </div>
            </div>
          </header>

          <div class="border-b border-gray-100 px-6 py-3 sm:px-8">
            <div class="flex flex-wrap items-center gap-2">
              <button
                v-for="filter in filters"
                :key="filter.value"
                type="button"
                class="rounded-full border px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                :class="
                  activeFilter === filter.value
                    ? 'border-brand bg-brand text-white'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:text-gray-900'
                "
                @click="activeFilter = filter.value"
              >
                {{ filter.label }}
                <span
                  class="ml-1 tabular-nums"
                  :class="activeFilter === filter.value ? 'text-white/70' : 'text-gray-400'"
                >
                  {{ filter.count }}
                </span>
              </button>

              <div class="ml-auto flex items-center rounded-full bg-gray-100 p-0.5">
                <button
                  type="button"
                  class="rounded-full px-3 py-1.5 text-xs font-medium transition"
                  :class="
                    sortMode === 'recent' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
                  "
                  @click="sortMode = 'recent'"
                >
                  最新
                </button>
                <button
                  type="button"
                  class="rounded-full px-3 py-1.5 text-xs font-medium transition"
                  :class="
                    sortMode === 'helpful' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
                  "
                  @click="sortMode = 'helpful'"
                >
                  最有帮助
                </button>
              </div>
            </div>
          </div>

          <div class="min-h-0 flex-1 overflow-y-auto px-6 py-4 sm:px-8">
            <div v-if="visibleReviews.length" class="space-y-3">
              <button
                v-for="review in visibleReviews"
                :key="review.id"
                type="button"
                class="group w-full rounded-2xl border border-gray-100 bg-white p-4 text-left transition hover:border-brand/30 hover:bg-brand-soft/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                :aria-label="`查看${review.author}的评价详情：${review.title}`"
                @click="$emit('select', review)"
              >
                <div class="flex items-start gap-3">
                  <ReviewAvatar :name="review.author" :tone="review.tone" size="sm" />
                  <div class="min-w-0 flex-1">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-sm font-semibold text-gray-900">{{ review.author }}</span>
                      <span
                        v-if="review.verified"
                        class="rounded-full bg-brand-soft px-1.5 py-0.5 text-[10px] font-medium text-brand"
                      >
                        已验证
                      </span>
                      <span class="text-[11px] text-gray-400">{{ review.variant }}</span>
                      <span class="ml-auto text-[11px] text-gray-400">
                        {{ formatReviewDate(review.date) }}
                      </span>
                    </div>

                    <div class="mt-1.5 flex items-center gap-2">
                      <ReviewStars :rating="review.rating" size="xs" tone="amber" />
                      <span class="text-[11px] text-gray-400">·</span>
                      <span class="text-[11px] text-gray-400">{{ review.helpful }} 人觉得有帮助</span>
                    </div>

                    <p class="mt-2 text-sm font-semibold text-gray-900">{{ review.title }}</p>
                    <p class="mt-1 line-clamp-2 text-[13px] leading-6 text-gray-500">
                      {{ review.content }}
                    </p>

                    <div class="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span
                        v-for="tag in review.tags"
                        :key="tag"
                        class="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-500"
                      >
                        {{ tag }}
                      </span>
                      <span
                        class="ml-auto inline-flex items-center gap-1 text-[11px] font-medium text-brand opacity-70 transition group-hover:opacity-100"
                      >
                        查看详情
                        <svg class="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            d="M5 12h13M13 6l6 6-6 6"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="2"
                          />
                        </svg>
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            </div>

            <div v-else class="flex flex-col items-center justify-center py-16 text-center">
              <p class="text-sm font-medium text-gray-900">暂无该星级的评价</p>
              <p class="mt-1 text-xs text-gray-500">换一个筛选条件看看其他买家的反馈。</p>
            </div>
          </div>

          <footer
            class="flex items-center justify-between gap-4 border-t border-gray-100 px-6 py-4 sm:px-8"
          >
            <p class="text-xs text-gray-400">
              已显示 {{ visibleReviews.length }} / {{ filteredReviews.length }} 条
            </p>
            <button
              v-if="hasMore"
              type="button"
              class="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-700 transition hover:border-brand hover:bg-brand hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              @click="loadMore"
            >
              加载更多
              <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  d="M6 9l6 6 6-6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.8"
                />
              </svg>
            </button>
            <p v-else class="text-xs text-gray-400">已经到底啦</p>
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.all-fade-enter-active,
.all-fade-leave-active {
  transition: opacity 0.22s ease;
}

.all-fade-enter-from,
.all-fade-leave-to {
  opacity: 0;
}

.all-fade-enter-active .all-sheet {
  transition:
    transform 0.3s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.3s ease;
}

.all-fade-enter-from .all-sheet {
  transform: translateY(26px) scale(0.985);
  opacity: 0;
}

.all-fade-leave-active .all-sheet {
  transition:
    transform 0.18s ease,
    opacity 0.18s ease;
}

.all-fade-leave-to .all-sheet {
  transform: translateY(14px);
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .all-fade-enter-active,
  .all-fade-leave-active,
  .all-fade-enter-active .all-sheet,
  .all-fade-leave-active .all-sheet {
    transition-duration: 0.01ms;
  }
}
</style>
