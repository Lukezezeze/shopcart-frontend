const COUPON_KEY = 'mall_coupon'

export const COUPONS = {
  SHOPCART10: 0.1,
  SAVE20: 0.2
}

export function normalizeCoupon(code) {
  return String(code || '').trim().toUpperCase()
}

export function getStoredCoupon() {
  try {
    const raw = localStorage.getItem(COUPON_KEY)
    if (!raw) return null

    const data = JSON.parse(raw)
    const rate = COUPONS[data?.code]
    if (!rate) return null

    return { code: data.code, rate }
  } catch {
    return null
  }
}

export function storeCoupon(code) {
  const normalized = normalizeCoupon(code)
  const rate = COUPONS[normalized]
  if (!rate) return null

  localStorage.setItem(COUPON_KEY, JSON.stringify({ code: normalized, rate }))
  return { code: normalized, rate }
}

export function clearStoredCoupon() {
  localStorage.removeItem(COUPON_KEY)
}
