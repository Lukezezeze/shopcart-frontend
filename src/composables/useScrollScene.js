import { nextTick, onBeforeUnmount, onMounted, watch } from 'vue'

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value))

/**
 * 品牌页的滚动场景：
 * - [data-parallax]          根据元素在视口中的位置做轻微视差位移
 * - [data-fill-text]         按滚动进度逐个点亮 .brand-char 字符
 * - [data-horizontal]        纵向滚动驱动内部 [data-horizontal-track] 横向位移
 *
 * 全部合并到同一个 rAF 中，避免多个 scroll 监听互相抢帧。
 */
export function useScrollScene(rootRef, key) {
  let frame = 0
  let parallaxItems = []
  let fillItems = []
  let horizontalItems = []
  let revealItems = []

  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  function applyFill(item, progress) {
    if (!item.chars.length) return

    const count = Math.round(progress * item.chars.length)
    if (count === item.lastCount) return

    item.lastCount = count
    item.chars.forEach((char, index) => char.classList.toggle('is-on', index < count))
  }

  function collect() {
    const root = rootRef.value
    if (!root) return

    parallaxItems = Array.from(root.querySelectorAll('[data-parallax]'))
    fillItems = Array.from(root.querySelectorAll('[data-fill-text]')).map((el) => ({
      el,
      chars: Array.from(el.querySelectorAll('.brand-char')),
      lastCount: -1
    }))
    revealItems = Array.from(root.querySelectorAll('[data-reveal]'))
    horizontalItems = Array.from(root.querySelectorAll('[data-horizontal]')).map((section) => ({
      section,
      track: section.querySelector('[data-horizontal-track]')
    }))
  }

  function render() {
    frame = 0
    if (!rootRef.value) return

    const vh = window.innerHeight

    // 用滚动位置驱动入场，比 IntersectionObserver 更可控：
    // 被 clip-path 裁切的元素也不会因为「不可见」而永远不触发。
    revealItems.forEach((el) => {
      if (el.classList.contains('is-visible')) return
      const rect = el.getBoundingClientRect()
      if (rect.top < vh * 0.92 && rect.bottom > 0) {
        el.classList.add('is-visible')
      }
    })

    if (reduceMotion()) {
      revealItems.forEach((el) => el.classList.add('is-visible'))
      fillItems.forEach((item) => applyFill(item, 1))
      return
    }

    parallaxItems.forEach((el) => {
      const rect = el.getBoundingClientRect()
      if (rect.bottom < -vh * 0.2 || rect.top > vh * 1.2) return

      const speed = Number(el.dataset.speed || 0.08)
      const scale = Number(el.dataset.parallaxScale || 1)
      const offset = (rect.top + rect.height / 2 - vh / 2) * speed
      el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0) scale(${scale})`
    })

    fillItems.forEach((item) => {
      const rect = item.el.getBoundingClientRect()
      const progress = clamp((vh * 0.8 - rect.top) / (vh * 0.6))
      applyFill(item, progress)
    })

    const canPin = window.innerWidth >= 1024

    horizontalItems.forEach(({ section, track }) => {
      if (!track) return

      if (!canPin) {
        section.style.height = ''
        track.style.transform = ''
        return
      }

      const maxX = Math.max(track.scrollWidth - window.innerWidth + 64, 0)
      const targetHeight = Math.round(vh + maxX)

      // 让板块高度正好等于「一屏 + 横向可滚动距离」，
      // 这样纵向滚动与横向位移 1:1，不会出现空滚。
      if (Math.abs(section.offsetHeight - targetHeight) > 2) {
        section.style.height = `${targetHeight}px`
      }

      const rect = section.getBoundingClientRect()
      const scrollable = targetHeight - vh
      const progress = scrollable > 0 ? clamp(-rect.top / scrollable) : 0
      track.style.transform = `translate3d(${(-progress * maxX).toFixed(2)}px, 0, 0)`
    })
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(render)
  }

  function refresh() {
    collect()
    render()
  }

  function onResize() {
    refresh()
  }

  onMounted(() => {
    refresh()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', onResize)
    document.fonts?.ready.then(() => refresh()).catch(() => {})
  })

  if (key) {
    watch(key, () => nextTick(refresh))
  }

  onBeforeUnmount(() => {
    cancelAnimationFrame(frame)
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', onResize)
  })
}
