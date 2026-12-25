<script setup>
/**
 * 墨迹标题
 *
 * 首屏的「热销榜单」四个字用干笔刷墨迹盖下来：地平线先画，字逐个盖章，
 * 一队手绘小家伙落在字上/字后，火苗、三明治、星星之类的涂鸦从上面飘下来。
 * 之后一直是活的：眼睛跟着指针转并眨眼，悬停字会晃，点角色会跳，点纸屑会炸开。
 *
 * 图形全部内联 SVG，墨迹质感由 SVG 滤镜生成，不引外部资源。
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { clamp, hash, layoutWord, lookAt, seatPoint, stepFloater, timeline } from '@/components/ui/doodleCrew'
import { ART, DOODLES } from './inkTitleArt'

const props = defineProps({
  text: { type: String, default: '热销榜单' },
  /** 飘多少张纸屑。 */
  doodleCount: { type: Number, default: 14 },
  interactive: { type: Boolean, default: true }
})

/** 字上住着的这几位：位置、朝向、体型都按字标算。 */
const CREW = [
  { kind: 'yeti', letter: 0, seat: 'front', offset: -0.32 },
  { kind: 'bird', letter: 1, seat: 'top', offset: 0.02, sink: 0.04 },
  { kind: 'mushroom', letter: 2, seat: 'front', offset: 0.12, scale: 0.95 },
  { kind: 'kid', letter: 3, seat: 'top', offset: -0.1, sink: 0.17 },
  { kind: 'ghost', letter: 2, seat: 'behind', offset: 0.36 },
  { kind: 'cat', letter: 3, seat: 'front', offset: 0.44, flip: true }
]

const DOODLE_KINDS = ['flame', 'sandwich', 'star', 'flame', 'heart', 'sandwich', 'bolt', 'sparkle']

const FONT_SIZE = 200
const FONT = '"Arial Black", "Inter Display", Inter, "Helvetica Neue", Helvetica, "PingFang SC", "Microsoft YaHei", sans-serif'

const isCjk = (c) => /[\u2e80-\u9fff\u3000-\u303f\uff00-\uffef]/.test(c)

const estimate = (word) => ({
  advances: Array.from(word).map(
    (c) => (c === ' ' ? 0.3 : isCjk(c) ? 1 : /[IJ1]/.test(c) ? 0.42 : /[MW]/.test(c) ? 0.98 : 0.76) * FONT_SIZE
  ),
  cap: 0.73 * FONT_SIZE
})

const measure = (word) => {
  if (typeof document === 'undefined') return null
  const ctx = document.createElement('canvas').getContext('2d')
  if (!ctx) return null
  ctx.font = '900 ' + FONT_SIZE + 'px ' + FONT
  const chars = Array.from(word)
  const advances = []
  let prev = 0
  for (let i = 0; i < chars.length; i++) {
    const wNow = ctx.measureText(chars.slice(0, i + 1).join('')).width
    advances.push(wNow - prev)
    prev = wNow
  }
  const m = ctx.measureText(word.replace(/\s/g, '') || 'H')
  const cap = m.actualBoundingBoxAscent > 0 ? m.actualBoundingBoxAscent : 0.73 * FONT_SIZE
  return { advances, cap }
}

const uid = 'ink' + Math.random().toString(36).slice(2, 8)
const rootEl = ref(null)
const svgEl = ref(null)
const layerRef = ref(null)
const doodleEls = ref([])

const chars = computed(() => Array.from(props.text))
const metrics = ref(estimate(props.text))
const layout = computed(() => layoutWord(metrics.value.advances, -0.02, FONT_SIZE))
const cap = computed(() => metrics.value.cap)
const hatchUrl = computed(() => 'url(#' + uid + '-hatch)')

