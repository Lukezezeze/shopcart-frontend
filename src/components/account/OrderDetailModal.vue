<script setup>
import { computed } from 'vue'

import {
  ORDER_STATUS_META,
  PAYMENT_LABELS,
  formatAccountDate,
  formatAccountDateTime,
  formatAccountMoney,
  formatAddress,
  formatEstimated
} from '@/data/account'

const props = defineProps({
  order: { type: Object, required: true }
})

defineEmits(['close'])

const meta = computed(() => ORDER_STATUS_META[props.order.status] || ORDER_STATUS_META.shipping)

const itemCount = computed(() =>
  props.order.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
)

const receiver = computed(() => {
  if (props.order.destinationName) return props.order.destinationName
  const info = props.order.delivery || {}
  return `${info.lastName || ''}${info.firstName || ''}`.trim() || '收货人'
})

const steps = computed(() => {
  const order = props.order

  if (order.status === 'canceled') {
    return [
      { label: '已下单', date: formatAccountDate(order.createdAt), done: true },
      {
        label: '已取消',
        date: order.canceledAt ? formatAccountDate(order.canceledAt) : '订单已取消',
        done: true
      }
    ]
  }

  const current = order.status === 'arrived' ? 3 : 2

  return [
    { label: '已下单', date: formatAccountDate(order.createdAt), done: current >= 0 },
    { label: '已发货', date: '仓库已出库', done: current >= 1 },
    {
      label: '配送中',
      date: order.status === 'shipping' ? formatEstimated(order.estimatedAt) : '运输完成',
      done: current >= 2
    },
    {
      label: '已签收',
      date: order.deliveredAt
        ? formatAccountDate(order.deliveredAt)
        : formatEstimated(order.estimatedAt),
      done: current >= 3
    }
  ]
})
</script>

