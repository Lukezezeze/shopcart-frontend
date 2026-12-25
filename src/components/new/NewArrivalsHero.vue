<script setup>
import { ref } from 'vue'

import ImageStreamHero from '@/components/ui/ImageStreamHero.vue'
import { useHeroFold } from '@/composables/useHeroFold'

defineProps({
  /** 铺进甬道的新品图片，顺序会同时决定左右两条轨道。 */
  images: { type: Array, default: () => [] },
  /** 每条轨道的卡片数。 */
  cards: { type: Number, default: 9 },
  /** 一张卡走完整条甬道的秒数。 */
  speed: { type: Number, default: 22 },
  /** 甬道轴线在首屏高度上的位置。 */
  axis: { type: Number, default: 52 }
})

const emit = defineEmits(['unfold'])

const stageRef = ref(null)
const heroRef = ref(null)

useHeroFold(stageRef, heroRef)
</script>

<template>
  <section ref="stageRef" class="new-hero-stage" aria-label="新品上市刊头">
    <div ref="heroRef" class="new-hero">
      <!-- 图片甬道：纯装饰，图片全部 aria-hidden -->
      <div class="new-hero__stream">
        <ImageStreamHero :images="images" :cards="cards" :speed="speed" :axis="axis" />
      </div>

      <div class="new-hero__content">
        <h1 class="new-hero__title">
          <span>NEW</span>
          <span class="is-outline">ARRIVALS</span>
        </h1>

        <button
          type="button"
          class="new-hero__scroll"
          aria-label="向下滚动展开新品"
          @click="emit('unfold')"
        >
          <span class="new-hero__scroll-line" aria-hidden="true"></span>
        </button>
      </div>
    </div>
  </section>
</template>