const placed = computed(() =>
  CREW.map((m, i) => {
    const art = ART[m.kind]
    if (!art || !chars.value.length) return null
    const li = clamp(Math.floor(m.letter) || 0, 0, chars.value.length - 1)
    const scale = (cap.value / 144) * art.k * (m.scale ?? 1)
    const seat = m.seat || art.seat
    const p = seatPoint(seat, layout.value.x[li], layout.value.w[li], cap.value, m.offset ?? 0, scale)
    return { i, m, art, seat, scale, x: p.x, y: p.y + (m.sink ?? 0) * cap.value, flip: m.flip ? -1 : 1 }
  }).filter(Boolean)
)

const behind = computed(() => placed.value.filter((p) => p.seat === 'behind'))
const others = computed(() => placed.value.filter((p) => p.seat !== 'behind'))

const view = computed(() => {
  let l = 0
  let r = layout.value.width
  let t = -cap.value
  let b = 30
  for (const p of placed.value) {
    const bx = p.flip > 0 ? [p.art.box.l, p.art.box.r] : [-p.art.box.r, -p.art.box.l]
    l = Math.min(l, p.x + bx[0] * p.scale)
    r = Math.max(r, p.x + bx[1] * p.scale)
    t = Math.min(t, p.y + p.art.box.t * p.scale)
    b = Math.max(b, p.y + p.art.box.b * p.scale)
  }
  const pad = 18
  return { x: l - pad, y: t - pad, w: r - l + pad * 2, h: b - t + pad * 2 }
})

const viewBox = computed(
  () =>
    view.value.x.toFixed(1) + ' ' + view.value.y.toFixed(1) + ' ' + view.value.w.toFixed(1) + ' ' + view.value.h.toFixed(1)
)

const tl = computed(() => timeline(chars.value.length, placed.value.length, 0, 0))

const ground = computed(() => {
  const x0 = view.value.x + 6
  const x1 = view.value.x + view.value.w - 6
  let d = 'M' + x0.toFixed(1) + ' 6'
  const n = 14
  for (let k = 1; k <= n; k++) {
    const x = x0 + ((x1 - x0) * k) / n
    d +=
      ' Q' +
      (x - (x1 - x0) / n / 2).toFixed(1) +
      ' ' +
      (6 + (hash(k * 3.1) - 0.5) * 5).toFixed(1) +
      ' ' +
      x.toFixed(1) +
      ' ' +
      (6 + (hash(k * 7.7) - 0.5) * 2).toFixed(1)
  }
  let tufts = ''
  for (let k = 0; k < 18; k++) {
    const x = x0 + 20 + hash(k * 11.3) * (x1 - x0 - 40)
    const s = 0.7 + hash(k * 5.9) * 0.6
    tufts +=
      'M' + x.toFixed(1) + ' 6 l' + (2 * s).toFixed(1) + ' ' + (-9 * s).toFixed(1) +
      ' M' + (x + 3 * s).toFixed(1) + ' 6 l' + (1 * s).toFixed(1) + ' ' + (-12 * s).toFixed(1) +
      ' M' + (x + 6 * s).toFixed(1) + ' 6 l' + (-1 * s).toFixed(1) + ' ' + (-7 * s).toFixed(1) + ' '
  }
  const pebbles = Array.from({ length: 8 }, (_, k) => ({
    x: x0 + 40 + hash(k * 17.1) * (x1 - x0 - 80),
    y: 14 + hash(k * 2.3) * 8,
    r: 2 + hash(k * 9.4) * 2.6
  }))
  return { d, tufts, pebbles }
})

const dustPath = (i) => {
  const x = layout.value.x[i]
  const w = layout.value.w[i]
  return 'M' + (x - 6) + ' -6 l-16 -6 M' + (x - 4) + ' -16 l-12 -12 M' + (x + w + 6) + ' -6 l16 -6 M' + (x + w + 4) + ' -16 l12 -12'
}

const memberTransform = (p) =>
  'translate(' + p.x.toFixed(2) + ' ' + p.y.toFixed(2) + ') scale(' + (p.scale * p.flip).toFixed(4) + ' ' + p.scale.toFixed(4) + ')'

