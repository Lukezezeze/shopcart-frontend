const PREFIX = 'mall_'

export const TOKEN_KEY = 'token'
export const USER_KEY = 'user_info'
export const CART_KEY = 'cart_items'

function resolveKey(key) {
  return `${PREFIX}${key}`
}

/**
 * 读取本地存储中的 JSON 数据
 * @param {string} key 不带前缀的键名
 * @param {*} fallback 读取失败或不存在时的默认值
 */
export function getItem(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(resolveKey(key))
    if (raw === null || raw === '') return fallback
    return JSON.parse(raw)
  } catch (error) {
    console.warn(`[storage] 读取 ${key} 失败：`, error)
    return fallback
  }
}

export function setItem(key, value) {
  try {
    window.localStorage.setItem(resolveKey(key), JSON.stringify(value))
  } catch (error) {
    console.warn(`[storage] 写入 ${key} 失败：`, error)
  }
}

export function removeItem(key) {
  window.localStorage.removeItem(resolveKey(key))
}

export const getToken = () => getItem(TOKEN_KEY, '')
export const setToken = (token) => setItem(TOKEN_KEY, token || '')

export function clearAuth() {
  removeItem(TOKEN_KEY)
  removeItem(USER_KEY)
}
