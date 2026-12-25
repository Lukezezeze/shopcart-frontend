<script setup>
/**
 * 页脚里的一个小链接：hover 时用 SVG 手绘波浪线下划。
 * 支持站内路由（to）、普通链接（href）和纯文本。
 */
import { RouterLink } from 'vue-router'

defineProps({
  link: { type: Object, required: true },
  className: { type: String, default: 'dcf-link' }
})
</script>

<template>
  <RouterLink v-if="link.to" :to="link.to" :class="className">
    <span>{{ link.label }}</span>
    <svg class="dcf-squiggle" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength="1" d="M1 5 C10 1 16 7 25 4 S40 1 50 4 S66 7 75 4 S90 1 99 4" />
    </svg>
  </RouterLink>
  <a v-else-if="link.href" :href="link.href" :class="className">
    <span>{{ link.label }}</span>
    <svg class="dcf-squiggle" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength="1" d="M1 5 C10 1 16 7 25 4 S40 1 50 4 S66 7 75 4 S90 1 99 4" />
    </svg>
  </a>
  <span v-else :class="className">{{ link.label }}</span>
</template>
