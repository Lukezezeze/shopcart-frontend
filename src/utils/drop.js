/**
 * DROP 场次通用工具
 * 时间、金额、状态展示都集中在这里，页面组件不自己判断业务状态。
 */

export const DROP_STATUS = {
  upcoming: 'upcoming',
  live: 'live',
  low_stock: 'low_stock',
  sold_out: 'sold_out',
  ended: 'ended',
  paused: 'paused'
}

export const DROP_STATUS_META = {
  upcoming: {
    label: '即将开始',
    dot: 'bg-gray-400',
    badge: 'border-gray-200 bg-gray-50 text-gray-500'
  },
  live: {
    label: '抢购中',
    dot: 'bg-brand',
    badge: 'border-brand/20 bg-brand/10 text-brand'
  },
  low_stock: {
    label: '仅剩少量',
    dot: 'bg-[#E23D28]',
    badge: 'border-red-200 bg-red-50 text-[#E23D28]'
  },
  sold_out: {
    label: '已售罄',
    dot: 'bg-gray-300',
    badge: 'border-gray-200 bg-gray-50 text-gray-400'
  },
  ended: {
    label: '已结束',
    dot: 'bg-gray-300',
    badge: 'border-gray-200 bg-gray-50 text-gray-400'
  },
  paused: {
    label: '暂停中',
    dot: 'bg-amber-400',
    badge: 'border-amber-200 bg-amber-50 text-amber-600'
  }
}

export const pad2 = (value) => String(Math.max(0, Number(value) || 0)).padStart(2, '0')

/** 距离开始 / 结束的倒计时 */
export function getCountdown(schedule, now = Date.now()) {
  const startsAt = schedule?.startsAt ? new Date(schedule.startsAt).getTime() : 0
  const endsAt = schedule?.endsAt ? new Date(schedule.endsAt).getTime() : 0
  const target = now < startsAt ? startsAt : endsAt
  const total = Math.max(0, target - now)

  return {
    days: Math.floor(total / 86400000),
    hours: Math.floor((total % 86400000) / 3600000),
    minutes: Math.floor((total % 3600000) / 60000),
    seconds: Math.floor((total % 60000) / 1000),
    total,
    phase: now < startsAt ? 'upcoming' : now < endsAt ? 'live' : 'ended'
  }
}

export function formatCountdown(parts, { withDays = true } = {}) {
  const clock = `${pad2(parts.hours)}:${pad2(parts.minutes)}:${pad2(parts.seconds)}`
  return withDays && parts.days > 0 ? `${parts.days}天 ${clock}` : clock
}

export function formatDropDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return `${date.getMonth() + 1}月${date.getDate()}日 ${pad2(date.getHours())}:${pad2(
    date.getMinutes()
  )}`
}

/** 完整日期时间，中签记录 / 凭证使用 */
export function formatDropDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return `${date.getFullYear()}.${pad2(date.getMonth() + 1)}.${pad2(date.getDate())} ${pad2(
    date.getHours()
  )}:${pad2(date.getMinutes())}`
}

/** 只取时分，支付截止时间使用 */
export function formatDropTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`
}

/** 毫秒转倒计时，超过一小时才显示小时位 */
export function formatCountdownClock(ms) {
  const total = Math.max(0, Number(ms) || 0)
  const hours = Math.floor(total / 3600000)
  const minutes = Math.floor((total % 3600000) / 60000)
  const seconds = Math.floor((total % 60000) / 1000)
  return hours > 0
    ? `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`
    : `${pad2(minutes)}:${pad2(seconds)}`
}

/** 金额按“分”存储，展示时转成元 */
export function formatMoney(minor, currency = 'CNY') {
  const symbol = currency === 'CNY' ? '¥' : currency === 'USD' ? '$' : ''
  const amount = Number(minor) / 100
  if (!Number.isFinite(amount)) return `${symbol}0`
  return `${symbol}${amount % 1 === 0 ? amount : amount.toFixed(2)}`
}

export function getDropStatusMeta(status) {
  return DROP_STATUS_META[status] || DROP_STATUS_META.upcoming
}

export function getDropStatusLabel(status) {
  return getDropStatusMeta(status).label
}

/** 首页卡片 / 吸顶条上的短状态文案 */
export function getDropCountdownLabel(drop, now) {
  if (!drop) return ''

  if (drop.status === 'sold_out') return '本场已售罄'
  if (drop.status === 'ended') return '本场已结束'
  if (drop.status === 'paused') return '本场暂停'

  const parts = getCountdown(drop.schedule, now)
  if (drop.status === 'upcoming') return `距开抢 ${formatCountdown(parts)}`
  return `距结束 ${formatCountdown(parts)}`
}

/** 倒计时最后 10 分钟，用于把数字切成信号红 */
export function isDropUrgent(parts) {
  return parts.total > 0 && parts.total <= 10 * 60 * 1000
}

export function offerTypeLabel(offer) {
  if (!offer) return ''
  return offer.type === 'coupon' ? '优惠券' : '限时价'
}
