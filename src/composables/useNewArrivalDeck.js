import { onBeforeUnmount, onMounted, ref } from 'vue'

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value))

/**
 * 新品上市的折叠滚动场景
 * ------------------------------------------------------------------
 * 桌面端每一行新品都是 sticky 的“纸页”，下一行向上滑过来盖住上一行：
 * - activeIndex   当前最靠上的新品
 * - rowOpacity    上一行被盖住时逐渐变淡，形成折页的层次
 *
 * 移动端不做 sticky，所有行按普通文档流排列，只保留 IntersectionObserver 入场。
 */
export function useNewArrivalDeck(deckRef, count) {
  const activeIndex = ref(0)
  const rowOpacity = ref(Array.from({ length: count }, () => 1))

  const STICKY_TOP = 69

  let frame = 0
  let observer = null
  let mediaQuery = null

  const getRows = () =>
    deckRef.value ? Array.from(deckRef.value.querySelectorAll('.new-row')) : []

  function render() {
    frame = 0
    const deck = deckRef.value
    if (!deck) return

    const rows = getRows()
    if (!rows.length) return

    const isDesktop = window.matchMedia('(min-width: 1280px)').matches

    if (!isDesktop) {
      if (activeIndex.value !== 0) activeIndex.value = 0
      if (rowOpacity.value.some((value) => value !== 1)) {
        rowOpacity.value = rows.map(() => 1)
      }
      return
    }

    const rects = rows.map((row) => row.getBoundingClientRect())
    let nextActive = 0

    rects.forEach((rect, index) => {
      if (rect.top <= STICKY_TOP + 10) nextActive = index
    })

    if (activeIndex.value !== nextActive) activeIndex.value = nextActive

    const nextOpacity = rects.map((rect, index) => {
      const next = rects[index + 1]
      if (!next) return 1

      const height = rect.height || 1
      const covered = clamp(1 - (next.top - rect.top) / height)
      return 1 - covered * 0.68
    })

    const changed = nextOpacity.some(
      (value, index) => Math.abs(value - (rowOpacity.value[index] ?? 1)) > 0.008
    )
    if (changed) rowOpacity.value = nextOpacity
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(render)
  }

  function scrollToRow(index) {
    const deck = deckRef.value
    const rows = getRows()
    const row = rows[index]
    if (!deck || !row) return

    const top =
      deck.getBoundingClientRect().top + window.scrollY + row.offsetTop - STICKY_TOP

    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
  }

  function observeReveal() {
    if (typeof IntersectionObserver === 'undefined' || !deckRef.value) return

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-inview')
          observer?.unobserve(entry.target)
        })
      },
      { threshold: 0.14, rootMargin: '0px 0px -6% 0px' }
    )

    deckRef.value
      .querySelectorAll('[data-new-reveal]')
      .forEach((element) => observer.observe(element))
  }

  onMounted(() => {
    render()
    observeReveal()

    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    mediaQuery = window.matchMedia('(min-width: 1280px)')
    mediaQuery.addEventListener('change', schedule)
    document.fonts?.ready.then(schedule).catch(() => {})
  })

  onBeforeUnmount(() => {
    cancelAnimationFrame(frame)
    observer?.disconnect()
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    mediaQuery?.removeEventListener('change', schedule)
  })

  return { activeIndex, rowOpacity, scrollToRow }
}
