<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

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

const storedCoupon = getStoredCoupon()
const couponCode = ref(storedCoupon?.code || '')
const appliedCoupon = ref(storedCoupon?.code || '')
const couponRate = ref(storedCoupon?.rate || 0)

const subtotal = computed(() => cart.totalPrice)
const discount = computed(() =>
  Math.round(subtotal.value * couponRate.value * 100) / 100
)
const total = computed(() => Math.max(0, subtotal.value - discount.value))
const discountText = computed(() =>
  discount.value > 0 ? `-${formatPrice(discount.value)}` : formatPrice(0)
)

function increaseQuantity(item) {
  cart.updateQuantity(item.id, item.quantity + 1, item.color)
}

function decreaseQuantity(item) {
  cart.updateQuantity(item.id, item.quantity - 1, item.color)
}

function removeItem(item) {
  cart.removeItem(item.id, item.color)
  ElMessage.success('已从购物车移除')
}

async function clearCart() {
  try {
    await ElMessageBox.confirm('确定清空购物车中的全部商品吗？', '提示', {
      confirmButtonText: '清空',
      cancelButtonText: '取消',
      type: 'warning'
    })
    cart.clear()
    ElMessage.success('购物车已清空')
  } catch {
    // 用户取消
  }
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

function goCheckout() {
  if (cart.isEmpty) return
  router.push({ name: 'checkout' })
}
</script>

<template>
  <div class="min-h-screen bg-[#f3f4f6] font-sans text-[#111827] antialiased">
    <ShopHeader show-top-bar show-nav />

    <main class="mx-auto max-w-[1120px] px-4 py-8 md:px-6 md:py-10">
      <section
        v-if="cart.isEmpty"
        class="rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm md:py-20"
      >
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
        <h1 class="mt-5 text-2xl font-bold text-gray-900">购物车还是空的</h1>
        <p class="mt-2 text-sm text-gray-500">去挑选喜欢的商品，加入购物车后再来结算。</p>
        <RouterLink
          to="/products"
          class="mt-6 inline-flex rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark"
        >
          去逛逛
        </RouterLink>
      </section>

      <div v-else class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <!-- 购物车列表 -->
        <section class="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
          <h1 class="text-2xl font-bold tracking-tight text-gray-900">购物车</h1>

          <div
            class="mt-5 hidden grid-cols-[minmax(0,1fr)_150px_110px_32px] gap-4 border-b border-gray-100 pb-3 text-xs font-medium text-gray-500 md:grid"
          >
            <span>商品</span>
            <span>数量</span>
            <span>价格</span>
            <span></span>
          </div>

          <div class="mt-4 space-y-3">
            <div
              v-for="item in cart.items"
              :key="`${item.id}-${item.color || 'default'}`"
              class="rounded-xl border border-gray-100 p-3.5 transition-colors hover:border-gray-200 md:grid md:grid-cols-[minmax(0,1fr)_150px_110px_32px] md:items-center md:gap-4"
            >
              <div class="flex min-w-0 items-center gap-3.5">
                <div class="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#f5f5f5]">
                  <img
                    :src="item.image"
                    :alt="item.name"
                    class="h-full w-full object-cover"
                    :style="{ filter: item.filter || 'none' }"
                  />
                </div>
                <div class="min-w-0">
                  <RouterLink
                    :to="`/products/${item.id}`"
                    class="line-clamp-2 text-[15px] font-semibold leading-snug text-gray-900 transition hover:text-brand"
                  >
                    {{ item.name }}
                  </RouterLink>
                  <p class="mt-1 text-xs text-gray-500">颜色：{{ item.color || '默认' }}</p>
                </div>
              </div>

              <div class="mt-3 flex items-center justify-between gap-3 md:contents">
                <div class="inline-flex items-center rounded-lg border border-gray-200 bg-white">
                  <button
                    type="button"
                    class="flex h-8 w-8 items-center justify-center text-gray-500 transition hover:text-brand"
                    aria-label="减少数量"
                    @click="decreaseQuantity(item)"
                  >
                    −
                  </button>
                  <span class="w-8 text-center text-sm font-medium text-gray-900">
                    {{ item.quantity }}
                  </span>
                  <button
                    type="button"
                    class="flex h-8 w-8 items-center justify-center text-gray-500 transition hover:text-brand"
                    aria-label="增加数量"
                    @click="increaseQuantity(item)"
                  >
                    +
                  </button>
                </div>

                <p class="text-base font-semibold text-gray-900 md:hidden">
                  {{ formatPrice(item.price * item.quantity) }}
                </p>
                <p class="hidden text-base font-semibold text-gray-900 md:block">
                  {{ formatPrice(item.price * item.quantity) }}
                </p>

                <button
                  type="button"
                  class="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 transition hover:bg-red-50 hover:text-red-500"
                  :aria-label="`移除 ${item.name}`"
                  @click="removeItem(item)"
                >
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14M10 11v6M14 11v6"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.8"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <div class="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
            <RouterLink
              to="/products"
              class="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-brand"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  d="M15 19l-7-7 7-7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                />
              </svg>
              继续购物
            </RouterLink>

            <button
              type="button"
              class="rounded-lg bg-red-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600"
              @click="clearCart"
            >
              清空购物车
            </button>
          </div>
        </section>

        <!-- 右侧：优惠码、摘要、支付 -->
        <aside class="space-y-5">
          <section class="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 class="text-xl font-bold text-gray-900">优惠码</h2>

            <input
              v-model="couponCode"
              type="text"
              class="mt-4 w-full rounded-lg border border-gray-200 bg-[#f5f6f7] px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand"
              placeholder="请输入优惠码"
              aria-label="优惠码"
              @keyup.enter="applyCoupon"
            />

            <button
              type="button"
              class="mt-3 w-full rounded-lg border border-brand py-3 text-sm font-semibold text-brand transition hover:bg-brand hover:text-white"
              @click="applyCoupon"
            >
              使用优惠码
            </button>

            <div v-if="appliedCoupon" class="mt-3 flex items-center justify-between text-xs">
              <span class="font-medium text-emerald-600">已使用：{{ appliedCoupon }}</span>
              <button type="button" class="text-gray-400 underline" @click="removeCoupon">
                移除
              </button>
            </div>
            <p v-else class="mt-3 text-xs text-gray-400">可用优惠码：SHOPCART10 / SAVE20</p>
          </section>

          <section class="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 class="text-xl font-bold text-gray-900">订单摘要</h2>

            <div class="mt-4 space-y-3 text-sm">
              <div class="flex items-center justify-between text-gray-500">
                <span>商品小计</span>
                <span class="font-medium text-gray-900">{{ formatPrice(subtotal) }}</span>
              </div>
              <div class="flex items-center justify-between text-gray-500">
                <span>优惠</span>
                <span :class="discount > 0 ? 'font-medium text-emerald-600' : 'text-gray-900'">
                  {{ discountText }}
                </span>
              </div>
              <div class="flex items-center justify-between text-gray-500">
                <span>配送费</span>
                <span class="font-medium text-emerald-600">免运费</span>
              </div>
              <div class="flex items-center justify-between text-gray-500">
                <span>税费</span>
                <span class="font-medium text-gray-900">{{ formatPrice(0) }}</span>
              </div>
              <div class="flex items-center justify-between border-t border-gray-100 pt-3 text-base font-bold text-gray-900">
                <span>合计</span>
                <span>{{ formatPrice(total) }}</span>
              </div>
            </div>
          </section>

          <section class="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 class="text-xl font-bold text-gray-900">支付方式</h2>

            <div class="mt-4 flex items-center gap-3">
              <div
                class="flex h-12 w-12 items-center justify-center rounded-lg border border-gray-100 bg-[#f7f8f9]"
                title="PayPal"
              >
                <span class="text-lg font-black italic text-[#003087]">P</span>
              </div>
              <div
                class="flex h-12 w-12 items-center justify-center rounded-lg border border-gray-100 bg-[#f7f8f9]"
                title="Skrill"
              >
                <span class="text-lg font-black text-[#7b2d8e]">S</span>
              </div>
              <div
                class="flex h-12 w-12 items-center justify-center rounded-lg border border-gray-100 bg-[#f7f8f9]"
                title="Mastercard"
              >
                <span class="relative flex h-5 w-8 items-center">
                  <span class="absolute left-0 h-5 w-5 rounded-full bg-red-500"></span>
                  <span class="absolute left-2.5 h-5 w-5 rounded-full bg-amber-400 opacity-90"></span>
                </span>
              </div>
              <div
                class="flex h-12 w-12 items-center justify-center rounded-lg border border-gray-100 bg-[#f7f8f9]"
                title="Bitcoin"
              >
                <span class="text-lg font-black text-[#f7931a]">₿</span>
              </div>
            </div>

            <button
              type="button"
              class="mt-5 w-full rounded-lg bg-brand py-3.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
              @click="goCheckout"
            >
              去结算
            </button>
          </section>
        </aside>
      </div>
    </main>

    <ShopFooter variant="compact" />
  </div>
</template>
