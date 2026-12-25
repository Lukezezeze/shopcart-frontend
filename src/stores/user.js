import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { getProfile, login as loginApi, register as registerApi } from '@/api/modules/user'
import { USER_KEY, getItem, getToken, setItem, setToken, clearAuth } from '@/utils/storage'

export const useUserStore = defineStore('user', () => {
  const token = ref(getToken() || '')
  const userInfo = ref(getItem(USER_KEY))

  const isLoggedIn = computed(() => Boolean(token.value))
  const displayName = computed(
    () => userInfo.value?.nickname || userInfo.value?.username || '我的账户'
  )

  function persistSession(data) {
    const nextToken = data?.token || data?.accessToken
    if (!nextToken) return false

    token.value = nextToken
    userInfo.value = data?.userInfo || data?.user || null

    setToken(nextToken)
    if (userInfo.value) setItem(USER_KEY, userInfo.value)

    return true
  }

  /**
   * 登录并持久化 token
   * 约定后端返回 { token, userInfo }；字段不一致时改这里即可
   */
  async function login(payload) {
    const data = await loginApi(payload)

    if (!persistSession(data)) {
      throw new Error('登录接口未返回 token，请检查后端返回字段')
    }

    return data
  }

  /**
   * 注册
   * 后端若直接返回 token 则自动登录；否则由页面引导用户去登录
   */
  async function register(payload) {
    const data = await registerApi(payload)
    persistSession(data)
    return data
  }

  /** 刷新用户信息 */
  async function fetchProfile() {
    const data = await getProfile()
    userInfo.value = data
    setItem(USER_KEY, data)
    return data
  }

  /** 本地更新资料（演示环境；接后端时替换为 updateProfile 接口） */
  function updateProfileLocal(patch) {
    userInfo.value = { ...(userInfo.value || {}), ...patch }
    setItem(USER_KEY, userInfo.value)
    return userInfo.value
  }

  function logout() {
    token.value = ''
    userInfo.value = null
    clearAuth()
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    displayName,
    login,
    register,
    fetchProfile,
    updateProfileLocal,
    logout
  }
})
