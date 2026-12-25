import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { ElMessage } from 'element-plus'

import {
  cancelDropReservation,
  getDrop,
  getDropList,
  getDropReservation,
  getDropStatus,
  joinDropWaitlist,
  reserveDrop,
  setDropReminder
} from '@/api/modules/drop'

/**
 * DROP 场次 store
 * ------------------------------------------------------------------
 * 页面只消费这里的状态，不自己算“开抢了没有”。
 * 所有时间都以接口返回的 serverTime 为准，避免用户改本地时间。
 */
export const useDropStore = defineStore('drop', () => {
  const drops = ref([])
  const current = ref(null)
  const loadingList = ref(false)
  const loadingDrop = ref(false)
  const actionLoading = ref(false)
  const error = ref('')
  const serverOffset = ref(0)
  const now = ref(Date.now())
  const reservation = ref(null)
  const reminder = ref({ reminded: false, channel: '' })
  const waitlisted = ref(false)

  let ticker = null
  let clockUsers = 0

  const serverNow = computed(() => now.value + serverOffset.value)

  function syncServerTime(serverTime) {
    const time = new Date(serverTime).getTime()
    if (Number.isFinite(time)) {
      serverOffset.value = time - Date.now()
    }
  }

  function startClock() {
    clockUsers += 1
    if (ticker) return
    ticker = window.setInterval(() => {
      now.value = Date.now()
    }, 1000)
  }

  function stopClock() {
    clockUsers = Math.max(0, clockUsers - 1)
    if (clockUsers === 0 && ticker) {
      window.clearInterval(ticker)
      ticker = null
    }
  }

  function updateListStatus(slug, status, stock) {
    const item = drops.value.find((drop) => drop.slug === slug)
    if (!item) return
    if (status) item.status = status
    if (stock) item.stock = stock
  }

  async function loadList(params = {}) {
    loadingList.value = true
    error.value = ''
    try {
      const result = await getDropList(params)
      syncServerTime(result.serverTime)
      drops.value = result.drops || []
      return drops.value
    } catch (err) {
      error.value = err?.message || '场次加载失败'
      throw err
    } finally {
      loadingList.value = false
    }
  }

  async function loadDrop(slug) {
    loadingDrop.value = true
    error.value = ''
    reservation.value = null
    try {
      const result = await getDrop(slug)
      syncServerTime(result.serverTime)
      current.value = result.drop
      reminder.value = {
        reminded: Boolean(result.drop?.userState?.reminded),
        channel: result.drop?.userState?.reminderChannel || ''
      }
      reservation.value = result.drop?.userState?.reservation || null
      waitlisted.value = Boolean(result.drop?.userState?.waitlisted)
      return result.drop
    } catch (err) {
      current.value = null
      error.value = err?.message || '场次加载失败'
      throw err
    } finally {
      loadingDrop.value = false
    }
  }

  async function refreshStatus(slug) {
    if (!slug) return null
    try {
      const result = await getDropStatus(slug)
      syncServerTime(result.serverTime)

      if (current.value && current.value.slug === slug) {
        if (result.status) current.value.status = result.status
        if (result.schedule) current.value.schedule = { ...current.value.schedule, ...result.schedule }
        if (result.stock) current.value.stock = { ...current.value.stock, ...result.stock }
        if (result.queue) current.value.queue = { ...current.value.queue, ...result.queue }
      }

      updateListStatus(slug, result.status, result.stock)
      return result
    } catch {
      // 轮询失败不打断页面，下一轮继续
      return null
    }
  }

  async function setReminder(channel = 'inapp') {
    if (!current.value) return null
    actionLoading.value = true
    try {
      const result = await setDropReminder(current.value.slug, channel)
      syncServerTime(result.serverTime)
      reminder.value = { reminded: true, channel: result.channel || channel }
      if (current.value) {
        current.value.userState = {
          ...current.value.userState,
          reminded: true,
          reminderChannel: result.channel || channel
        }
        if (result.count) current.value.reminder.count = result.count
      }
      ElMessage.success('已设置提醒，开抢前会通知你')
      return result
    } catch (err) {
      ElMessage.error(err?.message || '设置提醒失败')
      throw err
    } finally {
      actionLoading.value = false
    }
  }

  async function reserve() {
    if (!current.value) return null
    actionLoading.value = true
    try {
      const result = await reserveDrop(current.value.slug)
      syncServerTime(result.serverTime)
      reservation.value = result.reservation
      return result.reservation
    } catch (err) {
      ElMessage.error(err?.message || '抢购失败，请稍后重试')
      throw err
    } finally {
      actionLoading.value = false
    }
  }

  function applyReservedStock() {
    if (!current.value?.stock) return
    current.value.stock.remaining = Math.max(0, current.value.stock.remaining - 1)
    current.value.stock.soldPercent = Math.min(
      100,
      Math.round(
        ((current.value.stock.total - current.value.stock.remaining) /
          current.value.stock.total) *
          100
      )
    )
    updateListStatus(current.value.slug, null, current.value.stock)
  }

  async function pollReservation() {
    if (!reservation.value?.token) return null
    const previousStatus = reservation.value.status
    try {
      const result = await getDropReservation(reservation.value.token)
      syncServerTime(result.serverTime)
      reservation.value = result.reservation

      if (previousStatus !== 'reserved' && result.reservation?.status === 'reserved') {
        applyReservedStock()
      }

      return result.reservation
    } catch (err) {
      if (err?.code === 'RESERVATION_NOT_FOUND') {
        reservation.value = null
      }
      throw err
    }
  }

  async function cancelReservation() {
    if (!reservation.value?.token) return
    try {
      await cancelDropReservation(reservation.value.token)
    } finally {
      reservation.value = null
    }
  }

  async function joinWaitlist() {
    if (!current.value) return null
    actionLoading.value = true
    try {
      const result = await joinDropWaitlist(current.value.slug)
      syncServerTime(result.serverTime)
      waitlisted.value = true
      if (current.value) {
        current.value.userState = { ...current.value.userState, waitlisted: true }
      }
      ElMessage.success('已加入候补，有库存释放会通知你')
      return result
    } catch (err) {
      ElMessage.error(err?.message || '加入候补失败')
      throw err
    } finally {
      actionLoading.value = false
    }
  }

  function resetCurrent() {
    current.value = null
    reservation.value = null
    reminder.value = { reminded: false, channel: '' }
    waitlisted.value = false
    error.value = ''
  }

  return {
    drops,
    current,
    loadingList,
    loadingDrop,
    actionLoading,
    error,
    serverNow,
    reservation,
    reminder,
    waitlisted,
    loadList,
    loadDrop,
    refreshStatus,
    setReminder,
    reserve,
    pollReservation,
    cancelReservation,
    joinWaitlist,
    startClock,
    stopClock,
    resetCurrent
  }
})
