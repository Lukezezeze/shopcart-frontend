/**
 * 本地演示用账号服务（仅在 VITE_USE_MOCK_AUTH=true 时启用）。
 *
 * 账号数据保存在 localStorage，密码为明文，仅用于前端原型演示，
 * 接入真实后端后请把 VITE_USE_MOCK_AUTH 设为 false。
 */
import { getItem, setItem } from '@/utils/storage'

const USERS_KEY = 'mock_users'

export const MOCK_DEMO_ACCOUNT = Object.freeze({
  email: 'demo@shopcart.com',
  password: 'shop1234'
})

const DEMO_USER = {
  id: 'mock-demo',
  nickname: 'Shopcart 体验官',
  email: MOCK_DEMO_ACCOUNT.email,
  phone: '13800138000',
  avatar: ''
}

function delay(ms = 480) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

function readUsers() {
  const value = getItem(USERS_KEY, [])
  return Array.isArray(value) ? value : []
}

function writeUsers(users) {
  setItem(USERS_KEY, users)
}

function ensureDemoUser() {
  const users = readUsers()
  const exists = users.some(
    (user) => String(user.email || '').toLowerCase() === MOCK_DEMO_ACCOUNT.email
  )

  if (!exists) {
    users.push({ ...DEMO_USER, password: MOCK_DEMO_ACCOUNT.password })
    writeUsers(users)
  }
}

function toProfile(user) {
  return {
    id: user.id,
    nickname: user.nickname,
    email: user.email,
    phone: user.phone,
    avatar: user.avatar || ''
  }
}

function issueToken(user) {
  return `mock.${user.id}.${Date.now().toString(36)}`
}

function authError(message) {
  const error = new Error(message)
  error.code = 'MOCK_AUTH_ERROR'
  return error
}

function matchesAccount(user, identifier) {
  const value = String(identifier || '')
    .trim()
    .toLowerCase()

  if (!value) return false

  return (
    String(user.email || '').toLowerCase() === value ||
    String(user.phone || '').trim() === value
  )
}

export async function mockLogin({ email, phone, account, password } = {}) {
  ensureDemoUser()
  await delay()

  const identifier = account || email || phone
  const user = readUsers().find((item) => matchesAccount(item, identifier))

  if (!user || user.password !== password) {
    throw authError('邮箱、手机号或密码不正确')
  }

  return { token: issueToken(user), userInfo: toProfile(user) }
}

export async function mockRegister({ nickname, email, password } = {}) {
  ensureDemoUser()
  await delay()

  const normalizedEmail = String(email || '')
    .trim()
    .toLowerCase()
  const users = readUsers()

  if (users.some((user) => String(user.email || '').toLowerCase() === normalizedEmail)) {
    throw authError('该邮箱已被注册，请直接登录')
  }

  const user = {
    id: `mock-${Date.now().toString(36)}`,
    nickname: String(nickname || '').trim(),
    email: normalizedEmail,
    phone: '',
    password,
    avatar: ''
  }

  users.push(user)
  writeUsers(users)

  return { token: issueToken(user), userInfo: toProfile(user) }
}

export async function mockRequestPasswordReset({ email } = {}) {
  ensureDemoUser()
  await delay(620)

  // 无论邮箱是否注册都返回成功，避免暴露账号是否存在
  return { email: String(email || '').trim(), sent: true }
}
