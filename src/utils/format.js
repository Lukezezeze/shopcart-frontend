/**
 * 金额格式化
 * @param {number|string} value 金额（元）
 * @param {{ symbol?: string, decimals?: number }} options
 */
export function formatPrice(value, { symbol = '¥', decimals = 2 } = {}) {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return `${symbol}${(0).toFixed(decimals)}`
  return `${symbol}${amount.toFixed(decimals)}`
}

/**
 * 日期格式化
 * @param {Date|string|number} value
 * @param {{ withTime?: boolean }} options
 */
export function formatDate(value, { withTime = false } = {}) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'

  const pad = (num) => String(num).padStart(2, '0')
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

  return withTime ? `${day} ${pad(date.getHours())}:${pad(date.getMinutes())}` : day
}
