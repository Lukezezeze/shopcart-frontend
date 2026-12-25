<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

import { requestPasswordReset } from '@/api/modules/user'
import AuthField from '@/components/auth/AuthField.vue'
import { MOCK_DEMO_ACCOUNT } from '@/mocks/auth'
import { useUserStore } from '@/stores/user'
import { getItem, removeItem, setItem } from '@/utils/storage'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^1[3-9]\d{9}$/
const REMEMBER_KEY = 'remember_account'
const isMockAuth = import.meta.env.VITE_USE_MOCK_AUTH === 'true'

const HEADINGS = {
  login: {
    eyebrow: 'WELCOME BACK',
    title: '欢迎回来',
    subtitle: '登录后即可查看订单、收藏与会员专享权益。'
  },
  register: {
    eyebrow: 'JOIN SHOPCART',
    title: '创建您的账户',
    subtitle: '只需 30 秒，开启全球严选好物与会员专属礼遇。'
  },
  reset: {
    eyebrow: 'ACCOUNT RECOVERY',
    title: '找回密码',
    subtitle: '输入注册邮箱，我们会发送一封重置密码的邮件。'
  }
}

const MODES = ['login', 'register', 'reset']

function normalizeMode(value) {
  return MODES.includes(value) ? value : 'login'
}

const mode = ref(normalizeMode(route.query.mode))
const submitting = ref(false)
const resetSent = ref(false)

const loginForm = reactive({ account: '', password: '', remember: false })
const registerForm = reactive({
  nickname: '',
  email: '',
  password: '',
  confirmPassword: '',
  agreed: false
})
const resetForm = reactive({ email: '' })

const loginErrors = reactive({ account: '', password: '' })
const registerErrors = reactive({
  nickname: '',
  email: '',
  password: '',
  confirmPassword: '',
  agreed: ''
})
const resetErrors = reactive({ email: '' })

const heading = computed(() => HEADINGS[mode.value])
const currentYear = new Date().getFullYear()

const strengthLevels = [
  { label: '弱', bar: 'bg-red-400', text: 'text-red-500' },
  { label: '中等', bar: 'bg-amber-400', text: 'text-amber-600' },
  { label: '良好', bar: 'bg-emerald-500', text: 'text-emerald-600' },
  { label: '很强', bar: 'bg-teal-500', text: 'text-teal-600' }
]

const passwordStrength = computed(() => {
  const value = registerForm.password
  if (!value) return null

  let score = 0
  if (value.length >= 8) score += 1
  if (value.length >= 12) score += 1
  if (/[a-z]/.test(value)) score += 1
  if (/[A-Z]/.test(value)) score += 1
  if (/\d/.test(value)) score += 1
  if (/[^A-Za-z0-9]/.test(value)) score += 1

  const level = score <= 2 ? 0 : score <= 3 ? 1 : score <= 5 ? 2 : 3
  const meta = strengthLevels[level]

  return { ...meta, level, segments: level + 1 }
})

function clearErrors() {
  Object.keys(loginErrors).forEach((key) => {
    loginErrors[key] = ''
  })
  Object.keys(registerErrors).forEach((key) => {
    registerErrors[key] = ''
  })
  Object.keys(resetErrors).forEach((key) => {
    resetErrors[key] = ''
  })
}

function switchMode(next) {
  if (next === mode.value) return

  mode.value = next
  resetSent.value = false
  clearErrors()

  if (next === 'reset') {
    const account = loginForm.account.trim()
    resetForm.email = EMAIL_RE.test(account) ? account : ''
  }

  const query = { ...route.query }
  if (next === 'login') {
    delete query.mode
  } else {
    query.mode = next
  }

  router.replace({ name: 'login', query })
}

function resolveRedirect() {
  const redirect = route.query.redirect
  if (typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')) {
    return redirect
  }
  return '/'
}

function validateLoginAccount() {
  const value = loginForm.account.trim()

  if (!value) {
    loginErrors.account = '请输入邮箱或手机号'
  } else if (!EMAIL_RE.test(value) && !PHONE_RE.test(value)) {
    loginErrors.account = '请输入有效的邮箱或手机号'
  } else {
    loginErrors.account = ''
  }

  return !loginErrors.account
}

