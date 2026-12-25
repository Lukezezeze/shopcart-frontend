import { onBeforeUnmount, onMounted } from 'vue'

const clamp = (value) => Math.min(1, Math.max(0, value))

/**
 * 首屏收起进度
 * ------------------------------------------------------------------
 * 把“首屏滚出视口”的进度写进 --new-fold（0 → 1），只动 CSS 变量，
 * 不触发 Vue 重新渲染。桌面端首屏高度是一屏，收起行程取首屏高度的
 * 80%，这样下一段折页盖上来时首屏刚好退到边缘；窄屏同理。
 *
 * prefers-reduced-motion 下不写变量，CSS 会关掉收起位移与入场动画。
 *
 * 这里直接在 scroll 回调里量、写，不套 requestAnimationFrame：
 * 浏览器本来就会把 scroll 合并到每帧一次，而 rAF 在后台标签页 /
 * 无头浏览器里会被节流，变量会停在旧值上。
 */
export function useHeroFold(stageRef, heroRef) {
  let reduceMotion = null
  let stickyTop = 0

  function readStickyTop() {
    const hero = heroRef.value
    if (!hero) return
    const value = Number.parseFloat(getComputedStyle(hero).top)
    stickyTop = Number.isFinite(value) ? value : 0
  }

  function write(fold) {
    const hero = heroRef.value
    if (!hero) return
    hero.style.setProperty('--new-fold', fold.toFixed(4))
  }

  function measure() {
    const stage = stageRef.value
    const hero = heroRef.value
    if (!stage || !hero) return

    if (reduceMotion?.matches) {
      write(0)
      return
    }

    const stageRange = stage.offsetHeight - hero.offsetHeight
    const range = stageRange > 1 ? stageRange : Math.round(hero.offsetHeight * 0.8)
    // stickyTop 是导航高度：首屏从导航下方开始，收起也从那里起算。
    const raw = clamp((stickyTop - stage.getBoundingClientRect().top) / range)
    // smoothstep：起手和收尾都更柔和，中段才是主要位移。
    write(raw * raw * (3 - 2 * raw))
  }

  onMounted(() => {
    reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    reduceMotion.addEventListener('change', measure)

    readStickyTop()
    measure()
    window.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', onResize)
    window.addEventListener('orientationchange', onResize)
    document.fonts?.ready.then(measure).catch(() => {})
  })

  function onResize() {
    readStickyTop()
    measure()
  }

  onBeforeUnmount(() => {
    window.removeEventListener('scroll', measure)
    window.removeEventListener('resize', onResize)
    window.removeEventListener('orientationchange', onResize)
    reduceMotion?.removeEventListener('change', measure)
  })
}
