import axios from 'axios'
import { ElMessage } from 'element-plus'

import { getToken, clearAuth } from '@/utils/storage'

const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000
})

let authErrorShown = false

function redirectToLogin() {
  if (window.location.pathname.startsWith('/login')) return
  const redirect = encodeURIComponent(window.location.pathname + window.location.search)
  window.location.href = `/login?redirect=${redirect}`
}

function handledError(message, code) {
  const error = new Error(message)
  error.handled = true
  if (code) error.code = code
  return error
}

// 登录/注册/找回密码接口的 401 属于“凭证错误”，不能当作登录态过期处理
function isAuthRequest(config) {
  const url = String(config?.url || '')
  return /\/auth\/(login|register|password\/reset-request)(\?|$)/.test(url)
}

// 请求拦截器：自动携带 token
service.interceptors.request.use(
  (config) => {
    const token = getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// 响应拦截器：统一解包数据、统一错误提示
service.interceptors.response.use(
  (response) => {
    // 文件下载等二进制响应直接返回
    if (
      response.config.responseType === 'blob' ||
      response.config.responseType === 'arraybuffer'
    ) {
      return response.data
    }

    const payload = response.data

    // 约定后端返回 { code, message, data }；如果后端没有这层包装则原样返回
    if (payload && typeof payload === 'object' && 'code' in payload) {
      const successCodes = [0, 200]
      if (successCodes.includes(payload.code)) {
        return payload.data
      }
      ElMessage.error(payload.message || '请求失败')
      return Promise.reject(handledError(payload.message || '请求失败', payload.code))
    }

    return payload
  },
  (error) => {
    const status = error.response?.status
    const message = error.response?.data?.message
    const businessCode = error.response?.data?.code
    if (businessCode) error.code = businessCode

    if (status === 401 && isAuthRequest(error.config)) {
      const fallback = String(error.config?.url || '').includes('/auth/login')
        ? '账号或密码不正确'
        : '认证失败，请检查填写的信息'
      ElMessage.error(message || fallback)
      error.handled = true
      return Promise.reject(error)
    }

    if (status === 401) {
      clearAuth()
      if (!authErrorShown) {
        authErrorShown = true
        ElMessage.error('登录已过期，请重新登录')
        setTimeout(redirectToLogin, 600)
      }
      error.handled = true
      return Promise.reject(error)
    }

    if (status === 403) {
      ElMessage.error(message || '没有权限执行该操作')
    } else if (status === 404) {
      ElMessage.error(message || '请求的接口不存在')
    } else if (status >= 500) {
      ElMessage.error(message || '服务器开小差了，请稍后再试')
    } else if (error.code === 'ECONNABORTED') {
      ElMessage.error('请求超时，请检查网络')
    } else {
      ElMessage.error(message || error.message || '网络异常，请检查后端服务是否启动')
    }

    error.handled = true
    return Promise.reject(error)
  }
)

export default service