function validateLoginPassword() {
  const value = loginForm.password

  if (!value) {
    loginErrors.password = '请输入登录密码'
  } else {
    loginErrors.password = ''
  }

  return !loginErrors.password
}

function validateLogin() {
  const accountValid = validateLoginAccount()
  const passwordValid = validateLoginPassword()
  return accountValid && passwordValid
}

async function handleLogin() {
  if (submitting.value || !validateLogin()) return

  submitting.value = true
  try {
    const account = loginForm.account.trim()
    const payload = { password: loginForm.password }
    if (EMAIL_RE.test(account)) {
      payload.email = account
    } else {
      payload.phone = account
    }

    await userStore.login(payload)

    if (loginForm.remember) {
      setItem(REMEMBER_KEY, account)
    } else {
      removeItem(REMEMBER_KEY)
    }

    ElMessage.success('登录成功，欢迎回来')
    await router.replace(resolveRedirect())
  } catch (error) {
    // request.js 已统一提示网络/接口错误
    if (!error?.handled) {
      ElMessage.error(error?.message || '登录失败，请稍后重试')
    }
  } finally {
    submitting.value = false
  }
}

function validateNickname() {
  const value = registerForm.nickname.trim()

  if (!value) {
    registerErrors.nickname = '请输入昵称'
  } else if (value.length < 2 || value.length > 20) {
    registerErrors.nickname = '昵称长度需为 2-20 个字符'
  } else {
    registerErrors.nickname = ''
  }

  return !registerErrors.nickname
}

function validateRegisterEmail() {
  const value = registerForm.email.trim()

  if (!value) {
    registerErrors.email = '请输入电子邮箱'
  } else if (!EMAIL_RE.test(value)) {
    registerErrors.email = '请输入有效的电子邮箱地址'
  } else {
    registerErrors.email = ''
  }

  return !registerErrors.email
}

function validateRegisterPassword() {
  const value = registerForm.password

  if (!value) {
    registerErrors.password = '请设置登录密码'
  } else if (value.length < 8) {
    registerErrors.password = '密码至少需要 8 位'
  } else if (value.length > 32) {
    registerErrors.password = '密码最多 32 位'
  } else if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
    registerErrors.password = '密码需同时包含字母和数字'
  } else {
    registerErrors.password = ''
  }

  if (registerForm.confirmPassword) validateConfirmPassword()

  return !registerErrors.password
}

function validateConfirmPassword() {
  const value = registerForm.confirmPassword

  if (!value) {
    registerErrors.confirmPassword = '请再次输入密码'
  } else if (value !== registerForm.password) {
    registerErrors.confirmPassword = '两次输入的密码不一致'
  } else {
    registerErrors.confirmPassword = ''
  }

  return !registerErrors.confirmPassword
}

function onRegisterPasswordInput() {
  registerErrors.password = ''
  if (registerForm.confirmPassword) validateConfirmPassword()
}

function validateRegister() {
  const nicknameValid = validateNickname()
  const emailValid = validateRegisterEmail()
  const passwordValid = validateRegisterPassword()
  const confirmValid = validateConfirmPassword()

  if (!registerForm.agreed) {
    registerErrors.agreed = '请先阅读并同意服务条款与隐私政策'
  } else {
    registerErrors.agreed = ''
  }

  return nicknameValid && emailValid && passwordValid && confirmValid && !registerErrors.agreed
}

async function handleRegister() {
  if (submitting.value || !validateRegister()) return

  submitting.value = true
  try {
    const email = registerForm.email.trim()
    await userStore.register({
      nickname: registerForm.nickname.trim(),
      email,
      password: registerForm.password
    })

    if (userStore.isLoggedIn) {
      ElMessage.success('注册成功，欢迎加入 Shopcart')
      await router.replace(resolveRedirect())
      return
    }

    // 后端注册接口不返回 token 时，引导用户用新账号登录
    ElMessage.success('注册成功，请使用新账号登录')
    loginForm.account = email
    loginForm.password = ''
    switchMode('login')
  } catch (error) {
    if (!error?.handled) {
      ElMessage.error(error?.message || '注册失败，请稍后重试')
    }
  } finally {
    submitting.value = false
  }
}