<template>
  <Teleport to="body">
    <Transition name="account-modal" appear>
      <div
        class="fixed inset-0 z-[140] flex items-end justify-center bg-gray-950/35 p-0 backdrop-blur-sm sm:items-center sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-label="订单详情"
        @click.self="$emit('close')"
      >
        <div class="account-modal">
          <header class="account-modal__head">
            <div class="min-w-0">
              <p class="text-[8px] font-bold uppercase tracking-[0.28em] text-gray-400">
                Order Detail
              </p>
              <div class="mt-1 flex flex-wrap items-center gap-2">
                <h2 class="font-mono text-base font-bold tracking-[0.03em] text-gray-900">
                  #{{ order.id }}
                </h2>
                <span class="account-status" :class="meta.badgeClass">
                  <span class="h-1.5 w-1.5 rounded-full" :class="meta.dotClass"></span>
                  {{ meta.label }}
                </span>
              </div>
              <p class="mt-1 text-[10px] text-gray-400">
                下单时间 {{ formatAccountDateTime(order.createdAt) }}
              </p>
            </div>

            <button type="button" class="account-modal__close" aria-label="关闭订单详情" @click="$emit('close')">
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round" stroke-width="1.8" />
              </svg>
            </button>
          </header>

          <div class="account-modal__body">
            <!-- 物流时间线 -->
            <section v-if="order.status !== 'canceled'" class="account-timeline">
              <div
                v-for="(step, index) in steps"
                :key="step.label"
                class="account-timeline__step"
                :class="{ 'is-done': step.done }"
              >
                <div class="account-timeline__marker">
                  <span></span>
                </div>
                <p class="account-timeline__label">{{ step.label }}</p>
                <p class="account-timeline__date">{{ step.date }}</p>
                <span v-if="index < steps.length - 1" class="account-timeline__line"></span>
              </div>
            </section>

            <div v-else class="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-xs text-gray-500">
              该订单已取消，商品已释放库存，不会产生运费。
            </div>

            <!-- 路线 -->
            <section class="account-modal-route mt-6 rounded-xl border border-gray-200 bg-[#fbfbf9] px-4 py-4">
              <div class="flex items-center justify-between gap-4">
                <div class="min-w-0">
                  <p class="account-route__label">发货</p>
                  <p class="mt-1 truncate text-xs font-semibold text-gray-900">
                    {{ order.origin }}
                  </p>
                </div>
                <div class="account-modal-route__line flex flex-1 items-center gap-2">
                  <span class="h-px flex-1 border-t border-dashed border-gray-300"></span>
                  <span class="text-[9px] font-bold uppercase tracking-[0.16em] text-gray-400">
                    {{ order.trackingNo }}
                  </span>
                  <span class="h-px flex-1 border-t border-dashed border-gray-300"></span>
                </div>
                <div class="account-modal-route__to min-w-0 text-right">
                  <p class="account-route__label">送达</p>
                  <p class="mt-1 truncate text-xs font-semibold text-gray-900">
                    {{ order.destinationCity }} · {{ order.destinationName }}
                  </p>
                </div>
              </div>
            </section>

            <!-- 商品 -->
            <section class="mt-6">
              <div class="flex items-center justify-between">
                <h3 class="text-xs font-bold uppercase tracking-[0.18em] text-gray-500">
                  商品清单
                </h3>
                <span class="text-[10px] text-gray-400">共 {{ itemCount }} 件</span>
              </div>

              <div class="mt-3 divide-y divide-gray-100 border-y border-gray-100">
                <div
                  v-for="item in order.items"
                  :key="`${item.id}-${item.color || 'default'}`"
                  class="flex items-center gap-3 py-3"
                >
                  <div class="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#f5f5f2]">
                    <img
                      :src="item.image"
                      :alt="item.name"
                      class="h-full w-full object-cover"
                      :style="{ filter: item.filter || 'none' }"
                    />
                  </div>
                  <div class="min-w-0 flex-1">
                    <p class="truncate text-xs font-semibold text-gray-900">{{ item.name }}</p>
                    <p class="mt-1 text-[10px] text-gray-400">
                      {{ item.color }} · {{ item.size }} · 数量 {{ item.quantity }}
                    </p>
                  </div>
                  <p class="text-xs font-semibold text-gray-900">
                    {{ formatAccountMoney(item.price * item.quantity) }}
                  </p>
                </div>
              </div>
            </section>

            <!-- 收货 / 支付 -->
            <div class="mt-6 grid gap-4 sm:grid-cols-2">
              <section class="rounded-xl border border-gray-200 p-4">
                <h3 class="text-[9px] font-bold uppercase tracking-[0.18em] text-gray-400">
                  收货信息
                </h3>
                <p class="mt-2 text-xs font-semibold text-gray-900">{{ receiver }}</p>
                <p class="mt-1 text-[11px] leading-6 text-gray-500">
                  {{ formatAddress(order.delivery) }}
                </p>
                <p class="mt-1 text-[11px] text-gray-500">
                  {{ order.delivery?.mobile }} · {{ order.delivery?.email }}
                </p>
              </section>

              <section class="rounded-xl border border-gray-200 p-4">
                <h3 class="text-[9px] font-bold uppercase tracking-[0.18em] text-gray-400">
                  支付与物流
                </h3>
                <dl class="mt-2 space-y-2 text-[11px]">
                  <div class="flex justify-between gap-4">
                    <dt class="text-gray-400">支付方式</dt>
                    <dd class="font-semibold text-gray-900">
                      {{ PAYMENT_LABELS[order.payment] || order.payment }}
                    </dd>
                  </div>
                  <div class="flex justify-between gap-4">
                    <dt class="text-gray-400">物流单号</dt>
                    <dd class="font-mono text-[10px] font-semibold text-gray-900">
                      {{ order.trackingNo }}
                    </dd>
                  </div>
                  <div class="flex justify-between gap-4">
                    <dt class="text-gray-400">预计送达</dt>
                    <dd class="font-semibold text-gray-900">
                      {{ order.deliveredAt ? formatAccountDate(order.deliveredAt) : formatAccountDate(order.estimatedAt) }}
                    </dd>
                  </div>
                </dl>
              </section>
            </div>

            <!-- 金额 -->
            <section class="mt-6 rounded-xl bg-[#fbfbf9] p-4">
              <dl class="space-y-2 text-[11px]">
                <div class="flex justify-between gap-4">
                  <dt class="text-gray-400">商品小计</dt>
                  <dd class="font-semibold text-gray-900">{{ formatAccountMoney(order.subtotal) }}</dd>
                </div>
                <div class="flex justify-between gap-4">
                  <dt class="text-gray-400">运费</dt>
                  <dd class="font-semibold text-gray-900">
                    {{ order.shipping ? formatAccountMoney(order.shipping) : '免运费' }}
                  </dd>
                </div>
                <div v-if="order.discount" class="flex justify-between gap-4">
                  <dt class="text-gray-400">优惠</dt>
                  <dd class="font-semibold text-emerald-700">
                    - {{ formatAccountMoney(order.discount) }}
                  </dd>
                </div>
                <div class="flex justify-between gap-4 border-t border-gray-200 pt-2">
                  <dt class="text-gray-500">合计</dt>
                  <dd class="text-base font-bold text-gray-900">
                    {{ formatAccountMoney(order.total) }}
                  </dd>
                </div>
              </dl>
            </section>
          </div>

          <footer class="account-modal__foot">
            <button type="button" class="account-secondary-btn" @click="$emit('close')">
              关闭
            </button>
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
