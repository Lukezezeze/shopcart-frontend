<script setup>
/**
 * 评分：5 星底 + 按比例裁切的实心星，比画 5 个 svg 省事。
 */
import { computed } from 'vue'

const props = defineProps({
  rating: { type: Number, required: true },
  reviews: { type: Number, default: 0 },
  compact: { type: Boolean, default: false }
})

const percent = computed(() => `${Math.min(100, (props.rating / 5) * 100)}%`)
</script>

<template>
  <span class="tr-rating" :class="{ 'tr-rating--compact': compact }">
    <span class="tr-stars" :style="{ '--tr-star-fill': percent }">
      <span class="tr-stars__bg" aria-hidden="true">★★★★★</span>
      <span class="tr-stars__fg" aria-hidden="true">★★★★★</span>
    </span>
    <span class="tr-rating__value tr-num">{{ rating.toFixed(1) }}</span>
    <span v-if="reviews" class="tr-rating__count tr-num">({{ reviews }})</span>
  </span>
</template>