function validateResetEmail() {
  const value = resetForm.email.trim()

  if (!value) {
    resetErrors.email = '请输入注册邮箱'
  } else if (!EMAIL_RE.test(value)) {
    resetErrors.email = '请输入有效的电子邮箱地址'
  } else {
    resetErrors.email = ''
  }

  return !resetErrors.email
}

async function handleReset() {
  if (submitting.value || !validateResetEmail()) return

  submitting.value = true
  try {
    const email = resetForm.email.trim()
    await requestPasswordReset({ email })
    resetForm.email = email
    resetSent.value = true
    ElMessage.success('重置邮件已发送，请查收')
  } catch (error) {
    if (!error?.handled) {
      ElMessage.error(error?.message || '发送失败，请稍后重试')
    }
  } finally {
    submitting.value = false
  }
}

function fillDemoAccount() {
  loginForm.account = MOCK_DEMO_ACCOUNT.email
  loginForm.password = MOCK_DEMO_ACCOUNT.password
  loginErrors.account = ''
  loginErrors.password = ''
}

function socialLogin(provider) {
  ElMessage.info(`${provider} 登录尚未接入，请使用邮箱或手机号登录`)
}

function showLegal(name) {
  ElMessage.info(`${name}页面正在完善中，正式上线后可在此查看完整内容`)
}

function showSupport() {
  ElMessage.info('在线客服暂未接入，可发送邮件至 support@shopcart.com')
}

onMounted(() => {
  const saved = getItem(REMEMBER_KEY, '')
  if (typeof saved === 'string' && saved) {
    loginForm.account = saved
    loginForm.remember = true
  }
})

watch(
  () => route.query.mode,
  (value) => {
    const next = normalizeMode(value)
    if (next === mode.value) return

    mode.value = next
    resetSent.value = false
    clearErrors()
  }
)
</script>

