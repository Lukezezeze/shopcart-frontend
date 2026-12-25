import { products } from './shop'

/**
 * 个人中心演示数据
 * ------------------------------------------------------------------
 * 订单、地址用于把页面撑成接近真实的状态；接入后端后换成接口返回即可。
 * 金额单位为元，和商品 / 购物车保持一致。
 */
const byId = (id) => products.find((product) => product.id === id)

// 商品库里的英文名大小写不完全统一，订单展示时用一版更规整的名字
const DISPLAY_NAMES = {
  'laptop-sleeve-green': 'Laptop Sleeve MacBook',
  'laptop-sleeve-terracotta': 'Laptop Sleeve MacBook',
  'macbook-pro-13': 'MacBook Pro 13″'
}

const orderItem = (id, { quantity = 1, color = '', size = '', price } = {}) => {
  const product = byId(id)
  if (!product) return null

  const colorName = color || product.colors?.[0]?.name || '默认'
  const swatch = product.colors?.find((item) => item.name === colorName)

  return {
    id: product.id,
    name: DISPLAY_NAMES[product.id] || product.name,
    image: product.image,
    price: price ?? product.price,
    quantity,
    color: colorName,
    size: size || '均码',
    filter: swatch?.filter || 'none'
  }
}

const delivery = ({
  firstName = '少彬',
  lastName = '张',
  address = '',
  city = '',
  zip = '',
  mobile = '138 0013 8000',
  email = 'demo@shopcart.com'
} = {}) => ({ firstName, lastName, address, city, zip, mobile, email })

export const ORDER_STATUS_META = {
  shipping: {
    label: '配送中',
    en: 'On Delivery',
    badgeClass: 'border-[#f1d5bd] bg-[#fff5ea] text-[#c4692c]',
    dotClass: 'bg-[#e4884d]'
  },
  arrived: {
    label: '已送达',
    en: 'Arrived',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    dotClass: 'bg-emerald-500'
  },
  canceled: {
    label: '已取消',
    en: 'Canceled',
    badgeClass: 'border-gray-200 bg-gray-50 text-gray-400',
    dotClass: 'bg-gray-300'
  }
}

export const PAYMENT_LABELS = {
  cod: '货到付款',
  shopcart: 'Shopcart 卡',
  paypal: 'PayPal',
  card: '信用卡 / 借记卡'
}

export const demoAddresses = [
  {
    id: 'addr-shanghai',
    label: '家',
    name: '张少彬',
    phone: '138 0013 8000',
    city: '上海市',
    district: '徐汇区',
    address: '漕溪北路 88 号 1203 室',
    zip: '200030',
    isDefault: true
  },
  {
    id: 'addr-hangzhou',
    label: '公司',
    name: '张少彬',
    phone: '138 0013 8000',
    city: '浙江省 杭州市',
    district: '西湖区',
    address: '文三路 478 号 A 座 12F',
    zip: '310012',
    isDefault: false
  }
]

const buildOrder = (config) => {
  const items = config.items.map((item) => orderItem(item.id, item)).filter(Boolean)
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const discount = Number(config.discount || 0)
  const shipping = Number(config.shipping || 0)

  return {
    ...config,
    items,
    subtotal,
    shipping,
    discount,
    total: Math.max(0, subtotal + shipping - discount)
  }
}

