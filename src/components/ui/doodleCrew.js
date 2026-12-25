/**
 * Doodle Crew Footer · 纯函数
 *
 * 字标排布、站位、视线、纸屑漂移、故事板时序都放在这里：
 * 不带任何 DOM/框架依赖，方便单测，也方便在 Vue 里复用。
 */

/** 固定种子的哈希，保证每次渲染排出来的场景一致。 */
export const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v)

/**
 * 按每个字的步进（字体单位）排字标：给出每个字的左边界，字间加 tracking（em），
 * 以及总宽度。非有限值或负步进按 0 处理，一个坏字形不至于把整行推歪。
 */
export const layoutWord = (advances, tracking, fontSize) => {
  const x = []
  const w = []
  let at = 0
  const gap = (Number.isFinite(tracking) ? tracking : 0) * fontSize
  for (let i = 0; i < advances.length; i++) {
    const a = Number.isFinite(advances[i]) && advances[i] > 0 ? advances[i] : 0
    x.push(at)
    w.push(a)
    at += a + (i < advances.length - 1 ? gap : 0)
  }
  return { x, w, width: Math.max(0, at) }
}

/**
 * 角色的站位，单位同字标（基线 y = 0，向上为负）：
 * `front` 站在字前的地面上，`top` 坐在字的上沿，`behind` 从字后探出上半身。
 * `offset` 沿这个字横向滑动，单位是字宽。
 */
export const seatPoint = (seat, letterX, letterW, cap, offset, scale) => {
  const x = letterX + letterW * (0.5 + (Number.isFinite(offset) ? offset : 0))
  if (seat === 'top') return { x, y: -cap }
  if (seat === 'behind') return { x, y: -cap + 30 * scale }
  return { x, y: 0 }
}

/**
 * 瞳孔在眼眶里的位置：朝向目标，离圆心不超过 `max`，
 * 目标凑近时逐渐收敛，眼睛不会突然一弹。
 */
export const lookAt = (ex, ey, tx, ty, max, reach) => {
  const dx = tx - ex
  const dy = ty - ey
  const d = Math.hypot(dx, dy)
  if (!Number.isFinite(d) || d < 1e-6 || max <= 0) return { x: 0, y: 0 }
  const k = (max * Math.min(1, d / Math.max(1e-6, reach))) / d
  return { x: dx * k, y: dy * k }
}

/**
 * 纸屑漂移的一步：各自的速度下落、左右摇摆，指针在 `radius` 内把它推开，
 * 松手后慢慢回到原来的漂移，飘出盒子就从另一边绕回来。被点破的纸屑
 * 等计时结束，再从顶部重新落进来。`rand` 负责给绕回时的新横坐标。
 */
export const stepFloater = (f, dt, t, w, h, px, py, radius, rand) => {
  const step = clamp(Number.isFinite(dt) ? dt : 0, 0, 0.05)
  const m = 40
  if (f.pop > 0) {
    f.pop -= step
    if (f.pop <= 0) {
      f.pop = 0
      f.x = rand() * w
      f.y = -m
      f.vx = 0
      f.vy = f.fall
    }
    return f
  }
  const sway = Math.sin(t * 0.7 + f.phase) * 14
  if (Number.isFinite(px) && Number.isFinite(py) && radius > 0) {
    const dx = f.x - px
    const dy = f.y - py
    const d = Math.hypot(dx, dy)
    if (d < radius && d > 0.01) {
      const k = (1 - d / radius) * (1 - d / radius) * 2400
      f.vx += (dx / d) * k * step
      f.vy += (dy / d) * k * step
      f.vr += (dx > 0 ? 1 : -1) * k * 0.004 * step
    }
  }
  const ease = Math.min(1, step * 2.4)
  f.vx += (sway - f.vx) * ease
  f.vy += (f.fall - f.vy) * ease
  f.vr += (Math.sin(f.phase * 3) * 18 - f.vr) * Math.min(1, step * 0.8)
  f.x += f.vx * step
  f.y += f.vy * step
  f.rot = (f.rot + f.vr * step) % 360
  if (f.y > h + m) {
    f.y = -m
    f.x = rand() * w
  } else if (f.y < -m * 3) {
    f.y = h + m
  }
  if (f.x < -m) f.x = w + m
  else if (f.x > w + m) f.x = -m
  return f
}

/**
 * 故事板（毫秒，从页脚进入视口算起）：地平线先画，字从左到右盖章，
 * 字落齐后角色登场，然后是纸屑、逐字的标语，最后是按钮。
 */
export const timeline = (letters, crew, words, actions) => {
  const L = Math.max(0, Math.floor(letters) || 0)
  const C = Math.max(0, Math.floor(crew) || 0)
  const W = Math.max(0, Math.floor(words) || 0)
  const A = Math.max(0, Math.floor(actions) || 0)
  const letter = (i) => 160 + i * 80
  const crewStart = letter(Math.max(0, L - 1)) + 420
  const member = (j) => crewStart + j * 130
  const doodles = crewStart + Math.max(0, C - 1) * 130 * 0.5
  const copy = crewStart + 260
  const word = (k) => copy + k * 45
  const actionsStart = word(W) + 120
  const action = (k) => actionsStart + k * 110
  const total = Math.max(
    member(Math.max(0, C - 1)) + 720,
    action(Math.max(0, A - 1)) + 600,
    letter(Math.max(0, L - 1)) + 560
  )
  return { ground: 60, letter, crewStart, member, doodles, word, action, total }
}
