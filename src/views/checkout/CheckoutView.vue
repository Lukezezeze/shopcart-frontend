<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

import ShopFooter from '@/components/shop/ShopFooter.vue'
import ShopHeader from '@/components/shop/ShopHeader.vue'
import { useCartStore } from '@/stores/cart'
import {
  clearStoredCoupon,
  getStoredCoupon,
  storeCoupon
} from '@/utils/coupon'
import { formatPrice } from '@/utils/format'

const router = useRouter()
const cart = useCartStore()

const INFO_KEY = 'mall_checkout_info'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^[+\d][\d\s-]{5,}$/

const delivery = reactive({
  firstName: '',
  lastName: '',
  address: '',
  city: '',
  zip: '',
  mobile: '',
  email: ''
})

const errors = reactive({})
const returningCustomer = ref(false)
const couponCode = ref('')
const appliedCoupon = ref('')
const couponRate = ref(0)
const paymentMethod = ref('card')
const placing = ref(false)
const successOrder = ref(null)

const card = reactive({
  holder: '',
  number: '',
  expiry: '',
  cvc: ''
})

const paymentOptions = [
  { value: 'cod', label: '货到付款' },
  { value: 'shopcart', label: 'Shopcart 卡' },
  { value: 'paypal', label: 'PayPal' },
  { value: 'card', label: '信用卡 / 借记卡' }
]

const deliveryFields = [
  { key: 'firstName', label: '名字', required: true, placeholder: '请输入' },
  { key: 'lastName', label: '姓氏', required: true, placeholder: '请输入' },
  { key: 'address', label: '详细地址', required: true, placeholder: '请输入', full: true },
  { key: 'city', label: '城市 / 区县', required: true, placeholder: '请输入' },
  { key: 'zip', label: '邮政编码', required: true, placeholder: '请输入' },
  { key: 'mobile', label: '手机号', required: true, placeholder: '请输入', type: 'tel' },
  { key: 'email', label: '邮箱', required: true, placeholder: '请输入', type: 'email' }
]

const subtotal = computed(() => cart.totalPrice)
const discount = computed(() => Math.round(subtotal.value * couponRate.value * 100) / 100)
const total = computed(() => Math.round(Math.max(0, subtotal.value - discount.value) * 100) / 100)

onMounted(() => {
  const saved = localStorage.getItem(INFO_KEY)
  if (saved) {
    try {
      Object.assign(delivery, JSON.parse(saved))
    } catch {
      // 忽略损坏的本地缓存
    }
  }

  const stored = getStoredCoupon()
  if (stored) {
    couponCode.value = stored.code
    appliedCoupon.value = stored.code
    couponRate.value = stored.rate
  }
})

watch(returningCustomer, (checked) => {
  if (!checked) return

  const saved = localStorage.getItem(INFO_KEY)
  if (!saved) {
    ElMessage.info('暂无已保存的配送信息')
    return
  }

  try {
    Object.assign(delivery, JSON.parse(saved))
    ElMessage.success('已载入保存的配送信息')
  } catch {
    // 忽略损坏的本地缓存
  }
})

watch(paymentMethod, () => {
  errors.cardHolder = ''
  errors.cardNumber = ''
  errors.expiry = ''
  errors.cvc = ''
})

function saveInformation() {
  localStorage.setItem(INFO_KEY, JSON.stringify(delivery))
  ElMessage.success('配送信息已保存')
}

function applyCoupon() {
  const code = couponCode.value.trim()

  if (!code) {
    ElMessage.warning('请输入优惠码')
    return
  }

  const stored = storeCoupon(code)
  if (!stored) {
    couponRate.value = 0
    appliedCoupon.value = ''
    ElMessage.error('优惠码无效')
    return
  }

  couponCode.value = stored.code
  appliedCoupon.value = stored.code
  couponRate.value = stored.rate
  ElMessage.success(`优惠码已使用，立减 ${Math.round(stored.rate * 100)}%`)
}

function removeCoupon() {
  couponRate.value = 0
  appliedCoupon.value = ''
  couponCode.value = ''
  clearStoredCoupon()
}

