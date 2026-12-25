import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'

import { products } from '@/data/shop'
import { getItem, setItem } from '@/utils/storage'

const KEY = 'wishlist'

// 首次打开演示环境时给收藏夹一点内容；用户清空后会保存空数组，不会再次填充
const DEFAULT_IDS = ['airpods-max', 'flower-laptop-sleeve', 'homepod-mini']

export const useWishlistStore = defineStore('wishlist', () => {
  const stored = getItem(KEY, null)
  const ids = ref(Array.isArray(stored) ? stored : [...DEFAULT_IDS])

  watch(
    ids,
    (value) => {
      setItem(KEY, value)
    },
    { deep: true }
  )

  const items = computed(() =>
    ids.value
      .map((id) => products.find((product) => product.id === id))
      .filter(Boolean)
  )

  const count = computed(() => items.value.length)

  function has(id) {
    return ids.value.includes(String(id))
  }

  function add(id) {
    const key = String(id)
    if (!key || ids.value.includes(key)) return
    ids.value = [...ids.value, key]
  }

  function remove(id) {
    ids.value = ids.value.filter((item) => item !== String(id))
  }

  function toggle(product) {
    const id = typeof product === 'string' ? product : product?.id
    if (!id) return
    if (has(id)) remove(id)
    else add(id)
  }

  function clear() {
    ids.value = []
  }

  return { ids, items, count, has, add, remove, toggle, clear }
})