export const demoOrders = [
  buildOrder({
    id: 'SC20261016001',
    status: 'shipping',
    createdAt: '2026-10-16T14:20:00+08:00',
    estimatedAt: '2026-10-21T18:00:00+08:00',
    origin: 'SHOPCART 上海仓',
    destinationName: '张少彬',
    destinationCity: '上海市 · 徐汇区',
    delivery: delivery({
      address: '漕溪北路 88 号 1203 室',
      city: '上海市 徐汇区',
      zip: '200030'
    }),
    payment: 'card',
    trackingNo: 'SF1439201886',
    items: [
      { id: 'airpods-max', color: 'Coral' },
      { id: 'laptop-sleeve-terracotta', color: 'Terracotta' }
    ]
  }),
  buildOrder({
    id: 'SC20261014002',
    status: 'shipping',
    createdAt: '2026-10-14T09:05:00+08:00',
    estimatedAt: '2026-10-22T18:00:00+08:00',
    origin: 'SHOPCART 杭州仓',
    destinationName: '张少彬',
    destinationCity: '浙江省 · 杭州市',
    delivery: delivery({
      firstName: '少彬',
      lastName: '张',
      address: '文三路 478 号 A 座 12F',
      city: '浙江省 杭州市 西湖区',
      zip: '310012'
    }),
    payment: 'shopcart',
    trackingNo: 'YT8392017752',
    discount: 20,
    items: [
      { id: 'homepod-mini', color: 'White', quantity: 2 },
      { id: 'supreme-water-bottle', color: 'Red' }
    ]
  }),
  buildOrder({
    id: 'SC20261012003',
    status: 'shipping',
    createdAt: '2026-10-12T20:40:00+08:00',
    estimatedAt: '2026-10-20T18:00:00+08:00',
    origin: 'SHOPCART 上海仓',
    destinationName: '张少彬',
    destinationCity: '上海市 · 徐汇区',
    delivery: delivery({
      address: '漕溪北路 88 号 1203 室',
      city: '上海市 徐汇区',
      zip: '200030'
    }),
    payment: 'paypal',
    trackingNo: 'JDVA002918830',
    items: [{ id: 'flower-laptop-sleeve', color: 'Floral' }]
  }),
  buildOrder({
    id: 'SC20260928004',
    status: 'arrived',
    createdAt: '2026-09-28T11:12:00+08:00',
    estimatedAt: '2026-10-02T18:00:00+08:00',
    deliveredAt: '2026-10-02T15:36:00+08:00',
    origin: 'SHOPCART 上海仓',
    destinationName: '张少彬',
    destinationCity: '上海市 · 徐汇区',
    delivery: delivery({
      address: '漕溪北路 88 号 1203 室',
      city: '上海市 徐汇区',
      zip: '200030'
    }),
    payment: 'card',
    trackingNo: 'SF1438802913',
    items: [{ id: 'macbook-pro-13', color: 'Lavender', size: '13 英寸' }]
  }),
  buildOrder({
    id: 'SC20260918005',
    status: 'arrived',
    createdAt: '2026-09-18T16:05:00+08:00',
    estimatedAt: '2026-09-26T18:00:00+08:00',
    deliveredAt: '2026-09-25T10:18:00+08:00',
    origin: 'SHOPCART 杭州仓',
    destinationName: '张少彬',
    destinationCity: '浙江省 · 杭州市',
    delivery: delivery({
      address: '文三路 478 号 A 座 12F',
      city: '浙江省 杭州市 西湖区',
      zip: '310012'
    }),
    payment: 'shopcart',
    trackingNo: 'YT8391884201',
    discount: 10,
    items: [
      { id: 'laptop-sleeve-green', color: 'Green', size: '14 英寸' },
      { id: 'flower-laptop-sleeve', color: 'Floral' }
    ]
  }),
  buildOrder({
    id: 'SC20260915006',
    status: 'canceled',
    createdAt: '2026-09-15T08:30:00+08:00',
    canceledAt: '2026-09-16T09:00:00+08:00',
    origin: 'SHOPCART 上海仓',
    destinationName: '张少彬',
    destinationCity: '上海市 · 徐汇区',
    delivery: delivery({
      address: '漕溪北路 88 号 1203 室',
      city: '上海市 徐汇区',
      zip: '200030'
    }),
    payment: 'cod',
    trackingNo: '—',
    items: [{ id: 'supreme-water-bottle', color: 'Red' }]
  })
]

/** 把结算页写入 sessionStorage 的订单转成个人中心的结构 */
export function mapCheckoutOrder(raw) {
  if (!raw || !raw.id) return null

  const info = raw.delivery || {}
  const items = (raw.items || []).map((item) => ({
    ...item,
    size: item.size || '均码',
    filter: item.filter || 'none'
  }))
  const subtotal = Number(
    raw.subtotal ?? items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1), 0)
  )
  const discount = Number(raw.discount || 0)
  const total = Number(raw.total ?? Math.max(0, subtotal - discount))
  const name = `${info.lastName || ''}${info.firstName || ''}`.trim() || '我'

  return {
    id: raw.id,
    status: 'shipping',
    createdAt: raw.createdAt || new Date().toISOString(),
    estimatedAt: new Date(Date.now() + 3 * 86400000).toISOString(),
    origin: 'SHOPCART 上海仓',
    destinationName: name,
    destinationCity: info.city || '待确认',
    delivery: delivery(info),
    payment: raw.payment || 'card',
    trackingNo: `SF${Date.now().toString().slice(-10)}`,
    items,
    subtotal,
    shipping: 0,
    discount,
    total
  }
}

export function formatAccountMoney(value) {
  return `¥${Number(value || 0).toLocaleString('zh-CN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  })}`
}

export function formatAccountDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return `${date.getMonth() + 1} 月 ${date.getDate()} 日`
}

export function formatAccountDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  const pad = (number) => String(number).padStart(2, '0')
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`
}

export function formatEstimated(value) {
  if (!value) return '待确认'
  return `预计 ${formatAccountDate(value)} 送达`
}

export function formatAddress(address) {
  if (!address) return '—'
  return [address.city, address.district, address.address].filter(Boolean).join(' ')
}
