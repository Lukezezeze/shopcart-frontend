<script setup>
/**
 * 药丸掉落区
 *
 * 放在首屏标题下方，用 Matter.js 做真正的碰撞：商品做成胶囊标签，
 * 从上方落下、互相撞、堆在地板上，还能按住拖起来扔。
 * 只是首屏展示层，不改动下面真正的商品列表与任何商品结构。
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  items: { type: Array, default: () => [] }
})

const pills = computed(() => props.items.slice(0, 10))
const boardRef = ref(null)
const elements = []

let Matter = null
let engine = null
let bodies = []
let raf = 0
let acc = 0
let lastFrame = 0
let drag = null
let reduced = false
let lastSize = { w: 0, h: 0 }
let resizeTimer = 0
let observer = null
let matterPromise = null

function setPill(el, index) {
  if (el) elements[index] = el
}

function toneOf(item, index) {
  // 三种底色：白（默认）/ 橙 / 浅红，第 1 名固定用橙色强调
  if (item.rank === 1) return 'is-orange'
  const cycle = index % 4
  if (cycle === 1) return 'is-red'
  if (cycle === 3) return 'is-orange'
  return ''
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

function loadMatter() {
  if (window.Matter) return Promise.resolve(window.Matter)
  if (matterPromise) return matterPromise

  matterPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = `${import.meta.env.BASE_URL}vendor/matter.min.js`
    script.async = true
    script.onload = () => {
      if (window.Matter) resolve(window.Matter)
      else reject(new Error('Matter 未挂载'))
    }
    script.onerror = () => reject(new Error('Matter 加载失败'))
    document.head.appendChild(script)
  })

  return matterPromise
}

function sync() {
  bodies.forEach((body) => {
    const { el, w, h } = body.plugin
    el.style.transform =
      `translate3d(${(body.position.x - w / 2).toFixed(2)}px, ` +
      `${(body.position.y - h / 2).toFixed(2)}px, 0) ` +
      `rotate(${body.angle.toFixed(4)}rad)`
  })
}

function frame(now) {
  raf = 0
  if (!engine) return

  if (!lastFrame) lastFrame = now
  const dt = Math.min(48, now - lastFrame)
  lastFrame = now
  acc += dt

  let steps = 0
  while (acc >= 16.667 && steps < 3) {
    Matter.Engine.update(engine, 16.667)
    acc -= 16.667
    steps += 1
  }
  if (acc > 48) acc = 0

  sync()

  if (drag || bodies.some((body) => !body.isSleeping)) {
    raf = requestAnimationFrame(frame)
  }
}

function startLoop() {
  if (raf) return
  lastFrame = 0
  acc = 0
  raf = requestAnimationFrame(frame)
}

function initPhysics() {
  const board = boardRef.value
  if (!board || !Matter) return

  const width = board.clientWidth
  const height = board.clientHeight
  if (width < 200 || height < 80) return

  // 太矮就不展示，避免药丸堆到容器外面
  board.style.visibility = height < 200 ? 'hidden' : ''

  if (height < 200) {
    cancelAnimationFrame(raf)
    raf = 0
    return
  }

  if (engine) {
    cancelAnimationFrame(raf)
    raf = 0
    Matter.Composite.clear(engine.world, false, true)
    Matter.Engine.clear(engine)
    engine = null
  }

  engine = Matter.Engine.create({ enableSleeping: true })
  engine.gravity.y = 1.05

  const wall = { isStatic: true, friction: 0.6, restitution: 0.12 }
  // 左右墙内收 12px：药丸是圆角矩形，转动后包围盒会比物理体宽一点，
  // 不留这点余量就会被 overflow: hidden 切掉一角。
  const pad = 12
  Matter.Composite.add(engine.world, [
    Matter.Bodies.rectangle(width / 2, height + 40, width + 400, 80, wall),
    Matter.Bodies.rectangle(pad - 40, height / 2, 80, height * 2, wall),
    Matter.Bodies.rectangle(width - pad + 40, height / 2, 80, height * 2, wall)
  ])

  bodies = []

  // 从右侧栏下方开始落，避免药丸穿过涨幅榜文字；
  // 上方留出的空白正好作为容器高度。
  const aside = document.querySelector('.tr-hero__aside')
  let startY = 0
  if (aside) {
    const asideBottom = aside.offsetTop + aside.offsetHeight
    startY = Math.max(0, asideBottom - board.offsetTop) + 28
  }

  pills.value.forEach((item, index) => {
    const el = elements[index]
    if (!el) return

    const w = el.offsetWidth
    const h = el.offsetHeight
    const x = width * 0.5 + (Math.random() - 0.5) * width * 0.64
    const y = startY + 8 + index * 2

    const body = Matter.Bodies.rectangle(x, y, w, h, {
      chamfer: { radius: h / 2 },
      restitution: 0.18,
      friction: 0.6,
      frictionAir: 0.03,
      density: 0.0016,
      angle: (Math.random() - 0.5) * 0.5
    })
    Matter.Body.setInertia(body, body.inertia * 2.5)
    body.plugin = { el, w, h, index }

    bodies.push(body)
    Matter.Composite.add(engine.world, body)
  })

  board.classList.add('is-ready')
  lastSize = { w: width, h: height }

  if (reduced) {
    for (let step = 0; step < 280; step += 1) Matter.Engine.update(engine, 1000 / 60)
    sync()
    return
  }

  startLoop()
}

function onDown(event, index) {
  if (reduced || !engine || event.button !== 0) return
  if (!window.matchMedia?.('(pointer: fine)').matches) return

  const body = bodies[index]
  const el = elements[index]
  const board = boardRef.value
  if (!body || !el || !board) return

  event.preventDefault()

  const rect = board.getBoundingClientRect()
  const scale = rect.width / board.offsetWidth || 1
  const px = (event.clientX - rect.left) / scale
  const py = (event.clientY - rect.top) / scale

  bodies.forEach((item) => Matter.Sleeping.set(item, false))
  Matter.Body.setStatic(body, true)

  drag = {
    body,
    el,
    offsetX: body.position.x - px,
    offsetY: body.position.y - py,
    lastT: performance.now(),
    vx: 0,
    vy: 0
  }

  Matter.Body.setPosition(body, { x: px + drag.offsetX, y: py + drag.offsetY })
  el.setPointerCapture?.(event.pointerId)
  startLoop()
}

function onMove(event) {
  if (!drag) return

  const board = boardRef.value
  if (!board) return

  const rect = board.getBoundingClientRect()
  const scale = rect.width / board.offsetWidth || 1
  const px = (event.clientX - rect.left) / scale
  const py = (event.clientY - rect.top) / scale
  const now = performance.now()
  const dt = Math.max(8, now - drag.lastT)

  const nextX = px + drag.offsetX
  const nextY = py + drag.offsetY

  drag.vx = ((nextX - drag.body.position.x) / dt) * 16.667
  drag.vy = ((nextY - drag.body.position.y) / dt) * 16.667
  drag.lastT = now

  Matter.Body.setPosition(drag.body, { x: nextX, y: nextY })
}

function onUp(event) {
  if (!drag) return

  const { body, el, vx, vy } = drag

  if (el.hasPointerCapture?.(event.pointerId)) el.releasePointerCapture(event.pointerId)

  Matter.Body.setStatic(body, false)
  Matter.Body.setVelocity(body, {
    x: clamp(vx, -45, 45),
    y: clamp(vy, -45, 45)
  })
  Matter.Body.setAngularVelocity(body, clamp(vx * 0.002, -0.25, 0.25))

  drag = null
  startLoop()
}

onMounted(() => {
  reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

  loadMatter()
    .then((M) => {
      Matter = M
      initPhysics()
    })
    .catch(() => {
      boardRef.value?.classList.add('is-static', 'is-ready')
    })

  observer = new ResizeObserver(() => {
    clearTimeout(resizeTimer)
    resizeTimer = setTimeout(() => {
      const board = boardRef.value
      if (!board) return
      const w = board.clientWidth
      const h = board.clientHeight
      if (w < 200 || h < 80) return
      if (Math.abs(w - lastSize.w) > 30 || Math.abs(h - lastSize.h) > 30) initPhysics()
    }, 320)
  })
  if (boardRef.value) observer.observe(boardRef.value)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  observer?.disconnect()
  clearTimeout(resizeTimer)
  if (engine && Matter) {
    Matter.Composite.clear(engine.world, false, true)
    Matter.Engine.clear(engine)
  }
  engine = null
  bodies = []
})
</script>

<template>
  <div ref="boardRef" class="tr-pill-board" aria-hidden="true">
    <span
      v-for="(item, index) in pills"
      :key="item.key"
      :ref="(el) => setPill(el, index)"
      class="tr-pill-board__pill"
      :class="toneOf(item, index)"
      draggable="false"
      @pointerdown="onDown($event, index)"
      @pointermove="onMove"
      @pointerup="onUp"
      @pointercancel="onUp"
      @dragstart.prevent
    >
      <span class="tr-pill-board__rank">{{ String(item.rank).padStart(2, '0') }}</span>
      <span class="tr-pill-board__name">{{ item.name }}</span>
    </span>
  </div>
</template>