const doodleList = computed(() =>
  Array.from({ length: props.doodleCount }, (_, k) => ({
    kind: DOODLE_KINDS[k % DOODLE_KINDS.length],
    size: 20 + hash(k * 4.7) * 12
  }))
)

/* ------------------------------------------------------------------ 状态 */

const play = ref(false)
const reduced = ref(false)
const hopping = ref(-1)

const sim = { floaters: [], w: 0, h: 0, px: NaN, py: NaN, cx: NaN, cy: NaN, inside: false, seed: 1 }
const eyeRefs = {}
let raf = 0
let hopTimer = 0

const setEye = (i, e, kind, el) => {
  const row = (eyeRefs[i] ||= [])
  row[e] = { ...(row[e] || { blink: null, pupil: null }), [kind]: el }
}

const paintDoodles = () => {
  const k = clamp(sim.w / 900, 0.45, 1)
  for (let i = 0; i < sim.floaters.length; i++) {
    const el = doodleEls.value[i]
    const f = sim.floaters[i]
    if (!el || !f) continue
    let sc = k
    let op = 1
    if (f.pop > 0) {
      const age = 1.4 - f.pop
      sc = k * (1 + Math.min(1, age / 0.3) * 0.7)
      op = Math.max(0, 1 - age / 0.3)
    }
    el.style.transform =
      'translate3d(' + f.x.toFixed(1) + 'px,' + f.y.toFixed(1) + 'px,0) rotate(' + f.rot.toFixed(1) + 'deg) scale(' + sc.toFixed(3) + ')'
    el.style.opacity = String(op)
  }
}

const layoutDoodles = () => {
  const el = rootEl.value
  if (!el) return
  const r = el.getBoundingClientRect()
  const ow = sim.w
  const oh = sim.h
  sim.w = r.width
  sim.h = r.height
  if (sim.floaters.length !== doodleList.value.length || !ow) {
    sim.floaters = doodleList.value.map((_, k) => ({
      x: (0.04 + 0.92 * ((k + hash(k * 9.1) * 0.8) / Math.max(1, doodleList.value.length))) * r.width,
      y: (0.05 + hash(k * 3.3) * 0.5) * r.height,
      vx: 0,
      vy: 0,
      rot: (hash(k * 1.7) - 0.5) * 50,
      vr: (hash(k * 6.1) - 0.5) * 30,
      fall: 8 + hash(k * 2.9) * 14,
      phase: hash(k * 8.3) * Math.PI * 2,
      pop: 0
    }))
  } else if (ow && oh) {
    for (const f of sim.floaters) {
      f.x *= r.width / ow
      f.y *= r.height / oh
    }
  }
  paintDoodles()
}

const hop = (i) => {
  if (!props.interactive) return
  hopping.value = -1
  requestAnimationFrame(() => (hopping.value = i))
  window.clearTimeout(hopTimer)
  hopTimer = window.setTimeout(() => (hopping.value = -1), 700)
}

const popDoodle = (k) => {
  if (!props.interactive) return
  const f = sim.floaters[k]
  if (f && f.pop <= 0) {
    f.pop = 1.4
    paintDoodles()
  }
}

const onPointerMove = (e) => {
  const r = rootEl.value?.getBoundingClientRect()
  if (!r) return
  sim.cx = e.clientX
  sim.cy = e.clientY
  sim.px = e.clientX - r.left
  sim.py = e.clientY - r.top
  sim.inside = true
}

const onPointerLeave = () => {
  sim.inside = false
}

let resizeObserver = null

