/**
 * DROP 场次 Mock 服务
 * ------------------------------------------------------------------
 * 这个文件模拟后端返回的 DTO 与命令接口，页面不直接引用它。
 * 接真实后端时，把 src/api/modules/drop.js 里的 VITE_USE_MOCK_DROPS 关掉即可。
 *
 * 状态、库存、场次时间都由“服务端”给出；mock 用本地时间 + localStorage 模拟。
 */

import { products } from '@/data/shop'

const HOUR = 60 * 60 * 1000
const MINUTE = 60 * 1000
const STORAGE_PREFIX = 'mall_drop_'
const SERIES_TOTAL = 4

// 固定住本次会话的时间基准，保证多次请求拿到的场次时间一致
const SESSION_NOW = Date.now()

const delay = (ms = 240) => new Promise((resolve) => window.setTimeout(resolve, ms))
const iso = (time) => new Date(time).toISOString()

function apiError(code, message) {
  const error = new Error(message)
  error.code = code
  return error
}

function readLocal(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${key}`)
    if (raw === null) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function writeLocal(key, value) {
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value))
  } catch {
    // demo 环境忽略存储失败
  }
}

function removeLocal(key) {
  try {
    window.localStorage.removeItem(`${STORAGE_PREFIX}${key}`)
  } catch {
    // ignore
  }
}

function readStock(slug, fallback) {
  const value = readLocal(`stock_${slug}`, fallback)
  return Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : fallback
}

function writeStock(slug, remaining) {
  writeLocal(`stock_${slug}`, Math.max(0, Number(remaining) || 0))
}

function readReminder(slug) {
  return readLocal(`reminder_${slug}`, null)
}

function readReservation(slug) {
  const reservation = readLocal(`reservation_${slug}`, null)
  // 排队流程暂时停用：旧版本留下的 queued 预约直接清理
  if (reservation?.status === 'queued') {
    removeLocal(`reservation_${slug}`)
    return null
  }
  return reservation
}

function writeReservation(slug, reservation) {
  writeLocal(`reservation_${slug}`, reservation)
}

function readWaitlist(slug) {
  return Boolean(readLocal(`waitlist_${slug}`, false))
}

function productToCard(id, offer, index) {
  const product = products.find((item) => item.id === id)
  if (!product) return null

  const originalPrice = Math.round(product.price * 100)
  const dropPrice =
    offer?.type === 'price' && index === 0 ? offer.amount : originalPrice

  return {
    id: product.id,
    name: product.name,
    image: product.image,
    price: dropPrice,
    originalPrice,
    stock: product.stock
  }
}

function createOrderNo() {
  const date = new Date()
  const stamp = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('')
  const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
  return `D${stamp}${random}`
}

/** 中签页需要的商品快照，避免场次下线后记录变成空白 */
function reservationProduct(drop) {
  const product = drop.products?.[0]
  if (!product) return null

  return {
    id: product.id,
    name: product.name,
    image: product.image,
    price: product.price,
    originalPrice: product.originalPrice
  }
}

function createReservation(drop, token) {
  const createdAt = Date.now()

  return {
    token,
    slug: drop.slug,
    status: drop.queue.enabled ? 'queued' : 'reserved',
    position: drop.queue.enabled ? 24 : 0,
    estimatedWaitSeconds: drop.queue.enabled ? 30 : 0,
    orderNo: drop.queue.enabled ? '' : createOrderNo(),
    createdAt,
    expiresAt: drop.queue.enabled ? 0 : createdAt + 15 * MINUTE,
    quantity: 1,
    product: reservationProduct(drop),
    offer: drop.offer ? { ...drop.offer } : null
  }
}

const marquee = {
  items: ['LIMITED DROP', '限时掉落', 'ONLY 500', '售完即止'],
  speed: 30
}

const baseRules = [
  {
    title: '限购说明',
    content: '每个账号每场限购 1 份，同一收货地址 / 手机号视为同一用户。'
  },
  {
    title: '优惠使用',
    content: '本场优惠在提交订单时自动抵扣，不与其他券叠加，不找零、不兑现。'
  },
  {
    title: '发货时间',
    content: '抢购成功后 48 小时内发货，偏远地区可能顺延 1–2 天。'
  },
  {
    title: '退款说明',
    content: '未发货可随时退款；发货后按商城七天无理由规则处理。'
  }
]

const drops = [
  {
    slug: 'home-refresh',
    no: 1,
    category: '家居生活',
    title: '家居焕新场',
    subtitle: '把客厅换成春天的颜色',
    startOffset: -2 * HOUR,
    endOffset: 3 * HOUR,
    stockTotal: 500,
    initialRemaining: 160,
    lowThreshold: 60,
    offer: {
      type: 'coupon',
      label: '立省 ¥100',
      amount: 10000,
      originalAmount: 29900,
      note: '满 ¥299 可用',
      currency: 'CNY'
    },
    hero: {
      image: '/images/laptop-sleeve-terracotta.jpg',
      alt: '家居焕新场主视觉'
    },
    productIds: ['laptop-sleeve-terracotta', 'homepod-mini', 'laptop-sleeve-green', 'flower-laptop-sleeve'],
    reminderCount: 2341,
    story: {
      eyebrow: 'WHY THIS DROP',
      title: '为什么是这一场',
      paragraphs: [
        '春天适合把家里重新整理一遍。我们挑了四件触感温润、颜色不抢戏的日常好物：一只装得下电脑的托特包、一台随时能放歌的小音箱、一只耐用的内胆包，还有一只有点浪漫的花包。',
        '它们不是需要供起来的单品，而是每天都会用到、用久了会留下生活痕迹的东西。这也是这场限时掉落想表达的：好生活不必等到换季。'
      ],
      image: '/images/laptop-sleeve-terracotta.jpg',
      caption: '本场主视觉：春日桌面'
    }
  },
  {
    slug: 'book-edit',
    no: 2,
    category: '书籍文创',
    title: '书籍文创场',
    subtitle: '读完一本，再买下一本',
    startOffset: 26 * HOUR,
    endOffset: 34 * HOUR,
    stockTotal: 300,
    initialRemaining: 300,
    lowThreshold: 40,
    offer: {
      type: 'coupon',
      label: '立省 ¥29',
      amount: 2900,
      originalAmount: 9900,
      note: '满 ¥99 可用',
      currency: 'CNY'
    },
    hero: {
      image: '/images/ipad-mini.jpg',
      alt: '书籍文创场主视觉'
    },
    productIds: ['ipad-mini', 'macbook-pro-13', 'flower-laptop-sleeve', 'laptop-sleeve-green'],
    reminderCount: 1892,
    story: {
      eyebrow: 'WHY THIS DROP',
      title: '给阅读留一点位置',
      paragraphs: [
        '我们把阅读需要的几件东西放到了一起：一块能画能读的屏幕、一台适合写作的电脑、一只装书和电脑都刚好的包。',
        '这不是一场拼最低价的促销，而是一次关于“把阅读放回日常”的选品。下一本书，也许就从这里开始。'
      ],
      image: '/images/ipad-mini.jpg',
      caption: '本场主视觉：阅读与记录'
    }
  },
  {
    slug: 'fashion-drop',
    no: 3,
    category: '春夏穿搭',
    title: '春夏穿搭场',
    subtitle: '把春天的颜色穿在身上',
    startOffset: -1 * HOUR,
    endOffset: 50 * MINUTE,
    stockTotal: 200,
    initialRemaining: 9,
    lowThreshold: 30,
    offer: {
      type: 'price',
      label: '限时价 ¥67',
      amount: 6700,
      originalAmount: 12900,
      note: '直降 ¥62',
      currency: 'CNY'
    },
    hero: {
      image: '/images/flower-laptop-sleeve.jpg',
      alt: '春夏穿搭场主视觉'
    },
    productIds: ['flower-laptop-sleeve', 'supreme-water-bottle', 'airpods-max', 'laptop-sleeve-terracotta'],
    reminderCount: 3120,
    story: {
      eyebrow: 'WHY THIS DROP',
      title: '把颜色穿在身上',
      paragraphs: [
        '这一场只有四件单品，但每一件都适合春天：一只花开在包上的电脑包、一只随手带走的水瓶、一副能把世界调成静音的耳机，还有一只颜色很暖的托特包。',
        '我们想做的是“轻一点的穿搭”——不用全身换新，只要一件有颜色的东西，心情就会不一样。'
      ],
      image: '/images/flower-laptop-sleeve.jpg',
      caption: '本场主视觉：春日花色'
    }
  },
  {
    slug: 'back-to-school',
    no: 4,
    category: '开学装备',
    title: '开学装备场',
    subtitle: '新学期，从一只好包开始',
    startOffset: -3 * HOUR,
    endOffset: 20 * HOUR,
    stockTotal: 150,
    initialRemaining: 0,
    lowThreshold: 30,
    offer: {
      type: 'coupon',
      label: '立省 ¥59',
      amount: 5900,
      originalAmount: 15900,
      note: '满 ¥159 可用',
      currency: 'CNY'
    },
    hero: {
      image: '/images/laptop-sleeve-green.jpg',
      alt: '开学装备场主视觉'
    },
    productIds: ['macbook-pro-13', 'ipad-mini', 'airpods-max', 'laptop-sleeve-green'],
    reminderCount: 980,
    story: {
      eyebrow: 'WHY THIS DROP',
      title: '开学前的最后一次添置',
      paragraphs: [
        '电脑、平板、耳机、电脑包——开学真正需要的，其实就这几件。我们把它们放进同一场，省去在不同页面之间来回比较的时间。',
        '本场已经售罄。你可以加入候补，或者看看下一场。'
      ],
      image: '/images/laptop-sleeve-green.jpg',
      caption: '本场主视觉：新学期装备'
    }
  }
]

function buildSchedule(config) {
  return {
    startsAt: iso(SESSION_NOW + config.startOffset),
    endsAt: iso(SESSION_NOW + config.endOffset)
  }
}

function resolveStatus(config, schedule, remaining) {
  const now = Date.now()
  const start = new Date(schedule.startsAt).getTime()
  const end = new Date(schedule.endsAt).getTime()

  if (config.paused) return 'paused'
  if (now < start) return 'upcoming'
  if (now >= end) return 'ended'
  if (remaining <= 0) return 'sold_out'
  if (remaining <= config.lowThreshold) return 'low_stock'
  return 'live'
}

function buildDrop(config) {
  const schedule = buildSchedule(config)
  const remaining = Math.min(config.stockTotal, readStock(config.slug, config.initialRemaining))
  const status = resolveStatus(config, schedule, remaining)
  const reminder = readReminder(config.slug)
  const reservation = readReservation(config.slug)
  const soldPercent =
    config.stockTotal > 0
      ? Math.min(100, Math.round(((config.stockTotal - remaining) / config.stockTotal) * 100))
      : 100

  return {
    slug: config.slug,
    no: config.no,
    seriesTotal: SERIES_TOTAL,
    category: config.category,
    title: config.title,
    subtitle: config.subtitle,
    status,
    schedule,
    hero: config.hero,
    offer: config.offer,
    stock: {
      total: config.stockTotal,
      remaining,
      lowThreshold: config.lowThreshold,
      soldPercent
    },
    limit: { perUser: 1 },
    queue: { enabled: false, estimatedWaitSeconds: 0 },
    reminder: {
      enabled: true,
      channels: ['inapp', 'sms', 'email'],
      count: config.reminderCount + (reminder ? 1 : 0)
    },
    marquee,
    tiltText: 'LIMITED DROP',
    theme: {
      accent: '#E23D28',
      band: '#F03A22',
      bandText: '#FFF7EA'
    },
    products: config.productIds
      .map((id, productIndex) => productToCard(id, config.offer, productIndex))
      .filter(Boolean),
    story: config.story,
    rules: baseRules,
    nextDrop: null,
    userState: {
      reminded: Boolean(reminder),
      reminderChannel: reminder?.channel || '',
      reservation: reservation || null,
      waitlisted: readWaitlist(config.slug)
    },
    flags: {
      activityFeed: true,
      waitlist: true
    }
  }
}

function buildAllDrops() {
  const list = drops.map((config) => buildDrop(config)).sort((a, b) => a.no - b.no)

  return list.map((drop, index) => {
    let next = null

    for (let offset = 1; offset < list.length; offset += 1) {
      const candidate = list[(index + offset) % list.length]
      if (candidate.slug !== drop.slug && candidate.status === 'upcoming') {
        next = candidate
        break
      }
    }

    return {
      ...drop,
      nextDrop: next
        ? {
            slug: next.slug,
            no: next.no,
            title: next.title,
            startsAt: next.schedule.startsAt
          }
        : null
    }
  })
}

function toSummary(drop) {
  return {
    slug: drop.slug,
    no: drop.no,
    seriesTotal: drop.seriesTotal,
    category: drop.category,
    title: drop.title,
    subtitle: drop.subtitle,
    status: drop.status,
    schedule: drop.schedule,
    hero: drop.hero,
    offer: drop.offer,
    stock: drop.stock,
    theme: drop.theme,
    marquee: drop.marquee,
    reminder: { count: drop.reminder.count }
  }
}

export async function mockGetDropList(params = {}) {
  await delay()
  let list = buildAllDrops().sort((a, b) => a.no - b.no)

  if (params?.placement === 'home') {
    list = list.slice(0, 4)
  }

  if (params?.status) {
    const wanted = String(params.status)
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
    list = list.filter((drop) => wanted.includes(drop.status))
  }

  return {
    drops: list.map(toSummary),
    serverTime: new Date().toISOString()
  }
}

export async function mockGetDrop(slug) {
  await delay()
  const drop = buildAllDrops().find((item) => item.slug === slug)
  if (!drop) throw apiError('DROP_NOT_FOUND', '这个场次不存在或已下线')

  return {
    drop,
    serverTime: new Date().toISOString()
  }
}

export async function mockGetDropStatus(slug) {
  await delay(120)
  const drop = buildAllDrops().find((item) => item.slug === slug)
  if (!drop) throw apiError('DROP_NOT_FOUND', '这个场次不存在或已下线')

  return {
    status: drop.status,
    schedule: drop.schedule,
    stock: drop.stock,
    queue: drop.queue,
    serverTime: new Date().toISOString()
  }
}

export async function mockSetReminder(slug, channel = 'inapp') {
  await delay(220)
  const config = drops.find((item) => item.slug === slug)
  if (!config) throw apiError('DROP_NOT_FOUND', '这个场次不存在或已下线')

  writeLocal(`reminder_${slug}`, { channel, createdAt: Date.now() })

  return {
    reminded: true,
    channel,
    count: config.reminderCount + 1,
    serverTime: new Date().toISOString()
  }
}

function findReservationByToken(token) {
  for (const config of drops) {
    const reservation = readReservation(config.slug)
    if (reservation?.token === token) return { config, reservation }
  }
  return null
}

export async function mockReserveDrop(slug) {
  await delay(420)
  const drop = buildAllDrops().find((item) => item.slug === slug)
  if (!drop) throw apiError('DROP_NOT_FOUND', '这个场次不存在或已下线')
  if (drop.status === 'upcoming') throw apiError('DROP_NOT_STARTED', '本场还没开始')
  if (drop.status === 'ended') throw apiError('DROP_ENDED', '本场已经结束')
  if (drop.status === 'paused') throw apiError('DROP_PAUSED', '本场暂时停止抢购')
  if (drop.status === 'sold_out') throw apiError('SOLD_OUT', '本场已经售罄')

  const existing = readReservation(slug)
  if (existing) {
    return { reservation: existing, serverTime: new Date().toISOString() }
  }

  const remaining = readStock(slug, drop.stock.remaining)
  if (remaining <= 0) throw apiError('SOLD_OUT', '本场已经售罄')

  const token = `drop_${slug}_${Date.now().toString(36)}`
  const reservation = createReservation(drop, token)

  if (!drop.queue.enabled) {
    writeStock(slug, remaining - 1)
  }

  writeReservation(slug, reservation)
  return { reservation, serverTime: new Date().toISOString() }
}

export async function mockGetReservation(token) {
  await delay(300)
  const found = findReservationByToken(token)
  if (!found) throw apiError('RESERVATION_NOT_FOUND', '排队信息已失效，请重新抢购')

  const { config, reservation } = found
  if (reservation.status === 'queued') {
    const nextPosition = Math.max(0, Number(reservation.position || 0) - 8)
    reservation.position = nextPosition

    if (nextPosition === 0) {
      const remaining = readStock(config.slug, config.initialRemaining)
      if (remaining > 0) {
        const drop = buildDrop(config)
        writeStock(config.slug, remaining - 1)
        reservation.status = 'reserved'
        reservation.orderNo = createOrderNo()
        reservation.createdAt = Date.now()
        reservation.expiresAt = reservation.createdAt + 15 * MINUTE
        reservation.quantity = 1
        reservation.product = reservationProduct(drop)
        reservation.offer = drop.offer ? { ...drop.offer } : null
      } else {
        reservation.status = 'sold_out'
      }
    }

    writeReservation(config.slug, reservation)
  }

  return { reservation, serverTime: new Date().toISOString() }
}

export async function mockCancelReservation(token) {
  await delay(180)
  const found = findReservationByToken(token)
  if (found) removeLocal(`reservation_${found.config.slug}`)
  return { cancelled: true, serverTime: new Date().toISOString() }
}

export async function mockJoinWaitlist(slug) {
  await delay(220)
  writeLocal(`waitlist_${slug}`, true)
  return {
    waitlisted: true,
    position: 132,
    serverTime: new Date().toISOString()
  }
}
