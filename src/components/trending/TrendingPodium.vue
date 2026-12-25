<script setup>
/**
 * 榜单前三名
 * 浅色卡片 + 悬停抬起：图片放大、描边转深、CTA 浮出（参考 Phenomenon 的悬停语汇）。
 */
import { computed } from 'vue'

import TrendRating from './TrendRating.vue'
import TrendSparkline from './TrendSparkline.vue'

const props = defineProps({
  items: { type: Array, required: true }
})

const statusText = { restock: '补货', low: '库存紧张', new: '新上榜' }

const ranked = computed(() => props.items.slice(0, 3))

function pad(index) {
  return String(index + 1).padStart(2, '0')
}
</script>

<template>
  <div class="tr-podium">
    <article
      v-for="(item, index) in ranked"
      :key="item.key"
      v-reveal
      class="tr-card"
      :class="`is-rank-${index + 1}`"
      :style="{ '--d': `${index * 90}ms` }"
    >
      <RouterLink class="tr-card__hit" :to="`/products/${item.id}`">
        <span class="tr-sr">查看 {{ item.name }} {{ item.colorway }} 详情</span>
      </RouterLink>

      <div class="tr-card__top">
        <span class="tr-card__rank">{{ pad(index) }}</span>
        <span v-if="item.status" class="tr-card__flag">{{ statusText[item.status] }}</span>
      </div>

      <div class="tr-card__media">
        <img :src="item.image" :alt="`${item.name} ${item.colorway}`" loading="lazy" />
        <span class="tr-card__cta" aria-hidden="true">查看<i>→</i></span>
      </div>

      <div class="tr-card__body">
        <p class="tr-card__brand">
          {{ item.brand }}
          <span>在榜 {{ item.weeks }} 周</span>
        </p>

        <h3 class="tr-card__name">
          {{ item.name }}
          <span>{{ item.colorway }}</span>
        </h3>

        <div class="tr-card__price">
          <span class="tr-card__amount">¥{{ item.price }}</span>
          <span class="tr-card__delta" :class="item.change24h >= 0 ? 'is-up' : 'is-down'">
            {{ item.change24h >= 0 ? '▲' : '▼' }}{{ Math.abs(item.change24h) }}%
          </span>
        </div>

        <div class="tr-card__meta">
          <TrendRating :rating="item.rating" :reviews="item.reviews" compact />
          <span class="tr-card__sold">7 日售出 {{ item.sold7d }}</span>
        </div>

        <TrendSparkline
          class="tr-card__spark"
          :points="item.spark"
          :tone="item.change24h >= 0 ? 'up' : 'down'"
          :width="220"
          :height="46"
        />
      </div>
    </article>
  </div>
</template>
