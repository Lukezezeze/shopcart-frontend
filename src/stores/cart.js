import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'

import { CART_KEY, getItem, setItem } from '@/utils/storage'

/**
 * 购物车 store
 * 当前使用 localStorage 持久化，后端接入后可改为服务端购物车。
 */
export const useCartStore = defineStore('cart', () => {
  const items = ref(getItem(CART_KEY, []) ?? [])

  watch(
    items,
    (value) => {
      setItem(CART_KEY, value)
    },
    { deep: true }
  )

  const totalCount = computed(() =>
    items.value.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
  )

  const totalPrice = computed(() =>
    items.value.reduce(
      (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
      0
    )
  )

  const isEmpty = computed(() => items.value.length === 0)

  /**
   * 加入购物车
   * @param {{ id: string|number, name: string, price: number, image?: string, stock?: number, color?: string }} product
   * @param {number} quantity
   */
  function addItem(product, quantity = 1) {
    const count = Math.max(1, Number(quantity) || 1)
    const color = product.color || ''
    const existing = items.value.find(
      (item) => String(item.id) === String(product.id) && (item.color || '') === color
    )

    if (existing) {
      existing.quantity += count
      if (existing.stock) existing.quantity = Math.min(existing.quantity, existing.stock)
      return
    }

    items.value.push({
      id: product.id,
      name: product.name,
      price: Number(product.price) || 0,
      image: product.image || '',
      stock: product.stock ?? null,
      color,
      filter: product.filter || 'none',
      quantity: count
    })
  }

  /** 修改数量（自动限制在 1 ~ 库存之间） */
  function updateQuantity(id, quantity, color = null) {
    const item = items.value.find(
      (it) =>
        String(it.id) === String(id) && (color === null || (it.color || '') === color)
    )
    if (!item) return

    const next = Math.max(1, Math.floor(Number(quantity) || 1))
    item.quantity = item.stock ? Math.min(next, item.stock) : next
  }

  function removeItem(id, color = null) {
    items.value = items.value.filter(
      (item) =>
        !(String(item.id) === String(id) && (color === null || (item.color || '') === color))
    )
  }

  function clear() {
    items.value = []
  }

  return {
    items,
    totalCount,
    totalPrice,
    isEmpty,
    addItem,
    updateQuantity,
    removeItem,
    clear
  }
})