function validateDelivery() {
  errors.firstName = delivery.firstName.trim() ? '' : '必填'
  errors.lastName = delivery.lastName.trim() ? '' : '必填'
  errors.address = delivery.address.trim() ? '' : '必填'
  errors.city = delivery.city.trim() ? '' : '必填'
  errors.zip = delivery.zip.trim() ? '' : '必填'
  errors.mobile = PHONE_RE.test(delivery.mobile.trim()) ? '' : '请输入有效手机号'
  errors.email = EMAIL_RE.test(delivery.email.trim()) ? '' : '请输入有效邮箱'

  return ['firstName', 'lastName', 'address', 'city', 'zip', 'mobile', 'email'].every(
    (key) => !errors[key]
  )
}

function validatePayment() {
  let valid = true

  if (!EMAIL_RE.test(delivery.email.trim())) {
    errors.email = '请输入有效邮箱'
    valid = false
  }

  if (paymentMethod.value !== 'card') return valid

  const digits = card.number.replace(/\D/g, '')

  if (!card.holder.trim()) {
    errors.cardHolder = '必填'
    valid = false
  }

  if (digits.length < 12 || digits.length > 19) {
    errors.cardNumber = '请输入有效卡号'
    valid = false
  }

  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(card.expiry.trim())) {
    errors.expiry = '格式 MM/YY'
    valid = false
  }

  if (!/^\d{3,4}$/.test(card.cvc.trim())) {
    errors.cvc = '请输入 3-4 位'
    valid = false
  }

  return valid
}

function placeOrder() {
  if (successOrder.value) return

  if (cart.isEmpty) {
    ElMessage.error('购物车为空')
    return
  }

  const deliveryValid = validateDelivery()
  const paymentValid = validatePayment()

  if (!deliveryValid || !paymentValid) {
    ElMessage.error('请完善必填信息')
    return
  }

  placing.value = true

  window.setTimeout(() => {
    const order = {
      id: `SC${Date.now().toString().slice(-10)}`,
      items: cart.items.map((item) => ({ ...item })),
      subtotal: subtotal.value,
      discount: discount.value,
      total: total.value,
      delivery: { ...delivery },
      payment: paymentMethod.value,
      coupon: appliedCoupon.value,
      createdAt: new Date().toISOString()
    }

    sessionStorage.setItem('mall_last_order', JSON.stringify(order))
    successOrder.value = order
    placing.value = false
  }, 600)
}

function continueShopping() {
  cart.clear()
  removeCoupon()
  successOrder.value = null
  router.push({ name: 'product-list' })
}

watch(successOrder, (value) => {
  document.body.style.overflow = value ? 'hidden' : ''
})

onBeforeUnmount(() => {
  document.body.style.overflow = ''
})
</script>

