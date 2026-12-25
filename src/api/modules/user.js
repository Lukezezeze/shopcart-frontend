import request from '@/api/request'
import { mockLogin, mockRegister, mockRequestPasswordReset } from '@/mocks/auth'

/**
 * 认证接口
 *
 * 演示环境（VITE_USE_MOCK_AUTH=true）走本地 mock，方便在没有后端时体验完整流程；
 * 接入真实后端后把该变量设为 false，接口路径按后端约定调整即可。
 */
const USE_MOCK_AUTH = import.meta.env.VITE_USE_MOCK_AUTH === 'true'

/** 账号密码登录，约定返回 { token, userInfo } */
export function login(data) {
  if (USE_MOCK_AUTH) return mockLogin(data)
  return request.post('/auth/login', data)
}

/** 注册，约定返回 { token, userInfo }；不返回 token 时页面会引导用户登录 */
export function register(data) {
  if (USE_MOCK_AUTH) return mockRegister(data)
  return request.post('/auth/register', data)
}

/** 发送重置密码邮件 */
export function requestPasswordReset(data) {
  if (USE_MOCK_AUTH) return mockRequestPasswordReset(data)
  return request.post('/auth/password/reset-request', data)
}

/** 获取当前登录用户信息 */
export function getProfile() {
  return request.get('/user/profile')
}

/** 修改当前用户信息 */
export function updateProfile(data) {
  return request.put('/user/profile', data)
}

/** 退出登录（后端如果使用无状态 token，可以不调用） */
export function logout() {
  if (USE_MOCK_AUTH) return Promise.resolve({ success: true })
  return request.post('/auth/logout')
}
