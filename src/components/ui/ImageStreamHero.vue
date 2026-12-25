<script setup>
import { computed, onBeforeUnmount, onMounted, useId, watch } from 'vue'

/* ── 图片甬道（ImageStreamHero） ─────────────────────────────────
 * React 版 `image-stream-hero.tsx` 的 Vue 3 移植。
 *
 * 两条卡轨从屏幕深处向观众驶来。透视本身同时完成“变大”和“向两侧
 * 散开”两件事：卡片的 z 越大，投影后的尺寸和屏幕横向位置按同一个
 * 比例放大。
 *
 * 三个关键点，每个都对应一种瑕疵：
 *
 * 1. 纵深按“视觉尺寸”等比编排 —— 后一张卡始终比前一张大同一个比例，
 *    一直铺到画面外。若把 z 均匀切成几段，近处卡片会被投影撕开。
 * 2. 轨道先猛地打开、再收住（fan > 1）。这抵消了远处仍然缓慢的放大，
 *    于是丝带先从中心平着离开，拐一个弯，再沿对角线跑到画外。平行
 *    轨道投出来是一个没有弯折的直锥。
 * 3. 循环两端都不出现在画面里。卡片的内边缘越过 50cqw 后才消失；
 *    新生卡片从轴线的另一侧（railBirth < 0）出现，再扫回中心，堵住
 *    喉口。否则每轮循环中心都会闪出一个洞。
 *
 * 所有长度都用 cqw（容器宽度的百分比），因此在任意尺寸下比例一致。
 * ────────────────────────────────────────────────────────────── */

/** 甬道几何参数。所有长度单位都是 cqw。 */
const PATH = {
  perspective: 30,
  cardWidth: 18,
  cardHeight: 25,
  cardRadius: 0.7,
  birthHeight: 2.6,
  exitHeight: 46,
  railBirth: -11,
  railExit: 44,
  fan: 3.3,
  turnBirth: 6,
  turnExit: 28,
  stops: 24
}

const props = defineProps({
  /** 循环铺到两条轨道上的图片，两条轨道共用同一组，形成镜像。 */
  images: { type: Array, default: () => [] },
  /** 每条轨道上同时存在的卡片数。越多越密，不是越快。 */
  cards: { type: Number, default: 9 },
  /** 一张卡片走完整条甬道所需的秒数。 */
  speed: { type: Number, default: 18 },
  /** 甬道轴线在容器高度上的位置（百分比）。 */
  axis: { type: Number, default: 55 },
  /** 覆盖任意甬道几何参数，会合并到默认值上。 */
  path: { type: Object, default: () => ({}) }
})

const p = computed(() => ({ ...PATH, ...props.path }))
const cardCount = computed(() => Math.max(1, Math.round(props.cards)))

const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
const railRight = `ish-r-${uid}`
const railLeft = `ish-l-${uid}`
const cardClass = `ish-card-${uid}`

/** 采样一次路径，让 CSS keyframes 沿着真实曲线运动。 */
function keyframes(dir, name, config) {
  const steps = []
  for (let step = 0; step <= config.stops; step++) {
    const u = step / config.stops
    // 按视觉尺寸等比放大，相邻卡片保持固定比例，丝带两端才不会断开。
    const scale =
      (config.birthHeight / config.cardHeight) *
      Math.pow(config.exitHeight / config.birthHeight, u)
    const z = config.perspective * (1 - 1 / scale)
    const rail =
      config.railExit - (config.railExit - config.railBirth) * Math.pow(1 - u, config.fan)
    const turn = config.turnBirth + (config.turnExit - config.turnBirth) * u
    steps.push(
      `${(u * 100).toFixed(2)}%{transform:translate3d(${(dir * rail).toFixed(
        2
      )}cqw,0,${z.toFixed(2)}cqw) rotateY(${(-dir * turn).toFixed(2)}deg)}`
    )
  }
  return `@keyframes ${name}{${steps.join('')}}`
}

const css = computed(
  () =>
    `${keyframes(1, railRight, p.value)}${keyframes(-1, railLeft, p.value)}` +
    // 暂停而不是关闭：每张卡都靠负延迟停在中途，暂停后是一帧完整
    // 的静止画面，而不是全部塌回轴线。
    `@media(prefers-reduced-motion:reduce){.${cardClass}{animation-play-state:paused !important}}`
)

let styleTag = null

function mountKeyframes() {
  if (typeof document === 'undefined') return
  if (!styleTag) {
    styleTag = document.createElement('style')
    styleTag.dataset.imageStreamHero = uid
    document.head.appendChild(styleTag)
  }
  styleTag.textContent = css.value
}

onMounted(mountKeyframes)
onBeforeUnmount(() => {
  styleTag?.remove()
  styleTag = null
})
watch(css, mountKeyframes)

function imageAt(index) {
  if (!props.images.length) return null
  return props.images[index % props.images.length]
}

function cardStyle(index, rail) {
  const config = p.value
  return {
    left: '50%',
    top: `${props.axis}%`,
    width: `${config.cardWidth}cqw`,
    height: `${config.cardHeight}cqw`,
    marginLeft: `${-config.cardWidth / 2}cqw`,
    marginTop: `${-config.cardHeight / 2}cqw`,
    borderRadius: `${config.cardRadius}cqw`,
    animation: `${rail} ${props.speed}s linear infinite`,
    // 负延迟让每张卡出生在中途，首帧就是一条完整的甬道。
    animationDelay: `${-(index * props.speed) / cardCount.value}s`,
    backfaceVisibility: 'hidden'
  }
}
</script>

<template>
  <div
    class="image-stream-hero"
    :style="{ containerType: 'inline-size', '--ish-axis': `${axis}%` }"
  >
    <div
      class="ish__stage"
      aria-hidden="true"
      :style="{ perspective: `${p.perspective}cqw`, perspectiveOrigin: `50% ${axis}%` }"
    >
      <div class="ish__world">
        <template v-for="rail in [railRight, railLeft]" :key="rail">
          <div
            v-for="i in cardCount"
            :key="`${rail}-${i}`"
            class="ish__card"
            :class="cardClass"
            :style="cardStyle(i - 1, rail)"
          >
            <img
              v-if="imageAt(i - 1)"
              class="ish__img"
              :src="imageAt(i - 1).src"
              :alt="imageAt(i - 1).alt || ''"
              loading="eager"
              decoding="async"
              draggable="false"
            />
          </div>
        </template>
      </div>
    </div>

    <slot />
  </div>
</template>

<style scoped>
.image-stream-hero {
  position: relative;
  overflow: hidden;
  background: #fff;
}

.ish__stage {
  position: absolute;
  inset: 0;
  pointer-events: none;
  transform-origin: 50% var(--ish-axis, 55%);
  /* 收起：整条甬道向轴线缩回去，由父级把 --ish-collapse 从 0 推到 1。
     父级还可以用 --ish-scale 放大窄屏上的甬道。 */
  transform: scale(calc(var(--ish-scale, 1) * (1 - var(--ish-collapse, 0) * 0.5)));
  opacity: calc(1 - var(--ish-collapse, 0) * 0.85);
  will-change: transform, opacity;
}

.ish__world {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
}

.ish__card {
  position: absolute;
  overflow: hidden;
  background: #f2f2ee;
  box-shadow:
    0 30px 80px -40px rgba(17, 24, 39, 0.35),
    0 0 0 1px rgba(17, 24, 39, 0.06);
}

.ish__img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
