<script setup>
/**
 * 榜单首屏
 * 白底版式：超大标题 + 数字条 + 涨幅榜，滚动时由 TrendingView 写入 --p 收起。
 */
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'

import { useCountUp, formatNumber } from '@/composables/useCountUp'
import TrendingInkTitle from './TrendingInkTitle.vue'
import TrendingPillBoard from './TrendingPillBoard.vue'

const props = defineProps({
  summary: { type: Array, required: true },
  active: { type: Array, required: true },
  words: { type: Array, required: true },
  items: { type: Array, default: () => [] },
  updatedAt: { type: String, default: '' }
})

const innerRef = ref(null)
let trayRaf = 0

/**
 * 药丸区从标题下方开始，一直铺到统计条的上边线，
 * 这样容器足够高，药丸也正好落在统计区那条线上，不会多出一根横线。
 * 横向只占左边这一栏：右边界收到右侧涨幅榜之外，药丸不会散到右半屏。
 */
function syncTrayBox() {
  const inner = innerRef.value
  if (!inner) return

  const main = inner.querySelector('.tr-hero__main')
  const aside = inner.querySelector('.tr-hero__aside')
  const title = inner.querySelector('.ink-title')
  const foot = inner.querySelector('.tr-hero__foot')
  const titleBottom = title ? title.offsetTop + title.offsetHeight : 0

  inner.style.setProperty('--tray-top', `${Math.round(titleBottom + 18)}px`)
  inner.style.setProperty('--tray-bottom', `${foot ? Math.round(foot.offsetHeight) : 100}px`)

  // 左栏右边界 = inner 宽度 −（右侧栏宽 + 栅格列间距）；单列布局时退回整行
  const width = inner.clientWidth
  const gap = parseFloat(getComputedStyle(main ?? inner).columnGap) || 0
  const twoColumn = aside && aside.offsetLeft > width * 0.5
  const right = twoColumn ? width - (aside.offsetLeft - gap) : 0
  inner.style.setProperty('--tray-right', `${Math.round(Math.min(width, Math.max(0, right)))}px`)
}

function onResize() {
  cancelAnimationFrame(trayRaf)
  trayRaf = requestAnimationFrame(syncTrayBox)
}

const stats = props.summary.map((item) => {
  const { value, start } = useCountUp(item.value, { decimals: item.decimals })
  return reactive({ ...item, display: value, start })
})

const maxChange = Math.max(...props.active.map((item) => Math.abs(item.change24h)), 1)

onMounted(() => {
  stats.forEach((item) => item.start())
  syncTrayBox()
  window.addEventListener('resize', onResize)
  document.fonts?.ready.then(syncTrayBox).catch(() => {})
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  cancelAnimationFrame(trayRaf)
})
</script>

<template>
  <section class="tr-hero">
    <div ref="innerRef" class="tr-hero__inner">
      <header class="tr-hero__top">
        <p class="tr-hero__live">
          <span class="tr-dot" aria-hidden="true"></span>
          24 小时实时行情
        </p>
        <p class="tr-hero__stamp">{{ updatedAt }}</p>
      </header>

      <div class="tr-hero__main">
        <TrendingInkTitle text="热销榜单" />

        <div class="tr-hero__aside">
          <p class="tr-hero__desc">
            按成交热度实时排序，价格与名次同步播报。名次右侧为较上一期的升降幅度，
            数据取自近 24 小时成交样本。
          </p>

          <div class="tr-hero__movers">
            <p class="tr-hero__movers-title">24 小时涨幅榜</p>
            <ol class="tr-hero__movers-list">
              <li v-for="(item, index) in active" :key="item.key" class="tr-mover">
                <span class="tr-mover__rank">{{ String(index + 1).padStart(2, '0') }}</span>
                <span class="tr-mover__name">
                  {{ item.name }}
                  <em>{{ item.colorway }}</em>
                </span>
                <span class="tr-mover__track" aria-hidden="true">
                  <span
                    class="tr-mover__fill"
                    :style="{ width: `${(Math.abs(item.change24h) / maxChange) * 100}%` }"
                  ></span>
                </span>
                <span class="tr-mover__value" :class="item.change24h >= 0 ? 'is-up' : 'is-down'">
                  {{ item.change24h >= 0 ? '+' : '' }}{{ item.change24h }}%
                </span>
              </li>
            </ol>
          </div>
        </div>
      </div>

      <TrendingPillBoard class="tr-hero__tray" :items="items" />

      <footer class="tr-hero__foot">
        <dl class="tr-hero__stats">
          <div v-for="item in stats" :key="item.key" class="tr-hero__stat">
            <dt>{{ item.label }}</dt>
            <dd>{{ item.prefix }}{{ formatNumber(item.display, item.decimals) }}{{ item.suffix }}</dd>
          </div>
        </dl>

        <p class="tr-hero__cue" aria-hidden="true">
          向下滚动
          <span class="tr-hero__cue-line"></span>
        </p>
      </footer>
    </div>

    <div class="tr-ticker" aria-hidden="true">
      <div class="tr-ticker__track">
        <div class="tr-ticker__group">
          <span v-for="(word, index) in words" :key="`a-${index}`" class="tr-ticker__word">
            {{ word }}<i>●</i>
          </span>
        </div>
        <div class="tr-ticker__group">
          <span v-for="(word, index) in words" :key="`b-${index}`" class="tr-ticker__word">
            {{ word }}<i>●</i>
          </span>
        </div>
      </div>
    </div>
  </section>
</template>
