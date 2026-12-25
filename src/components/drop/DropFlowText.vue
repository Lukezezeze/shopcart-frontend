<script setup>
/**
 * 中签页背景大字
 * ------------------------------------------------------------------
 * 纯装饰：三行超大斜体文字在白色背景上横向流动，卡片压在上方。
 * 文案、速度、方向都可以通过 rows 传入，方便运营替换成下一场的口号。
 */
const props = defineProps({
  rows: {
    type: Array,
    default: () => [
      { text: '中签了 · YOU GOT IT ·', tone: 'solid', duration: 52, delay: -6 },
      {
        text: 'LIMITED DROP · 名额已锁定 ·',
        tone: 'outline',
        duration: 68,
        delay: -22,
        reverse: true
      },
      {
        text: 'CONGRATULATIONS · 恭喜中签 ·',
        tone: 'tint',
        duration: 58,
        delay: -38,
        size: 'clamp(4rem, 10vw, 10rem)'
      }
    ]
  },
  rotate: { type: Number, default: -7 }
})

const rowStyle = (row) => ({
  '--drop-flow-duration': `${row.duration ?? 60}s`,
  '--drop-flow-delay': `${row.delay ?? 0}s`,
  ...(row.size ? { '--drop-flow-size': row.size } : {})
})
</script>

<template>
  <div
    class="drop-flow"
    :style="{ '--drop-flow-rotate': `${props.rotate}deg` }"
    aria-hidden="true"
  >
    <div
      v-for="(row, rowIndex) in props.rows"
      :key="rowIndex"
      class="drop-flow__row"
      :class="[`is-${row.tone || 'solid'}`, { 'is-reverse': row.reverse }]"
      :style="rowStyle(row)"
    >
      <div class="drop-flow__track">
        <div v-for="copy in 2" :key="copy" class="drop-flow__group">
          <span v-for="item in 4" :key="item" class="drop-flow__word">{{ row.text }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