<template>
  <div class="min-h-screen bg-white font-sans text-[#111827] antialiased">
    <ShopHeader show-top-bar show-nav />

    <main class="mx-auto max-w-[1360px] px-4 pb-20 pt-6 md:px-10">
      <nav class="mb-7 flex items-center gap-2 text-xs text-gray-500" aria-label="面包屑">
        <RouterLink to="/" class="transition hover:text-brand">首页</RouterLink>
        <span>/</span>
        <span class="text-gray-900">结算</span>
      </nav>

      <div v-if="cart.isEmpty" class="rounded-2xl border border-gray-200 px-6 py-20 text-center">
        <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand">
          <svg class="h-7 w-7 stroke-current" fill="none" viewBox="0 0 24 24">
            <path
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
            />
          </svg>
        </div>
        <h1 class="mt-6 text-2xl font-bold text-gray-900">购物车还是空的</h1>
        <p class="mt-2 text-sm text-gray-500">请先添加商品再结算。</p>
        <RouterLink
          to="/products"
          class="mt-6 inline-flex rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
        >
          去逛逛
        </RouterLink>
      </div>

      <div v-else class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <!-- 左侧：商品与配送 -->
        <div>
          <section class="rounded-lg border border-gray-200 p-6 md:p-8">
            <h2 class="text-2xl font-bold tracking-tight text-gray-900">核对商品与配送</h2>

            <div class="mt-6 divide-y divide-gray-100">
              <div
                v-for="item in cart.items"
                :key="`${item.id}-${item.color || 'default'}`"
                class="flex gap-4 py-5 first:pt-0 last:pb-0 sm:gap-5"
              >
                <div
                  class="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-[#f5f5f5] sm:h-[120px] sm:w-[120px]"
                >
                  <img
                    :src="item.image"
                    :alt="item.name"
                    class="h-full w-full object-cover"
                    :style="{ filter: item.filter || 'none' }"
                  />
                </div>

                <div
                  class="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                >
                  <div class="min-w-0">
                    <h3 class="truncate text-xl font-semibold text-gray-900 sm:text-2xl">
                      {{ item.name }}
                    </h3>
                    <p class="mt-2 text-sm text-gray-500">颜色： {{ item.color || 'Default' }}</p>
                  </div>
                  <div class="shrink-0 text-left sm:text-right">
                    <p class="text-lg font-semibold text-gray-900">{{ formatPrice(item.price) }}</p>
                    <p class="mt-2 text-sm text-gray-500">
                      数量： {{ String(item.quantity).padStart(2, '0') }}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <label class="mt-5 flex w-fit cursor-pointer items-center gap-3 text-sm text-gray-700">
            <input
              v-model="returningCustomer"
              type="checkbox"
              class="h-4 w-4 rounded border-gray-300 text-brand focus:ring-brand"
            />
            老客户？
          </label>

          <section class="mt-5 rounded-lg border border-gray-200 p-6 md:p-8">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <h2 class="text-2xl font-bold tracking-tight text-gray-900">配送信息</h2>
              <button
                type="button"
                class="rounded-full bg-gray-100 px-4 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-200"
                @click="saveInformation"
              >
                保存信息
              </button>
            </div>

            <div class="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
              <div
                v-for="field in deliveryFields"
                :key="field.key"
                :class="field.full ? 'md:col-span-2' : ''"
              >
                <label class="mb-2 block text-sm font-semibold text-gray-900" :for="`delivery-${field.key}`">
                  {{ field.label }}<span v-if="field.required" class="text-red-500">*</span>
                </label>
                <input
                  :id="`delivery-${field.key}`"
                  v-model="delivery[field.key]"
                  :type="field.type || 'text'"
                  class="w-full rounded-lg border px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:ring-2"
                  :class="
                    errors[field.key]
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
                      : 'border-gray-200 focus:border-brand focus:ring-brand'
                  "
                  :placeholder="field.placeholder"
                  @input="errors[field.key] = ''"
                />
                <p v-if="errors[field.key]" class="mt-1 text-xs text-red-500">
                  {{ errors[field.key] }}
                </p>
              </div>
            </div>
          </section>
        </div>

        <!-- 右侧：订单摘要 -->
        <aside class="rounded-lg border border-gray-200 p-6">
          <h2 class="text-2xl font-bold tracking-tight text-gray-900">订单摘要</h2>

          <div class="mt-5 flex gap-2">
            <input
              v-model="couponCode"
              type="text"
              class="min-w-0 flex-1 rounded-full border-0 bg-gray-100 px-4 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-brand"
              placeholder="输入优惠码"
              aria-label="优惠码"
              @keyup.enter="applyCoupon"
            />
            <button
              type="button"
              class="shrink-0 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
              @click="applyCoupon"
            >
              使用优惠码
            </button>
          </div>

          <div v-if="appliedCoupon" class="mt-2 flex items-center justify-between text-xs">
            <span class="font-medium text-emerald-600">已使用：{{ appliedCoupon }}</span>
            <button type="button" class="text-gray-400 underline" @click="removeCoupon">移除</button>
          </div>
          <p v-else class="mt-2 text-xs text-gray-400">可使用优惠码 SHOPCART10（9 折）。</p>

          <hr class="my-6 border-gray-100" />

          <h3 class="text-lg font-bold text-gray-900">支付方式</h3>

          <div class="mt-4 space-y-3">
            <label
              v-for="option in paymentOptions"
              :key="option.value"
              class="flex cursor-pointer items-center gap-3 text-sm text-gray-700"
            >
              <input
                v-model="paymentMethod"
                type="radio"
                :value="option.value"
                class="peer sr-only"
              />
              <span
                class="flex h-4 w-4 items-center justify-center rounded-full border-2 transition"
                :class="
                  paymentMethod === option.value
                    ? 'border-brand'
                    : 'border-gray-400'
                "
              >
                <span
                  class="h-2 w-2 rounded-full transition"
                  :class="paymentMethod === option.value ? 'bg-brand' : 'bg-transparent'"
                ></span>
              </span>
              {{ option.label }}
            </label>
          </div>

          <div v-if="paymentMethod === 'card'" class="mt-4 flex items-center gap-4">
            <span class="rounded border border-gray-200 px-2 py-1 text-[11px] font-bold lowercase text-gray-900">
              amazon
            </span>
            <span class="relative flex h-5 w-8 items-center">
              <span class="absolute left-0 h-5 w-5 rounded-full bg-red-500"></span>
              <span class="absolute left-2.5 h-5 w-5 rounded-full bg-amber-400 opacity-90"></span>
            </span>
            <span class="text-sm font-black italic tracking-tight text-blue-800">VISA</span>
          </div>

          <div class="mt-5 space-y-4">
            <div>
              <label class="mb-2 block text-sm font-semibold text-gray-900" for="payment-email">
                邮箱<span class="text-red-500">*</span>
              </label>
              <input
                id="payment-email"
                v-model="delivery.email"
                type="email"
                class="w-full rounded-lg border px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-brand focus:ring-2 focus:ring-brand"
                placeholder="请输入"
                @input="errors.email = ''"
              />
            </div>

            <template v-if="paymentMethod === 'card'">
              <div>
                <label class="mb-2 block text-sm font-semibold text-gray-900" for="card-holder">
                  持卡人姓名<span class="text-red-500">*</span>
                </label>
                <input
                  id="card-holder"
                  v-model="card.holder"
                  type="text"
                  class="w-full rounded-lg border px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-brand focus:ring-2 focus:ring-brand"
                  :class="errors.cardHolder ? 'border-red-400' : 'border-gray-200'"
                  placeholder="请输入"
                  @input="errors.cardHolder = ''"
                />
                <p v-if="errors.cardHolder" class="mt-1 text-xs text-red-500">
                  {{ errors.cardHolder }}
                </p>
              </div>

              <div>
                <label class="mb-2 block text-sm font-semibold text-gray-900" for="card-number">
                  卡号<span class="text-red-500">*</span>
                </label>
                <div class="relative">
                  <svg
                    class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2" stroke-width="1.8" />
                    <path d="M3 10h18M7 15h4" stroke-width="1.8" stroke-linecap="round" />
                  </svg>
                  <input
                    id="card-number"
                    v-model="card.number"
                    type="text"
                    inputmode="numeric"
                    maxlength="19"
                    class="w-full rounded-lg border py-3 pl-10 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-brand focus:ring-2 focus:ring-brand"
                    :class="errors.cardNumber ? 'border-red-400' : 'border-gray-200'"
                    placeholder="0000 **** **** 1245"
                    @input="errors.cardNumber = ''"
                  />
                </div>
                <p v-if="errors.cardNumber" class="mt-1 text-xs text-red-500">
                  {{ errors.cardNumber }}
                </p>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="mb-2 block text-sm font-semibold text-gray-900" for="card-expiry">
                    有效期<span class="text-red-500">*</span>
                  </label>
                  <input
                    id="card-expiry"
                    v-model="card.expiry"
                    type="text"
                    maxlength="5"
                    class="w-full rounded-lg border px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-brand focus:ring-2 focus:ring-brand"
                    :class="errors.expiry ? 'border-red-400' : 'border-gray-200'"
                    placeholder="MM/YY"
                    @input="errors.expiry = ''"
                  />
                  <p v-if="errors.expiry" class="mt-1 text-xs text-red-500">{{ errors.expiry }}</p>
                </div>
                <div>
                  <label class="mb-2 block text-sm font-semibold text-gray-900" for="card-cvc">
                    安全码<span class="text-red-500">*</span>
                  </label>
                  <input
                    id="card-cvc"
                    v-model="card.cvc"
                    type="text"
                    inputmode="numeric"
                    maxlength="4"
                    class="w-full rounded-lg border px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-brand focus:ring-2 focus:ring-brand"
                    :class="errors.cvc ? 'border-red-400' : 'border-gray-200'"
                    placeholder="123"
                    @input="errors.cvc = ''"
                  />
                  <p v-if="errors.cvc" class="mt-1 text-xs text-red-500">{{ errors.cvc }}</p>
                </div>
              </div>
            </template>

            <p v-else class="rounded-lg bg-gray-50 p-4 text-xs leading-relaxed text-gray-600">
              下单后请通过 {{ paymentOptions.find((option) => option.value === paymentMethod)?.label }} 完成支付。
            </p>
          </div>

          <hr class="my-5 border-gray-100" />

          <div class="space-y-2 text-sm">
            <div class="flex items-center justify-between text-gray-600">
              <span>商品小计</span>
              <span class="font-medium text-gray-900">{{ formatPrice(subtotal) }}</span>
            </div>
            <div class="flex items-center justify-between text-gray-600">
              <span>运费</span>
              <span class="font-medium text-emerald-600">免运费</span>
            </div>
            <div v-if="discount > 0" class="flex items-center justify-between text-emerald-600">
              <span>优惠</span>
              <span>-{{ formatPrice(discount) }}</span>
            </div>
            <div class="flex items-center justify-between border-t border-gray-100 pt-3 text-base font-bold text-gray-900">
              <span>合计</span>
              <span>{{ formatPrice(total) }}</span>
            </div>
          </div>

          <button
            type="button"
            class="mt-5 w-full rounded-full bg-brand py-3.5 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
            :disabled="placing || cart.isEmpty"
            @click="placeOrder"
          >
            {{ placing ? '提交中...' : '提交订单' }}
          </button>
        </aside>
      </div>
    </main>

    <ShopFooter variant="full" />

    <Teleport to="body">
      <Transition name="order-modal">
        <div
          v-if="successOrder"
          class="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-success-title"
        >
          <div
            class="order-modal-card max-h-[calc(100vh_-_32px)] w-[580px] max-w-[calc(100vw_-_32px)] overflow-y-auto rounded-[32px] bg-white shadow-2xl"
          >
            <div
              class="relative flex h-[300px] items-center justify-center overflow-hidden bg-gradient-to-br from-[#dfe7ff] via-[#f4f7ff] to-[#e0fff4] sm:h-[330px]"
            >
              <div
                class="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-white"
              ></div>

              <span class="absolute left-[15%] top-[28%] h-3 w-3 rounded-full bg-[#93c5fd]"></span>
              <span class="absolute right-[16%] top-[23%] h-2.5 w-2.5 rounded-full bg-[#fca5a5]"></span>
              <span
                class="absolute left-[22%] top-[62%] h-3.5 w-3.5 rounded-full border-2 border-[#86efac]"
              ></span>
              <span
                class="absolute right-[24%] top-[58%] h-3 w-3 rounded-full border-2 border-[#c4b5fd]"
              ></span>
              <span class="absolute left-[33%] top-[18%] h-2 w-2 rounded-full bg-[#fde68a]"></span>
              <span
                class="absolute bottom-[20%] right-[32%] h-2.5 w-2.5 rounded-full bg-[#60a5fa]"
              ></span>

              <svg
                class="absolute left-[17%] top-[47%] h-8 w-12 text-[#93c5fd]"
                viewBox="0 0 48 32"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
              >
                <path d="M2 20c8-12 18-6 22 2 3 6 12 8 20 0" />
              </svg>
              <svg
                class="absolute right-[14%] top-[38%] h-10 w-8 text-[#fca5a5]"
                viewBox="0 0 32 48"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
              >
                <path d="M14 4c-8 8 10 14 4 22-3 4-6 8-2 14" />
              </svg>

              <div class="absolute h-52 w-52 rounded-full bg-[#86efac]/25 blur-3xl"></div>

              <div
                class="relative flex h-40 w-40 items-center justify-center rounded-full bg-white/80 shadow-[0_20px_60px_rgba(74,222,128,0.35)]"
              >
                <div
                  class="flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-br from-[#86efac] to-[#22c55e] shadow-inner"
                >
                  <svg class="h-16 w-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      d="M7 12.5l3.2 3.2L17 8.8"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="3"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div class="px-8 pb-10 pt-8 text-center">
              <h2 id="order-success-title" class="text-3xl font-bold tracking-tight text-gray-900">
                订单提交成功
              </h2>
              <p class="mt-3 text-sm text-gray-500">交易号：{{ successOrder.id }}</p>
              <p class="mt-2 text-sm text-gray-500">感谢您的购买，我们会尽快为您安排发货。</p>
              <button
                type="button"
                class="mt-7 rounded-full bg-[#f97316] px-10 py-3 text-sm font-semibold text-white transition hover:bg-[#ea580c]"
                @click="continueShopping"
              >
                继续购物
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.order-modal-enter-active,
.order-modal-leave-active {
  transition: opacity 0.2s ease;
}

.order-modal-enter-active .order-modal-card,
.order-modal-leave-active .order-modal-card {
  transition: transform 0.2s ease;
}

.order-modal-enter-from,
.order-modal-leave-to {
  opacity: 0;
}

.order-modal-enter-from .order-modal-card,
.order-modal-leave-to .order-modal-card {
  transform: translateY(12px) scale(0.98);
}
</style>
