<script setup>
import { computed } from 'vue'

import {
  ORDER_STATUS_META,
  formatAccountDate,
  formatAccountDateTime,
  formatAccountMoney,
  formatEstimated
} from '@/data/account'

const props = defineProps({
  order: { type: Object, required: true }
})

const emit = defineEmits(['view'])

const meta = computed(() => ORDER_STATUS_META[props.order.status] || ORDER_STATUS_META.shipping)

const itemCount = computed(() =>
  props.order.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
)

const eta = computed(() => {
  if (props.order.status === 'canceled') {
    return props.order.canceledAt
      ? `已于 ${formatAccountDate(props.order.canceledAt)} 取消`
      : '订单已取消'
  }
  if (props.order.status === 'arrived') {
    return props.order.deliveredAt
      ? `已于 ${formatAccountDate(props.order.deliveredAt)} 送达`
      : '已送达'
  }
  return formatEstimated(props.order.estimatedAt)
})
</script>

<template>
  <article
    class="account-order"
    :class="{ 'account-order--canceled': order.status === 'canceled' }"
  >
    <header class="flex flex-wrap items-start justify-between gap-3">
      <div class="flex items-center gap-3">
        <span class="account-order__icon">
          <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              d="M4 7h16v13H4zM8 7V5a4 4 0 018 0v2"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="1.7"
            />
          </svg>
        </span>
        <div>
          <p class="font-mono text-[13px] font-bold tracking-[0.04em] text-gray-900">
            #{{ order.id }}
          </p>
          <p class="mt-0.5 text-[10px] text-gray-400">
            {{ formatAccountDateTime(order.createdAt) }}
          </p>
        </div>
      </div>

      <span class="account-status" :class="meta.badgeClass">
        <span class="h-1.5 w-1.5 rounded-full" :class="meta.dotClass"></span>
        {{ meta.label }}
      </span>
    </header>

    <div class="account-route">
      <div class="min-w-0">
        <p class="account-route__label">发货</p>
        <p class="account-route__place">{{ order.origin }}</p>
      </div>

      <div class="account-route__middle">
        <span class="account-route__line"></span>
        <span class="account-route__eta">{{ eta }}</span>
        <span class="account-route__line"></span>
      </div>

      <div class="min-w-0 text-right">
        <p class="account-route__label">送达</p>
        <p class="account-route__place">
          {{ order.destinationCity }} · {{ order.destinationName }}
        </p>
      </div>
    </div>

    <div class="mt-4 divide-y divide-gray-100 border-y border-gray-100">
      <div
        v-for="item in order.items"
        :key="`${item.id}-${item.color || 'default'}`"
        class="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
      >
        <div class="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#f5f5f2]">
          <img
            :src="item.image"
            :alt="item.name"
            class="h-full w-full object-cover"
            :style="{ filter: item.filter || 'none' }"
          />
        </div>

        <div class="min-w-0 flex-1">
          <p class="truncate text-[13px] font-semibold text-gray-900">{{ item.name }}</p>
          <p class="mt-0.5 text-[10px] text-gray-400">
            {{ item.color }} · {{ item.size }} · × {{ item.quantity }}
          </p>
        </div>

        <p class="shrink-0 text-[13px] font-semibold text-gray-900">
          {{ formatAccountMoney(item.price * item.quantity) }}
        </p>
      </div>
    </div>

    <footer class="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p class="text-[11px] text-gray-500">
        共 {{ itemCount }} 件 · 合计
        <span class="ml-1 text-[15px] font-bold text-gray-900">
          {{ formatAccountMoney(order.total) }}
        </span>
      </p>

      <button type="button" class="account-details-btn" @click="emit('view', order)">
        查看详情
        <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            d="M9 5l7 7-7 7"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
          />
        </svg>
      </button>
    </footer>
  </article>
</template>
