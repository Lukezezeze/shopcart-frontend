<script setup>
/**
 * 榜单行（第 4 名之后）
 * 整行是一个拉伸链接，名次 / 价格 / 走势分列对齐。
 */
import { computed } from 'vue'

import TrendRating from './TrendRating.vue'
import TrendSparkline from './TrendSparkline.vue'

const props = defineProps({
  item: { type: Object, required: true },
  rank: { type: Number, required: true },
  delta: { type: Number, default: 0 },
  maxSold: { type: Number, default: 1 },
  index: { type: Number, default: 0 }
})

const isNew = computed(() => props.item.status === 'new')
const deltaKind = computed(() => {
  if (props.delta > 0) return 'up'
  if (props.delta < 0) return 'down'
  return 'flat'
})

const link = computed(() => `/products/${props.item.id}`)
const tone = computed(() => (props.item.change24h >= 0 ? 'up' : 'down'))
const barWidth = computed(() => {
  const ratio = props.item.sold7d / (props.maxSold || 1)
  return `${Math.max(8, Math.min(100, ratio * 100)).toFixed(1)}%`
})
</script>

<template>
  <article
    v-reveal
    class="tr-row"
    :style="{ '--d': `${Math.min(index, 8) * 45}ms` }"
  >
    <RouterLink class="tr-row__hit" :to="link">
      <span class="tr-sr">查看 {{ item.name }} {{ item.colorway }} 详情</span>
    </RouterLink>

    <div class="tr-row__rank">
      <span class="tr-row__num">{{ String(rank).padStart(2, '0') }}</span>
      <span class="tr-row__move" :class="[`is-${deltaKind}`, { 'is-new': isNew }]">
        <template v-if="isNew">新</template>
        <template v-else-if="delta === 0">—</template>
        <template v-else>{{ delta > 0 ? '▲' : '▼' }}{{ Math.abs(delta) }}</template>
      </span>
    </div>

    <div class="tr-row__media">
      <img :src="item.image" :alt="`${item.name} ${item.colorway}`" loading="lazy" />
    </div>

    <div class="tr-row__info">
      <p class="tr-row__brand">
        {{ item.brand }}
        <span>· 在榜 {{ item.weeks }} 周</span>
      </p>

      <h3 class="tr-row__name">
        {{ item.name }}
        <span>{{ item.colorway }}</span>
      </h3>

      <div class="tr-row__meta">
        <TrendRating :rating="item.rating" :reviews="item.reviews" compact />
        <span class="tr-row__sep" aria-hidden="true">/</span>
        <span class="tr-row__sold">7 日售出 {{ item.sold7d }}</span>
      </div>

      <div class="tr-row__bar" aria-hidden="true">
        <span class="tr-row__bar-fill" :style="{ '--w': barWidth }"></span>
      </div>
    </div>

    <div class="tr-row__spark">
      <TrendSparkline :points="item.spark" :tone="tone" :width="130" :height="40" />
    </div>

    <div class="tr-row__price">
      <span class="tr-row__amount">¥{{ item.price }}</span>
      <span class="tr-row__change" :class="tone === 'up' ? 'is-up' : 'is-down'">
        {{ item.change24h >= 0 ? '+' : '' }}{{ item.change24h }}%
      </span>
    </div>

    <span class="tr-row__go" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
        <path d="M5 12h14M13 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </span>
  </article>
</template>
