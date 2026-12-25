<script setup>
/**
 * 迷你走势图
 * 用 SVG 折线表达近 7 日成交价，父级出现 .is-revealed 时描边生长。
 */
import { computed, useId } from 'vue'

const props = defineProps({
  points: { type: Array, required: true },
  width: { type: Number, default: 132 },
  height: { type: Number, default: 40 },
  tone: { type: String, default: 'up' } // up | down | flat
})

// 每个实例独立的渐变 id，避免同页多个走势图互相覆盖
const uid = `spark-${useId()}`

const geometry = computed(() => {
  const list = props.points
  if (!list || list.length < 2) return { line: '', area: '', last: [0, 0] }

  const pad = 3
  const min = Math.min(...list)
  const max = Math.max(...list)
  const span = max - min || 1
  const stepX = (props.width - pad * 2) / (list.length - 1)

  const coords = list.map((value, index) => {
    const x = pad + index * stepX
    const y = pad + (props.height - pad * 2) * (1 - (value - min) / span)
    return [Number(x.toFixed(2)), Number(y.toFixed(2))]
  })

  const line = coords.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x} ${y}`).join(' ')
  const lastPoint = coords[coords.length - 1]
  const area = `${line} L${lastPoint[0]} ${props.height} L${coords[0][0]} ${props.height} Z`

  return { line, area, last: lastPoint }
})

const toneClass = computed(() => `tr-spark--${props.tone}`)
</script>

<template>
  <svg
    class="tr-spark"
    :class="toneClass"
    :viewBox="`0 0 ${width} ${height}`"
    :width="width"
    :height="height"
    fill="none"
    aria-hidden="true"
    preserveAspectRatio="none"
  >
    <defs>
      <linearGradient :id="uid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="currentColor" stop-opacity="0.28" />
        <stop offset="100%" stop-color="currentColor" stop-opacity="0" />
      </linearGradient>
    </defs>
    <path class="tr-spark__area" :d="geometry.area" :fill="`url(#${uid})`" />
    <path
      class="tr-spark__line"
      :d="geometry.line"
      pathLength="1"
      stroke="currentColor"
      stroke-linecap="round"
      stroke-linejoin="round"
      stroke-width="1.75"
      vector-effect="non-scaling-stroke"
    />
    <circle class="tr-spark__dot" :cx="geometry.last[0]" :cy="geometry.last[1]" r="2.4" fill="currentColor" />
  </svg>
</template>
