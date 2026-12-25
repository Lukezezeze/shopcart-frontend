<script setup>
import { computed, onMounted, ref } from 'vue'

import ShopFooter from '@/components/shop/ShopFooter.vue'
import ShopHeader from '@/components/shop/ShopHeader.vue'
import { formatPrice } from '@/utils/format'

const order = ref(null)

const paymentLabels = {
  cod: '货到付款',
  shopcart: 'Shopcart 卡',
  paypal: 'PayPal',
  card: '信用卡 / 借记卡'
}

onMounted(() => {
  const raw = sessionStorage.getItem('mall_last_order')
  if (!raw) return

  try {
    order.value = JSON.parse(raw)
  } catch {
    order.value = null
  }
})

const itemCount = computed(
  () => order.value?.items?.reduce((sum, item) => sum + Number(item.quantity || 0), 0) || 0
)

const deliveryAddress = computed(() => {
  const delivery = order.value?.delivery
  if (!delivery) return ''
  return `${delivery.address}, ${delivery.city} ${delivery.zip}`
})
</script>

<template>
  <div class="min-h-screen bg-[#fafbfc] font-sans text-[#111827] antialiased">
    <ShopHeader show-top-bar show-nav />

    <main class="mx-auto max-w-[900px] px-4 py-12 md:px-10 md:py-16">
      <div v-if="order" class="rounded-2xl border border-gray-200 bg-white p-6 text-center md:p-12">
        <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand">
          <svg class="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              d="M5 13l4 4L19 7"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2.5"
            />
          </svg>
        </div>

        <h1 class="mt-6 text-3xl font-bold tracking-tight text-gray-900">
          感谢您的订购！
        </h1>
        <p class="mt-2 text-sm text-gray-500">
          订单 <span class="font-semibold text-gray-900">#{{ order.id }}</span> 已提交。
        </p>
        <p class="mt-1 text-xs text-gray-400">
          确认信息已发送至 {{ order.delivery?.email || '您的邮箱' }}.
        </p>

        <div class="mt-8 grid gap-4 rounded-xl bg-gray-50 p-5 text-left sm:grid-cols-3">
          <div>
            <p class="text-xs text-gray-500">商品</p>
            <p class="mt-1 text-sm font-semibold text-gray-900">{{ itemCount }}</p>
          </div>
          <div>
            <p class="text-xs text-gray-500">合计</p>
            <p class="mt-1 text-sm font-semibold text-gray-900">{{ formatPrice(order.total) }}</p>
          </div>
          <div>
            <p class="text-xs text-gray-500">支付方式</p>
            <p class="mt-1 text-sm font-semibold text-gray-900">
              {{ paymentLabels[order.payment] || order.payment }}
            </p>
          </div>
        </div>

        <div class="mt-6 divide-y divide-gray-100 rounded-xl border border-gray-100">
          <div
            v-for="item in order.items"
            :key="`${item.id}-${item.color || 'default'}`"
            class="flex items-center gap-4 p-4 text-left"
          >
            <div class="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#f5f5f5]">
              <img
                :src="item.image"
                :alt="item.name"
                class="h-full w-full object-cover"
                :style="{ filter: item.filter || 'none' }"
              />
            </div>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-semibold text-gray-900">{{ item.name }}</p>
              <p class="mt-0.5 text-xs text-gray-500">
                {{ item.color || '默认' }} · 数量 {{ item.quantity }}
              </p>
            </div>
            <p class="text-sm font-semibold text-gray-900">
              {{ formatPrice(item.price * item.quantity) }}
            </p>
          </div>
        </div>

        <div class="mt-6 rounded-xl bg-gray-50 p-5 text-left">
          <h2 class="text-sm font-semibold text-gray-900">收货信息</h2>
          <p class="mt-2 text-sm text-gray-600">
            {{ order.delivery?.firstName }} {{ order.delivery?.lastName }}
          </p>
          <p class="text-sm text-gray-600">{{ deliveryAddress }}</p>
          <p class="mt-1 text-sm text-gray-600">
            {{ order.delivery?.mobile }} · {{ order.delivery?.email }}
          </p>
        </div>

        <div class="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <RouterLink
            to="/products"
            class="rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark"
          >
            继续购物
          </RouterLink>
          <RouterLink
            to="/"
            class="rounded-full border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:border-brand hover:text-brand"
          >
            返回首页
          </RouterLink>
        </div>
      </div>

      <div v-else class="rounded-2xl border border-gray-200 bg-white p-6 py-16 text-center md:p-12">
        <h1 class="text-2xl font-bold text-gray-900">未找到订单</h1>
        <p class="mt-2 text-sm text-gray-500">
          订单确认信息不存在或已失效。
        </p>
        <RouterLink
          to="/products"
          class="mt-6 inline-flex rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark"
        >
          继续购物
        </RouterLink>
      </div>
    </main>

    <ShopFooter variant="compact" />
  </div>
</template>
