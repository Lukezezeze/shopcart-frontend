import request from '@/api/request'
import {
  mockCancelReservation,
  mockGetDrop,
  mockGetDropList,
  mockGetDropStatus,
  mockGetReservation,
  mockJoinWaitlist,
  mockReserveDrop,
  mockSetReminder
} from '@/mocks/drop'

/**
 * DROP 场次接口
 * ------------------------------------------------------------------
 * 默认走 mock，保证没有后端也能完整演示。
 * 接后端时在 .env 里设置 VITE_USE_MOCK_DROPS=false，接口路径按下面调整即可。
 *
 * 约定后端返回：
 * { code, message, data: { ..., serverTime }, serverTime }
 * request.js 会解包 data，因此 serverTime 放在 data 里最稳妥。
 */

const USE_MOCK = import.meta.env.VITE_USE_MOCK_DROPS !== 'false'

const createIdempotencyKey = () =>
  `drop-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

function attachErrorCode(error) {
  const code = error?.response?.data?.code || error?.code
  if (code) error.code = code
  return error
}

export async function getDropList(params = {}) {
  if (USE_MOCK) return mockGetDropList(params)

  try {
    const data = await request.get('/drops', { params })
    const drops = Array.isArray(data) ? data : data?.drops || data?.list || []
    return {
      drops,
      serverTime: data?.serverTime || new Date().toISOString()
    }
  } catch (error) {
    throw attachErrorCode(error)
  }
}

export async function getDrop(slug) {
  if (USE_MOCK) return mockGetDrop(slug)

  try {
    const data = await request.get(`/drops/${slug}`)
    return {
      drop: data?.drop || data,
      serverTime: data?.serverTime || new Date().toISOString()
    }
  } catch (error) {
    throw attachErrorCode(error)
  }
}

export async function getDropStatus(slug) {
  if (USE_MOCK) return mockGetDropStatus(slug)

  try {
    const data = await request.get(`/drops/${slug}/status`)
    return {
      status: data?.status,
      schedule: data?.schedule,
      stock: data?.stock,
      queue: data?.queue,
      serverTime: data?.serverTime || new Date().toISOString()
    }
  } catch (error) {
    throw attachErrorCode(error)
  }
}

export async function setDropReminder(slug, channel = 'inapp') {
  if (USE_MOCK) return mockSetReminder(slug, channel)

  try {
    const data = await request.post(
      `/drops/${slug}/reminders`,
      { channel },
      { headers: { 'Idempotency-Key': createIdempotencyKey() } }
    )
    return {
      reminded: true,
      channel: data?.channel || channel,
      count: data?.count || 0,
      serverTime: data?.serverTime || new Date().toISOString()
    }
  } catch (error) {
    throw attachErrorCode(error)
  }
}

export async function reserveDrop(slug) {
  if (USE_MOCK) return mockReserveDrop(slug)

  try {
    const data = await request.post(
      `/drops/${slug}/reservations`,
      {},
      { headers: { 'Idempotency-Key': createIdempotencyKey() } }
    )
    return {
      reservation: data?.reservation || data,
      serverTime: data?.serverTime || new Date().toISOString()
    }
  } catch (error) {
    throw attachErrorCode(error)
  }
}

export async function getDropReservation(token) {
  if (USE_MOCK) return mockGetReservation(token)

  try {
    const data = await request.get(`/reservations/${token}`)
    return {
      reservation: data?.reservation || data,
      serverTime: data?.serverTime || new Date().toISOString()
    }
  } catch (error) {
    throw attachErrorCode(error)
  }
}

export async function cancelDropReservation(token) {
  if (USE_MOCK) return mockCancelReservation(token)

  try {
    const data = await request.delete(`/reservations/${token}`)
    return {
      cancelled: true,
      serverTime: data?.serverTime || new Date().toISOString()
    }
  } catch (error) {
    throw attachErrorCode(error)
  }
}

export async function joinDropWaitlist(slug) {
  if (USE_MOCK) return mockJoinWaitlist(slug)

  try {
    const data = await request.post(
      `/drops/${slug}/waitlist`,
      {},
      { headers: { 'Idempotency-Key': createIdempotencyKey() } }
    )
    return {
      waitlisted: true,
      position: data?.position || 0,
      serverTime: data?.serverTime || new Date().toISOString()
    }
  } catch (error) {
    throw attachErrorCode(error)
  }
}

export { USE_MOCK }
