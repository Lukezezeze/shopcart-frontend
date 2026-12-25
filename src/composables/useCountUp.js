/**
 * 数字滚动
 * 用于榜单 Hero 的行情摘要，进入视口时从 0 滚到目标值。
 */
import { onBeforeUnmount, ref } from 'vue'

export function useCountUp(target, { duration = 1400, decimals = 0 } = {}) {
  const value = ref(0)
  let rafId = 0
  let settleTimer = 0

  const easeOut = (t) => 1 - Math.pow(1 - t, 3)

  function start() {
    if (typeof window === 'undefined') {
      value.value = target
      return
    }

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      value.value = target
      return
    }

    cancelAnimationFrame(rafId)
    window.clearTimeout(settleTimer)
    const startedAt = performance.now()

    const tick = (now) => {
      const progress = Math.min((now - startedAt) / duration, 1)
      const next = target * easeOut(progress)
      value.value = Number(next.toFixed(decimals))
      if (progress < 1) {
        rafId = requestAnimationFrame(tick)
      } else {
        value.value = target
      }
    }

    rafId = requestAnimationFrame(tick)

    // 兜底：标签页不可见时 rAF 会被节流，超时后直接落到终值
    settleTimer = window.setTimeout(() => {
      cancelAnimationFrame(rafId)
      value.value = target
    }, duration + 250)
  }

  onBeforeUnmount(() => {
    cancelAnimationFrame(rafId)
    window.clearTimeout(settleTimer)
  })

  return { value, start }
}

/** 千分位格式化，保持等宽数字对齐 */
export function formatNumber(num, decimals = 0) {
  return Number(num).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  })
}