onMounted(() => {
  reduced.value = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

  const run = () => {
    const m = measure(props.text)
    if (m) metrics.value = m
  }
  run()
  document.fonts?.ready.then(run).catch(() => {})

  layoutDoodles()
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => layoutDoodles())
    resizeObserver.observe(rootEl.value)
  }

  play.value = true

  let last = performance.now()
  let boilAt = 0
  let boil = 0
  const rand = () => {
    sim.seed = (sim.seed * 16807) % 2147483647
    return sim.seed / 2147483647
  }
  const svgPoint = (svg, cx, cy) => {
    const m = svg.getScreenCTM()
    if (!m) return null
    const inv = m.inverse()
    return { x: inv.a * cx + inv.c * cy + inv.e, y: inv.b * cx + inv.d * cy + inv.f }
  }
  const gaze = []

  const tick = (now) => {
    raf = requestAnimationFrame(tick)
    if (document.hidden) {
      last = now
      return
    }
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    const t = now / 1000
    const svg = svgEl.value
    const list = placed.value

    let target = null
    if (svg && sim.inside && props.interactive) target = svgPoint(svg, sim.cx, sim.cy)

    for (let c = 0; c < list.length; c++) {
      const p = list[c]
      const g = gaze[c] || (gaze[c] = { tx: 0, ty: 0, next: 0, blinkAt: t + 1 + hash(c * 3.7) * 3, blink: 0 })
      if (!target && t > g.next) {
        const other = list[(c + 1 + Math.floor(rand() * Math.max(1, list.length - 1))) % list.length]
        if (other && rand() < 0.45) {
          g.tx = other.x
          g.ty = other.y - 60 * other.scale
        } else {
          g.tx = p.x + (rand() - 0.5) * 900
          g.ty = p.y - 80 * p.scale + (rand() - 0.5) * 500
        }
        g.next = t + 1.4 + rand() * 2.6
      }
      if (t > g.blinkAt) {
        g.blink = 0.16
        g.blinkAt = t + 2.2 + rand() * 4
      }
      g.blink = Math.max(0, g.blink - dt)
      const lid = g.blink > 0 ? 0.12 + (Math.abs(g.blink - 0.08) / 0.08) * 0.88 : 1
      const eyes = eyeRefs[c] || []
      for (let e = 0; e < p.art.eyes.length; e++) {
        const eye = p.art.eyes[e]
        const ex = p.x + eye.x * p.scale * p.flip
        const ey = p.y + eye.y * p.scale
        const o = lookAt(ex, ey, target ? target.x : g.tx, target ? target.y : g.ty, eye.max, 200)
        const ref = eyes[e]
        if (!ref) continue
        const prev = g['_o' + e] || (g['_o' + e] = { x: 0, y: 0 })
        const ease = Math.min(1, dt * (target ? 14 : 6))
        const nx = prev.x + (o.x * p.flip - prev.x) * ease
        const ny = prev.y + (o.y - prev.y) * ease
        g['_o' + e] = { x: nx, y: ny }
        if (ref.pupil) ref.pupil.setAttribute('transform', 'translate(' + nx.toFixed(2) + ' ' + ny.toFixed(2) + ')')
        if (ref.blink) ref.blink.setAttribute('transform', 'translate(0 ' + (eye.y * (1 - lid)).toFixed(2) + ') scale(1 ' + lid.toFixed(3) + ')')
      }
    }

    if (sim.floaters.length) {
      const px = sim.inside && props.interactive ? sim.px : NaN
      const py = sim.inside && props.interactive ? sim.py : NaN
      if (!reduced.value) for (const f of sim.floaters) stepFloater(f, dt, t, sim.w, sim.h, px, py, 90, rand)
      paintDoodles()
    }

    if (!reduced.value && now - boilAt > 125) {
      boilAt = now
      boil = (boil + 1) % 3
      if (layerRef.value) layerRef.value.setAttribute('filter', 'url(#' + uid + '-boil' + boil + ')')
    }
  }
  raf = requestAnimationFrame(tick)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  window.clearTimeout(hopTimer)
  resizeObserver?.disconnect()
})
</script>

