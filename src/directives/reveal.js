/**
 * v-reveal
 * 元素进入视口时加 .is-revealed，配合 CSS 做位移淡入与描边生长。
 * 通过 data-reveal-delay 或内联 --d 控制错峰。
 * 尊重 prefers-reduced-motion：直接判定为已显示。
 */
const REVEALED = 'is-revealed'

let observer = null

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  )
}

function getObserver() {
  if (observer) return observer

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add(REVEALED)
        observer.unobserve(entry.target)
      })
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }
  )

  return observer
}

export const reveal = {
  mounted(el) {
    el.classList.add('js-reveal')

    const delay = el.dataset.revealDelay
    if (delay) el.style.setProperty('--d', delay)

    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      el.classList.add(REVEALED)
      return
    }

    getObserver().observe(el)
  },
  unmounted(el) {
    if (!observer) return
    observer.unobserve(el)
    if (typeof el.classList?.remove === 'function') el.classList.remove(REVEALED)
  }
}