<template>
  <div class="flex min-h-screen w-full flex-col bg-white font-sans lg:flex-row">
    <!-- 左侧品牌区 -->
    <section
      class="relative flex min-h-[320px] w-full flex-col justify-between overflow-hidden border-b border-emerald-950/60 bg-[#081410] p-8 text-white sm:min-h-[520px] sm:p-12 lg:min-h-screen lg:w-1/2 lg:border-b-0 lg:border-r lg:p-16"
    >
      <div class="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
        <img
          src="/images/login-hero.png"
          alt=""
          class="h-full w-full object-cover object-center"
        />
        <div
          class="absolute inset-0 bg-gradient-to-t from-[#081410] via-[#081410]/75 to-[#081410]/40 backdrop-blur-[1px]"
        ></div>
        <div class="grid-pattern absolute inset-0 opacity-40"></div>
      </div>

      <div class="relative z-10 flex items-center justify-between">
        <RouterLink to="/" class="group flex items-center gap-3" aria-label="Shopcart 首页">
          <div
            class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-white shadow-lg shadow-emerald-900/40 backdrop-blur-md transition-colors group-hover:bg-emerald-600"
          >
            <svg class="h-5 w-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"
              />
            </svg>
          </div>
          <span class="text-2xl font-bold tracking-tight text-white drop-shadow-sm">Shopcart</span>
        </RouterLink>

        <div
          class="hidden items-center gap-2 rounded-full border border-white/20 bg-black/40 px-3.5 py-1.5 text-xs font-medium text-emerald-300 shadow-sm backdrop-blur-md sm:inline-flex"
        >
          <span class="h-2 w-2 animate-pulse rounded-full bg-emerald-400"></span>
          Shopcart 会员臻选计划
        </div>
      </div>

      <div class="relative z-10 my-auto max-w-xl py-8 sm:py-12 lg:py-16">
        <h1
          class="mb-6 text-3xl font-extrabold leading-[1.2] tracking-tight text-white drop-shadow sm:text-4xl lg:text-5xl"
        >
          探索全球严选好物，<br />
          <span
            class="bg-gradient-to-r from-emerald-400 via-teal-300 to-green-200 bg-clip-text text-transparent"
          >
            开启愉悦品质生活。
          </span>
        </h1>
        <p class="mb-10 max-w-lg text-base leading-relaxed text-gray-200 drop-shadow-sm sm:text-lg">
          一键登录或快速开启新账户，享受海量精选商品、闪电安全结算以及专享会员权益。
        </p>

        <div
          class="hidden grid-cols-1 gap-5 border-t border-white/20 pt-8 backdrop-blur-sm sm:grid sm:grid-cols-2"
        >
          <div class="flex items-start space-x-3.5">
            <div
              class="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl border border-emerald-400/30 bg-black/40 text-emerald-400 backdrop-blur-md"
            >
              <svg
                class="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M5 13l4 4L19 7" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" />
              </svg>
            </div>
            <div>
              <p class="text-sm font-semibold text-white drop-shadow-sm">官方正品保证</p>
              <p class="mt-1 text-xs text-gray-300">严格供应链筛选与权威质检认证</p>
            </div>
          </div>

          <div class="flex items-start space-x-3.5">
            <div
              class="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl border border-emerald-400/30 bg-black/40 text-emerald-400 backdrop-blur-md"
            >
              <svg
                class="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2.5"
                />
              </svg>
            </div>
            <div>
              <p class="text-sm font-semibold text-white drop-shadow-sm">端到端数据加密</p>
              <p class="mt-1 text-xs text-gray-300">最高标准保护支付与个人隐私</p>
            </div>
          </div>
        </div>
      </div>

      <div
        class="relative z-10 hidden flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-6 text-xs text-gray-300 sm:flex"
      >
        <div class="flex items-center space-x-3">
          <div class="flex -space-x-2">
            <div
              class="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#081410] bg-emerald-600 text-xs font-bold text-white shadow"
            >
              S
            </div>
            <div
              class="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#081410] bg-teal-600 text-xs font-bold text-white shadow"
            >
              C
            </div>
            <div
              class="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#081410] bg-emerald-800 text-xs font-bold text-white shadow"
            >
              +
            </div>
          </div>
          <span>
            已有超过 <strong class="font-medium text-white">3,200,000+</strong> 消费者信赖选择
          </span>
        </div>
        <div class="font-mono text-[11px] tracking-wider text-emerald-300/80">
          SHOPCART GLOBAL SECURED
        </div>
      </div>
    </section>

    <!-- 右侧登录 / 注册表单 -->
    <section
      class="relative flex w-full flex-col justify-between overflow-hidden bg-white p-6 sm:p-10 lg:min-h-screen lg:w-1/2 lg:p-14"
    >
      <div
        class="pointer-events-none absolute -right-28 -top-28 h-80 w-80 rounded-full bg-emerald-50 blur-3xl"
        aria-hidden="true"
      ></div>

      <div class="relative flex w-full items-center justify-between text-sm">
        <div class="flex items-center space-x-2 lg:hidden">
          <div class="h-2.5 w-2.5 rounded-full bg-emerald-600"></div>
          <span class="font-bold tracking-tight text-gray-900">Shopcart</span>
        </div>
        <div class="hidden lg:block"></div>

        <nav class="ml-auto flex items-center space-x-6 text-sm">
          <button
            type="button"
            class="text-gray-500 transition-colors hover:text-gray-900"
            @click="showSupport"
          >
            帮助中心
          </button>
          <RouterLink
            to="/"
            class="inline-flex items-center font-medium text-emerald-700 transition-colors hover:text-emerald-800"
          >
            返回商场
            <svg class="ml-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" />
            </svg>
          </RouterLink>
        </nav>
      </div>

      <div class="relative mx-auto my-8 w-full max-w-[440px] py-4 lg:my-auto lg:py-8">
        <div class="mb-7 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="h-2.5 w-2.5 rounded-full bg-brand shadow-[0_0_0_4px_rgba(0,88,56,0.08)]"></span>
            <span class="text-sm font-bold uppercase tracking-[0.2em] text-brand">Shopcart</span>
          </div>
          <span
            class="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-[11px] font-semibold text-brand"
          >
            <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
              />
            </svg>
            安全登录
          </span>
        </div>

        <div class="mb-7">
          <p class="mb-2 text-[11px] font-bold uppercase tracking-[0.22em] text-emerald-600">
            {{ heading.eyebrow }}
          </p>
          <h2 class="text-[30px] font-extrabold leading-tight tracking-tight text-gray-900 sm:text-[34px]">
            {{ heading.title }}
          </h2>
          <p class="mt-2.5 text-sm leading-relaxed text-gray-500">{{ heading.subtitle }}</p>
        </div>

        <div
          v-if="mode !== 'reset'"
          class="relative mb-7 grid grid-cols-2 rounded-xl bg-gray-100 p-1"
          role="tablist"
          aria-label="登录或注册"
        >
          <span
            class="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-lg bg-white shadow-sm transition-transform duration-300 ease-out"
            :class="mode === 'register' ? 'translate-x-full' : ''"
            aria-hidden="true"
          ></span>
          <button
            type="button"
            role="tab"
            :aria-selected="mode === 'login'"
            class="relative z-10 rounded-lg py-2.5 text-sm font-semibold transition-colors"
            :class="mode === 'login' ? 'text-brand' : 'text-gray-500 hover:text-gray-800'"
            @click="switchMode('login')"
          >
            登录
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="mode === 'register'"
            class="relative z-10 rounded-lg py-2.5 text-sm font-semibold transition-colors"
            :class="mode === 'register' ? 'text-brand' : 'text-gray-500 hover:text-gray-800'"
            @click="switchMode('register')"
          >
            注册
          </button>
        </div>

        <Transition name="auth-swap" mode="out-in">
          <!-- 登录 -->
          <form
            v-if="mode === 'login'"
            key="login"
            class="space-y-4"
            novalidate
            @submit.prevent="handleLogin"
          >
            <AuthField
              id="login-account"
              v-model="loginForm.account"
              label="邮箱 / 手机号"
              placeholder="请输入邮箱或手机号"
              autocomplete="username"
              :error="loginErrors.account"
              required
              @input="loginErrors.account = ''"
              @blur="validateLoginAccount"
            >
              <template #icon>
                <svg class="h-[18px] w-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="1.8"
                  />
                </svg>
              </template>
            </AuthField>

            <AuthField
              id="login-password"
              v-model="loginForm.password"
              label="密码"
              type="password"
              placeholder="请输入登录密码"
              autocomplete="current-password"
              :error="loginErrors.password"
              required
              maxlength="64"
              @input="loginErrors.password = ''"
              @blur="validateLoginPassword"
            >
              <template #icon>
                <svg class="h-[18px] w-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="1.8"
                  />
                </svg>
              </template>
              <template #label-extra>
                <button
                  type="button"
                  class="text-xs font-semibold text-brand transition-colors hover:text-brand-dark"
                  @click="switchMode('reset')"
                >
                  忘记密码？
                </button>
              </template>
            </AuthField>

            <label
              class="flex w-fit cursor-pointer select-none items-center gap-2 pt-0.5 text-sm text-gray-600"
            >
              <input
                v-model="loginForm.remember"
                type="checkbox"
                class="h-4 w-4 rounded border-gray-300 accent-brand focus:ring-brand/40"
              />
              记住账号
            </label>

            <button
              type="submit"
              class="group flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/20 transition-all duration-200 hover:bg-brand-dark hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
              :disabled="submitting"
            >
              <svg
                v-if="submitting"
                class="h-4 w-4 animate-spin"
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" />
                <path class="opacity-90" d="M12 2a10 10 0 0110 10" stroke="currentColor" stroke-linecap="round" stroke-width="3" />
              </svg>
              {{ submitting ? '正在登录…' : '登录' }}
              <svg
                v-if="!submitting"
                class="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M5 12h14m-6-6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" />
              </svg>
            </button>

            <div
              v-if="isMockAuth"
              class="flex flex-col gap-2.5 rounded-xl border border-dashed border-emerald-300/80 bg-brand-soft/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div class="text-xs leading-relaxed text-emerald-900/70">
                <p class="font-semibold text-brand">演示账号</p>
                <p class="font-mono text-[11px]">
                  {{ MOCK_DEMO_ACCOUNT.email }} · {{ MOCK_DEMO_ACCOUNT.password }}
                </p>
              </div>
              <button
                type="button"
                class="inline-flex flex-none items-center justify-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-brand shadow-sm ring-1 ring-emerald-200 transition-colors hover:bg-brand-soft"
                @click="fillDemoAccount"
              >
                一键填入
              </button>
            </div>
          </form>

          <!-- 注册 -->
          <form
            v-else-if="mode === 'register'"
            key="register"
            class="space-y-4"
            novalidate
            @submit.prevent="handleRegister"
          >
            <AuthField
              id="register-nickname"
              v-model="registerForm.nickname"
              label="昵称"
              placeholder="给自己取个昵称（2-20 个字符）"
              autocomplete="nickname"
              :error="registerErrors.nickname"
              required
              maxlength="20"
              @input="registerErrors.nickname = ''"
              @blur="validateNickname"
            >
              <template #icon>
                <svg class="h-[18px] w-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="1.8"
                  />
                </svg>
              </template>
            </AuthField>

            <AuthField
              id="register-email"
              v-model="registerForm.email"
              label="电子邮箱"
              type="email"
              placeholder="用于登录与接收订单通知"
              autocomplete="email"
              :error="registerErrors.email"
              required
              maxlength="80"
              @input="registerErrors.email = ''"
              @blur="validateRegisterEmail"
            >
              <template #icon>
                <svg class="h-[18px] w-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="1.8"
                  />
                </svg>
              </template>
            </AuthField>

            <div>
              <AuthField
                id="register-password"
                v-model="registerForm.password"
                label="设置密码"
                type="password"
                placeholder="至少 8 位，包含字母和数字"
                autocomplete="new-password"
                :error="registerErrors.password"
                required
                maxlength="32"
                @input="onRegisterPasswordInput"
                @blur="validateRegisterPassword"
              >
                <template #icon>
                  <svg class="h-[18px] w-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.8"
                    />
                  </svg>
                </template>
              </AuthField>

              <div v-if="passwordStrength" class="mt-2 flex items-center gap-2.5">
                <div class="flex flex-1 gap-1.5">
                  <span
                    v-for="segment in 4"
                    :key="segment"
                    class="h-1.5 flex-1 rounded-full transition-colors duration-300"
                    :class="segment <= passwordStrength.segments ? passwordStrength.bar : 'bg-gray-200'"
                  ></span>
                </div>
                <span class="w-8 text-right text-[11px] font-semibold" :class="passwordStrength.text">
                  {{ passwordStrength.label }}
                </span>
              </div>
            </div>

            <AuthField
              id="register-confirm"
              v-model="registerForm.confirmPassword"
              label="确认密码"
              type="password"
              placeholder="请再次输入密码"
              autocomplete="new-password"
              :error="registerErrors.confirmPassword"
              required
              maxlength="32"
              @input="registerErrors.confirmPassword = ''"
              @blur="validateConfirmPassword"
            >
              <template #icon>
                <svg class="h-[18px] w-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="1.8"
                  />
                </svg>
              </template>
            </AuthField>

            <div>
              <div class="flex items-start gap-2.5">
                <input
                  id="register-agreement"
                  v-model="registerForm.agreed"
                  type="checkbox"
                  class="mt-0.5 h-4 w-4 flex-none rounded border-gray-300 accent-brand focus:ring-brand/40"
                  :aria-invalid="Boolean(registerErrors.agreed)"
                  :aria-describedby="registerErrors.agreed ? 'register-agreement-error' : undefined"
                  @change="registerErrors.agreed = ''"
                />
                <label for="register-agreement" class="select-none text-xs leading-relaxed text-gray-500">
                  我已阅读并同意
                  <button
                    type="button"
                    class="font-semibold text-brand underline underline-offset-2 transition-colors hover:text-brand-dark"
                    @click.prevent.stop="showLegal('服务条款')"
                  >
                    服务条款
                  </button>
                  和
                  <button
                    type="button"
                    class="font-semibold text-brand underline underline-offset-2 transition-colors hover:text-brand-dark"
                    @click.prevent.stop="showLegal('隐私政策')"
                  >
                    隐私政策
                  </button>
                </label>
              </div>
              <p
                v-if="registerErrors.agreed"
                id="register-agreement-error"
                class="mt-1.5 text-xs text-red-500"
              >
                {{ registerErrors.agreed }}
              </p>
            </div>

            <button
              type="submit"
              class="group flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/20 transition-all duration-200 hover:bg-brand-dark hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
              :disabled="submitting"
            >
              <svg
                v-if="submitting"
                class="h-4 w-4 animate-spin"
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" />
                <path class="opacity-90" d="M12 2a10 10 0 0110 10" stroke="currentColor" stroke-linecap="round" stroke-width="3" />
              </svg>
              {{ submitting ? '正在创建账户…' : '创建账户' }}
              <svg
                v-if="!submitting"
                class="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M5 12h14m-6-6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" />
              </svg>
            </button>

            <p v-if="isMockAuth" class="text-center text-[11px] leading-relaxed text-gray-400">
              演示模式：注册的账号仅保存在当前浏览器
            </p>
          </form>

          <!-- 找回密码 -->
          <div v-else key="reset">
            <div v-if="resetSent" class="rounded-2xl border border-emerald-100 bg-brand-soft/50 p-6 text-center sm:p-8">
              <div class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white text-brand shadow-sm ring-1 ring-emerald-100">
                <svg class="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 13l4 4L19 7" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" />
                </svg>
              </div>
              <h3 class="text-lg font-bold text-gray-900">重置邮件已发送</h3>
              <p class="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-gray-500">
                如果
                <strong class="font-semibold text-gray-700">{{ resetForm.email }}</strong>
                已注册，您将在几分钟内收到重置密码的邮件，请留意收件箱与垃圾邮件。
              </p>
              <button
                type="button"
                class="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-900/20 transition-colors hover:bg-brand-dark"
                @click="switchMode('login')"
              >
                返回登录
              </button>
              <button
                type="button"
                class="mt-3 block w-full text-xs font-medium text-brand transition-colors hover:text-brand-dark"
                @click="resetSent = false"
              >
                没收到？重新发送
              </button>
            </div>

            <form v-else class="space-y-5" novalidate @submit.prevent="handleReset">
              <p class="rounded-xl bg-gray-50 px-4 py-3 text-xs leading-relaxed text-gray-500">
                请输入注册时使用的电子邮箱，我们会向该邮箱发送重置密码链接。链接有效期为 30 分钟。
              </p>

              <AuthField
                id="reset-email"
                v-model="resetForm.email"
                label="注册邮箱"
                type="email"
                placeholder="请输入注册邮箱"
                autocomplete="email"
                :error="resetErrors.email"
                required
                maxlength="80"
                @input="resetErrors.email = ''"
                @blur="validateResetEmail"
              >
                <template #icon>
                  <svg class="h-[18px] w-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.8"
                    />
                  </svg>
                </template>
              </AuthField>

              <button
                type="submit"
                class="group flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/20 transition-all duration-200 hover:bg-brand-dark hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
                :disabled="submitting"
              >
                <svg
                  v-if="submitting"
                  class="h-4 w-4 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" />
                  <path class="opacity-90" d="M12 2a10 10 0 0110 10" stroke="currentColor" stroke-linecap="round" stroke-width="3" />
                </svg>
                {{ submitting ? '正在发送…' : '发送重置链接' }}
              </button>

              <button
                type="button"
                class="flex w-full items-center justify-center gap-1 text-sm font-medium text-gray-500 transition-colors hover:text-gray-900"
                @click="switchMode('login')"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 12H5m6 6l-6-6 6-6" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" />
                </svg>
                返回登录
              </button>
            </form>
          </div>
        </Transition>

        <template v-if="mode === 'login'">
          <div class="relative my-7">
            <div aria-hidden="true" class="absolute inset-0 flex items-center">
              <div class="w-full border-t border-gray-200"></div>
            </div>
            <div class="relative flex justify-center text-xs uppercase">
              <span class="select-none bg-white px-3 text-gray-400">或</span>
            </div>
          </div>

          <div class="grid grid-cols-4 gap-3">
            <button
              type="button"
              class="flex items-center justify-center rounded-xl border border-gray-200 px-3 py-2.5 transition-all hover:border-gray-300 hover:bg-gray-50 active:scale-95"
              aria-label="使用 Google 登录"
              @click="socialLogin('Google')"
            >
              <svg class="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.9C6.2 7.3 8.9 5 12 5z" fill="#EA4335" />
                <path d="M23.5 12.3c0-.8-.1-1.7-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z" fill="#4285F4" />
                <path d="M5.3 14.7c-.2-.7-.4-1.5-.4-2.7s.1-2 .4-2.7L1.6 6.4C.6 8.3 0 10.4 0 12.7s.6 4.4 1.6 6.3l3.7-2.9c0-.7 0-1.4 0-1.4z" fill="#FBBC05" />
                <path d="M12 23.5c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.3-6.7-5.3L1.6 16.4C3.5 20.3 7.4 23.5 12 23.5z" fill="#34A853" />
              </svg>
            </button>

            <button
              type="button"
              class="flex items-center justify-center rounded-xl border border-gray-200 px-3 py-2.5 transition-all hover:border-gray-300 hover:bg-gray-50 active:scale-95"
              aria-label="使用 Facebook 登录"
              @click="socialLogin('Facebook')"
            >
              <svg class="h-5 w-5 fill-current text-[#1877F2]" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
                />
              </svg>
            </button>

            <button
              type="button"
              class="flex items-center justify-center rounded-xl border border-gray-200 px-3 py-2.5 transition-all hover:border-gray-300 hover:bg-gray-50 active:scale-95"
              aria-label="使用 Apple 账户登录"
              @click="socialLogin('Apple')"
            >
              <svg class="h-5 w-5 fill-current text-black" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.4c.67-.82 1.13-1.96.99-3.1-.98.04-2.16.66-2.85 1.48-.61.71-1.15 1.87-.99 2.98 1.1.08 2.2-.56 2.85-1.36z"
                />
              </svg>
            </button>

            <button
              type="button"
              class="flex items-center justify-center rounded-xl border border-gray-200 px-3 py-2.5 transition-all hover:border-gray-300 hover:bg-gray-50 active:scale-95"
              aria-label="使用 X 登录"
              @click="socialLogin('X')"
            >
              <svg class="h-4 w-4 fill-current text-black" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
                />
              </svg>
            </button>
          </div>
        </template>

        <div v-if="mode !== 'reset'" class="mt-7 text-center text-sm text-gray-500">
          <template v-if="mode === 'login'">
            还没有 Shopcart 账户？
            <button
              type="button"
              class="font-semibold text-brand transition-colors hover:text-brand-dark"
              @click="switchMode('register')"
            >
              立即注册
            </button>
          </template>
          <template v-else>
            已有账户？
            <button
              type="button"
              class="font-semibold text-brand transition-colors hover:text-brand-dark"
              @click="switchMode('login')"
            >
              直接登录
            </button>
          </template>
        </div>

        <div
          class="text-center text-xs text-gray-400"
          :class="mode === 'reset' ? 'mt-6' : 'mt-3'"
        >
          遇到登录困难？
          <button
            type="button"
            class="ml-1 font-medium text-brand transition-colors hover:text-brand-dark"
            @click="showSupport"
          >
            联系在线客服
          </button>
        </div>
      </div>

      <footer
        class="relative flex w-full flex-col items-center justify-between gap-3 border-t border-gray-100 pt-6 text-xs text-gray-400 sm:flex-row"
      >
        <p>© {{ currentYear }} Shopcart Inc. 保留所有权利。</p>
        <div class="flex items-center space-x-3 text-xs">
          <span class="inline-flex items-center text-gray-500">
            <svg class="mr-1 h-3.5 w-3.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
              />
            </svg>
            256 位 SSL 加密
          </span>
          <span class="text-gray-300">|</span>
          <button type="button" class="transition-colors hover:text-gray-600" @click="showLegal('隐私权说明')">
            隐私权说明
          </button>
          <span class="text-gray-300">|</span>
          <button type="button" class="transition-colors hover:text-gray-600" @click="showLegal('合规信息')">
            合规信息
          </button>
        </div>
      </footer>
    </section>
  </div>
</template>

<style scoped>
.auth-swap-enter-active,
.auth-swap-leave-active {
  transition:
    opacity 0.18s ease,
    transform 0.18s ease;
}

.auth-swap-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.auth-swap-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (prefers-reduced-motion: reduce) {
  .auth-swap-enter-active,
  .auth-swap-leave-active {
    transition: none;
  }
}
</style>