<template>
  <h1 class="ink-title">
    <span class="ink-title__sr">{{ text }}</span>

    <span ref="rootEl" class="ink-title__stage" @pointermove="onPointerMove" @pointerleave="onPointerLeave">
    <svg
      ref="svgEl"
      class="ink-title__svg"
      :viewBox="viewBox"
      preserveAspectRatio="xMinYMax meet"
      aria-hidden="true"
      role="presentation"
    >
      <defs>
        <pattern :id="uid + '-hatch'" width="4.6" height="4.6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <line x1="0" y1="0" x2="0" y2="4.6" style="stroke: var(--ink-title-color, #0d0d0d)" stroke-width="1.25" />
        </pattern>
        <filter v-for="k in 3" :key="k" :id="uid + '-boil' + (k - 1)" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" :seed="(k - 1) * 7 + 3" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter :id="uid + '-ink'" x="-4%" y="-6%" width="108%" height="112%">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="11" result="edge" />
          <feDisplacementMap in="SourceGraphic" in2="edge" scale="4" xChannelSelector="R" yChannelSelector="G" result="rough" />
          <feTurbulence type="fractalNoise" baseFrequency="0.018 0.32" numOctaves="2" seed="4" result="streak" />
          <feColorMatrix in="streak" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -16 2.6" result="streakA" />
          <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="1" seed="9" result="speck" />
          <feColorMatrix in="speck" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -24 3.8" result="speckA" />
          <feComposite in="streakA" in2="speckA" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="holes" />
          <feComposite in="rough" in2="holes" operator="out" />
        </filter>
      </defs>

      <g ref="layerRef">
        <g class="ink-ground">
          <path class="ink-ground__line ink-draw" pathLength="1" :d="ground.d" :style="{ '--d': tl.ground + 'ms' }" />
          <path class="ink-ground__tufts ink-fade" :d="ground.tufts" :style="{ '--d': tl.ground + 420 + 'ms' }" />
          <ellipse
            v-for="(pb, k) in ground.pebbles"
            :key="k"
            class="ink-pebble ink-fade"
            :cx="pb.x"
            :cy="pb.y"
            :rx="pb.r * 1.5"
            :ry="pb.r"
            :style="{ '--d': tl.ground + 520 + 'ms' }"
          />
        </g>

        <g v-for="p in behind" :key="'b' + p.i" :transform="memberTransform(p)">
          <g class="ink-arrive" :class="'ink-arrive-' + p.seat" :style="{ '--d': tl.member(p.i) + 'ms' }">
            <g class="ink-hopper" :class="{ 'is-hop': hopping === p.i }">
              <g class="ink-art" :class="p.art.idle">
                <g v-html="p.art.body(hatchUrl)"></g>
                <g v-for="(eye, e) in p.art.eyes" :key="e" :ref="(el) => setEye(p.i, e, 'blink', el)">
                  <circle v-if="eye.r > 0" :cx="eye.x" :cy="eye.y" :r="eye.r" />
                  <g :ref="(el) => setEye(p.i, e, 'pupil', el)">
                    <circle class="k" :cx="eye.x" :cy="eye.y" :r="eye.pupil" />
                    <circle class="ink-glint" :cx="eye.x + eye.pupil * 0.35" :cy="eye.y - eye.pupil * 0.4" :r="eye.pupil * 0.32" />
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>

      <template v-for="(c, i) in chars" :key="i">
        <g
          v-if="c !== ' '"
          class="ink-letter"
          :style="{ '--d': tl.letter(i) + 'ms', '--r': ((hash(i * 2.3) - 0.5) * 9).toFixed(2) + 'deg' }"
        >
          <g class="ink-glyph">
            <text :x="layout.x[i]" :y="0" :font-size="FONT_SIZE" :font-weight="900" :style="{ fontFamily: FONT }" :filter="'url(#' + uid + '-ink)'">
              {{ c }}
            </text>
          </g>
          <path class="ink-dust" :d="dustPath(i)" />
        </g>
      </template>

      <g>
        <g v-for="p in behind" :key="'bf' + p.i" :transform="memberTransform(p)">
          <g class="ink-arrive" :class="'ink-arrive-' + p.seat" :style="{ '--d': tl.member(p.i) + 'ms' }">
            <g class="ink-hopper" :class="{ 'is-hop': hopping === p.i }">
              <g class="ink-art">
                <g v-html="p.art.front ? p.art.front() : ''"></g>
              </g>
            </g>
          </g>
        </g>

        <g v-for="p in others" :key="'o' + p.i" :transform="memberTransform(p)">
          <g class="ink-arrive" :class="'ink-arrive-' + p.seat" :style="{ '--d': tl.member(p.i) + 'ms' }">
            <g class="ink-hopper" :class="{ 'is-hop': hopping === p.i }">
              <g class="ink-art" :class="p.art.idle">
                <g v-html="p.art.body(hatchUrl)"></g>
                <g v-for="(eye, e) in p.art.eyes" :key="e" :ref="(el) => setEye(p.i, e, 'blink', el)">
                  <circle v-if="eye.r > 0" :cx="eye.x" :cy="eye.y" :r="eye.r" />
                  <g :ref="(el) => setEye(p.i, e, 'pupil', el)">
                    <circle class="k" :cx="eye.x" :cy="eye.y" :r="eye.pupil" />
                    <circle class="ink-glint" :cx="eye.x + eye.pupil * 0.35" :cy="eye.y - eye.pupil * 0.4" :r="eye.pupil * 0.32" />
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>

      <template v-if="interactive">
        <rect
          v-for="p in placed"
          :key="'hit' + p.i"
          class="ink-hit"
          :x="p.x + (p.flip > 0 ? p.art.box.l : -p.art.box.r) * p.scale"
          :y="p.y + p.art.box.t * p.scale"
          :width="((p.flip > 0 ? p.art.box.r : -p.art.box.l) - (p.flip > 0 ? p.art.box.l : -p.art.box.r)) * p.scale"
          :height="((p.seat === 'behind' ? -30 : p.art.box.b) - p.art.box.t) * p.scale"
          rx="12"
          role="button"
          tabindex="0"
          :aria-label="'和' + p.m.kind + '打招呼'"
          @click="hop(p.i)"
          @keydown.enter.prevent="hop(p.i)"
          @keydown.space.prevent="hop(p.i)"
        />
      </template>
    </svg>

    <span class="ink-title__doodles" aria-hidden="true">
      <div
        v-for="(d, k) in doodleList"
        :key="k"
        ref="doodleEls"
        class="ink-doodle"
        :style="{ width: d.size + 'px', height: d.size + 'px', marginLeft: -d.size / 2 + 'px', marginTop: -d.size / 2 + 'px' }"
        @pointerdown="popDoodle(k)"
      >
        <span class="ink-doodle__in" :style="{ '--d': tl.doodles + k * 60 + 'ms' }">
          <svg viewBox="-16 -16 32 32" :width="d.size" :height="d.size" v-html="DOODLES[d.kind] || ''"></svg>
        </span>
      </div>
    </span>
    </span>
  </h1>
</template>

<style>
.ink-title {
  --ink-title-color: #0d0d0d;
  --ink-title-accent: #ff6b2c;

  position: relative;
  width: 100%;
  max-width: 900px;
  /* 高度跟着视口收放：留够下方药丸区的空间，短屏上字小一点但药丸还在 */
  height: clamp(180px, calc(100vh - 620px), 285px);
  height: clamp(180px, calc(100svh - 620px), 285px);
  margin: 0;
  color: var(--ink-title-color);
  line-height: 1;
}

.ink-title__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

.ink-title__stage {
  position: relative;
  display: inline-block;
  height: 100%;
  vertical-align: top;
}

.ink-title__svg {
  display: block;
  width: auto;
  height: 100%;
  max-width: 100%;
  overflow: visible;
  user-select: none;
  -webkit-user-select: none;
}

.ink-title__svg text {
  fill: var(--ink-title-color);
}

.ink-art {
  fill: #fff;
  stroke: var(--ink-title-color);
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.ink-art .n {
  fill: none;
}
.ink-art .k {
  fill: var(--ink-title-color);
}
.ink-art .a {
  fill: var(--ink-title-accent);
}
.ink-art .o {
  fill: #ff9f1c;
}
.ink-art .r {
  fill: #ff4d4d;
}
.ink-art .thin {
  stroke-width: 1.5;
}
.ink-art .thick {
  stroke-width: 3.4;
}
.ink-art .ink-glint {
  fill: #fff;
  stroke: none;
}
.ink-art .ink-shadow {
  fill: var(--ink-title-color);
  stroke: none;
  opacity: 0.14;
}

.ink-ground__line {
  fill: none;
  stroke: var(--ink-title-color);
  stroke-width: 2.4;
  stroke-linecap: round;
}
.ink-ground__tufts {
  fill: none;
  stroke: var(--ink-title-color);
  stroke-width: 1.8;
}
.ink-pebble {
  fill: #fff;
  stroke: var(--ink-title-color);
  stroke-width: 1.6;
}

.ink-dust {
  fill: none;
  stroke: var(--ink-title-color);
  stroke-width: 3;
  stroke-linecap: round;
  opacity: 0;
}

.ink-hit {
  fill: transparent;
  stroke: none;
  cursor: pointer;
  outline: none;
}
.ink-hit:focus-visible {
  stroke: var(--ink-title-color);
  stroke-width: 2.5;
  stroke-dasharray: 6 6;
}

.ink-glyph {
  transform-box: fill-box;
  transform-origin: 50% 100%;
}
.ink-glyph:hover {
  animation: ink-jiggle 0.6s cubic-bezier(0.3, 1.5, 0.5, 1);
}

.ink-art.ink-bob {
  animation: ink-bob 3.2s ease-in-out infinite;
}
.ink-art.ink-sway {
  transform-box: fill-box;
  transform-origin: 50% 100%;
  animation: ink-swing 4s ease-in-out infinite;
}
.ink-art.ink-peck {
  transform-box: fill-box;
  transform-origin: 50% 100%;
  animation: ink-peck 5.5s ease-in-out infinite;
}
.ink-tail {
  transform-box: fill-box;
  transform-origin: 0% 100%;
  animation: ink-tail 2.8s ease-in-out infinite;
}

.ink-hopper,
.ink-arrive,
.ink-letter {
  transform-box: fill-box;
  transform-origin: 50% 100%;
}

.ink-hopper.is-hop {
  animation: ink-hop 0.62s cubic-bezier(0.3, 0.7, 0.4, 1);
}

.ink-letter {
  animation: ink-stamp 0.62s cubic-bezier(0.2, 0.8, 0.25, 1.15) var(--d) both;
}
.ink-dust {
  animation: ink-dust 0.5s ease-out calc(var(--d) + 0.22s) both;
}
.ink-draw {
  stroke-dasharray: 1;
  animation: ink-draw 1.1s cubic-bezier(0.6, 0, 0.3, 1) var(--d) both;
}
.ink-fade {
  animation: ink-fade 0.6s ease-out var(--d) both;
}
.ink-arrive-front {
  animation: ink-rise-up 0.75s cubic-bezier(0.3, 1.5, 0.5, 1) var(--d) both;
}
.ink-arrive-top {
  animation: ink-plop 0.8s cubic-bezier(0.3, 0.9, 0.4, 1) var(--d) both;
}
.ink-arrive-behind {
  animation: ink-peek 0.9s cubic-bezier(0.3, 1.4, 0.5, 1) var(--d) both;
}

.ink-title__doodles {
  position: absolute;
  inset: 0;
  display: block;
  overflow: hidden;
  pointer-events: none;
}

.ink-doodle {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: auto;
  cursor: pointer;
  will-change: transform;
  touch-action: manipulation;
}

.ink-doodle__in {
  display: block;
  width: 100%;
  height: 100%;
  animation: ink-fade 0.6s ease-out var(--d) both;
}

.ink-doodle svg {
  display: block;
  width: 100%;
  height: 100%;
  stroke: var(--ink-title-color);
  stroke-width: 1.9;
  stroke-linejoin: round;
  stroke-linecap: round;
  filter: drop-shadow(2px 2px 0 rgba(13, 13, 13, 0.14));
}

.ink-paperfill {
  fill: #fff;
}

@keyframes ink-stamp {
  0% {
    opacity: 0;
    transform: translateY(-34%) scale(1.28) rotate(var(--r));
  }
  55% {
    opacity: 1;
    transform: translateY(2%) scale(0.95, 1.05) rotate(0deg);
  }
  75% {
    transform: translateY(0) scale(1.04, 0.95);
  }
  100% {
    opacity: 1;
    transform: none;
  }
}
@keyframes ink-dust {
  0% {
    opacity: 0;
    stroke-dasharray: 0 40;
  }
  30% {
    opacity: 0.9;
  }
  100% {
    opacity: 0;
    stroke-dasharray: 14 40;
    stroke-dashoffset: -16;
  }
}
@keyframes ink-draw {
  to {
    stroke-dashoffset: 0;
  }
}
@keyframes ink-fade {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@keyframes ink-rise-up {
  0% {
    opacity: 0;
    transform: translateY(30%) scale(0.7, 0.3);
  }
  45% {
    opacity: 1;
    transform: translateY(-8%) scale(0.92, 1.12);
  }
  70% {
    transform: translateY(0) scale(1.08, 0.92);
  }
  100% {
    opacity: 1;
    transform: none;
  }
}
@keyframes ink-plop {
  0% {
    opacity: 0;
    transform: translateY(-90%);
  }
  50% {
    opacity: 1;
    transform: translateY(0) scale(1.1, 0.86);
  }
  68% {
    transform: translateY(-10%) scale(0.96, 1.04);
  }
  84% {
    transform: translateY(0) scale(1.03, 0.97);
  }
  100% {
    opacity: 1;
    transform: none;
  }
}
@keyframes ink-peek {
  0% {
    opacity: 0;
    transform: translateY(55%);
  }
  60% {
    opacity: 1;
    transform: translateY(-6%);
  }
  100% {
    opacity: 1;
    transform: none;
  }
}
@keyframes ink-jiggle {
  0% {
    transform: none;
  }
  25% {
    transform: rotate(-4deg) scale(1.03, 0.97);
  }
  50% {
    transform: rotate(3deg) translateY(-3%);
  }
  75% {
    transform: rotate(-1.5deg);
  }
  100% {
    transform: none;
  }
}
@keyframes ink-hop {
  0% {
    transform: none;
  }
  18% {
    transform: scale(1.12, 0.84);
  }
  45% {
    transform: translateY(-28%) scale(0.94, 1.08);
  }
  72% {
    transform: translateY(0) scale(1.1, 0.88);
  }
  86% {
    transform: scale(0.97, 1.03);
  }
  100% {
    transform: none;
  }
}
@keyframes ink-bob {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-5px);
  }
}
@keyframes ink-swing {
  0%,
  100% {
    transform: rotate(-2deg);
  }
  50% {
    transform: rotate(2.5deg);
  }
}
@keyframes ink-peck {
  0%,
  62%,
  100% {
    transform: none;
  }
  66% {
    transform: rotate(14deg) translateY(2px);
  }
  70% {
    transform: none;
  }
  74% {
    transform: rotate(12deg) translateY(2px);
  }
  78% {
    transform: none;
  }
}
@keyframes ink-tail {
  0%,
  100% {
    transform: rotate(0deg);
  }
  50% {
    transform: rotate(-12deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ink-title *,
  .ink-title *::before,
  .ink-title *::after {
    animation: none !important;
    transition: none !important;
  }
  .ink-letter,
  .ink-arrive,
  .ink-fade,
  .ink-doodle__in {
    opacity: 1 !important;
  }
  .ink-draw {
    stroke-dashoffset: 0 !important;
  }
  .ink-dust {
    opacity: 0 !important;
  }
}


/* 小屏上纸屑减半，别把字盖住 */
@media (max-width: 640px) {
  .ink-doodle:nth-child(2n) {
    display: none;
  }
}
</style>

/* 小屏上纸屑减半，别把字盖住 */
@media (max-width: 640px) {
  .ink-doodle:nth-child(2n) {
    display: none;
  }
}
