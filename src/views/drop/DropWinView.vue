<script setup>
import { computed, onBeforeUnmount, onMounted, watch, watchEffect } from 'vue'
import { useRoute } from 'vue-router'

import DropFlowText from '@/components/drop/DropFlowText.vue'
import ShopHeader from '@/components/shop/ShopHeader.vue'
import { useDropStore } from '@/stores/drop'
import {
  formatCountdownClock,
  formatDropDateTime,
  formatDropTime,
  formatMoney,
  pad2
} from '@/utils/drop'

const PAY_WINDOW = 15 * 60 * 1000

const emptyFlowRows = [
  { text: 'LIMITED DROP · 限时掉落 ·', tone: 'solid', duration: 52, delay: -6 },
  {
    text: 'STAY TUNED · 下一场见 ·',
    tone: 'outline',
    duration: 68,
    delay: -22,
    reverse: true
  },
  {
    text: 'GOOD LUCK · 好运常在 ·',
    tone: 'tint',
    duration: 58,
    delay: -38,
    size: 'clamp(4rem, 10vw, 10rem)'
  }
]

const route = useRoute()
const store = useDropStore()

const slug = computed(() => String(route.params.slug || ''))
const drop = computed(() => store.current)
const reservation = computed(() => store.reservation)

const toTimestamp = (value) => {
  if (!value) return 0
  const time = new Date(value).getTime()
  return Number.isFinite(time) ? time : 0
}

const record = computed(() => {
  const current = reservation.value
  const detail = drop.value
  if (!current || current.status !== 'reserved' || !detail) return null

  const product = current.product || detail.products?.[0] || null
  const createdAt = toTimestamp(current.createdAt)
  const expiresAt =
    toTimestamp(current.expiresAt) || (createdAt ? createdAt + PAY_WINDOW : 0)

  return {
    orderNo: current.orderNo || '—',
    product,
    quantity: Number(current.quantity) || 1,
    createdAt,
    expiresAt,
    amount: product?.price ?? null,
    originalAmount: product?.originalPrice ?? null,
    offer: current.offer || detail.offer || null
  }
})

const payRemaining = computed(() => {
  if (!record.value?.expiresAt) return null
  return Math.max(0, record.value.expiresAt - store.serverNow)
})

const payClock = computed(() =>
  record.value?.expiresAt ? formatCountdownClock(payRemaining.value || 0) : '—'
)
const payExpired = computed(() => payRemaining.value !== null && payRemaining.value <= 0)
const payUrgent = computed(
  () => payRemaining.value !== null && payRemaining.value > 0 && payRemaining.value <= 5 * 60 * 1000
)

const payHint = computed(() => {
  if (payExpired.value) return '支付窗口已关闭，名额可能已被释放'
  if (!record.value?.expiresAt) return '支付时间待确认'
  return '超时未支付将释放名额'
})

const emptyTitle = computed(() => (store.error ? '找不到这个场次' : '还没有中签记录'))
const emptyCopy = computed(() => {
  if (store.error) return store.error
  return '本场名额还没有锁定。回到场次页看看还有没有机会，或者去逛逛下一场。'
})

let previousBodyBg = ''

async function load() {
  store.resetCurrent()
  try {
    await store.loadDrop(slug.value)
  } catch {
    // store.error 已在页面呈现
  }
}

onMounted(async () => {
  previousBodyBg = document.body.style.backgroundColor
  document.body.style.backgroundColor = '#fff'
  store.startClock()
  await load()
})

onBeforeUnmount(() => {
  store.stopClock()
  document.body.style.backgroundColor = previousBodyBg
})

watch(slug, load)

watchEffect(() => {
  if (!drop.value) return
  const appTitle = import.meta.env.VITE_APP_TITLE || 'Shopcart'
  document.title = `中签记录 · ${drop.value.title} - ${appTitle}`
})
</script>

<template>
  <div class="min-h-screen bg-white font-sans text-gray-900 antialiased">
    <ShopHeader :show-nav="true" />

    <main class="relative isolate overflow-hidden bg-white">
      <DropFlowText v-if="record" />
      <DropFlowText v-else :rows="emptyFlowRows" />

      <div
        class="relative z-10 mx-auto flex min-h-[calc(100vh-4.5rem)] w-full max-w-[1200px] flex-col justify-center px-4 pb-24 pt-24 sm:px-6 md:py-14 lg:py-20"
      >
        <!-- 加载 -->
        <div
          v-if="store.loadingDrop && !drop"
          class="mx-auto w-full max-w-[940px] overflow-hidden rounded-[1.6rem] border-2 border-gray-200 bg-white p-6 shadow-[8px_8px_0_#e5e7eb] sm:rounded-[2rem] sm:p-10"
        >
          <div class="drop-skeleton h-4 w-40"></div>
          <div class="drop-skeleton mt-6 h-12 w-2/3"></div>
          <div class="mt-8 grid gap-6 md:grid-cols-2">
            <div class="drop-skeleton h-36 rounded-2xl"></div>
            <div class="space-y-5">
              <div class="drop-skeleton h-4 w-2/3"></div>
              <div class="drop-skeleton h-4 w-1/2"></div>
              <div class="drop-skeleton h-4 w-3/5"></div>
            </div>
          </div>
          <div class="drop-skeleton mt-8 h-12 w-full rounded-full"></div>
        </div>

        <!-- 中签记录 -->
        <article
          v-else-if="record && drop"
          class="drop-rise relative mx-auto w-full max-w-[940px] overflow-hidden rounded-[1.6rem] border-2 border-gray-900 bg-white shadow-[8px_8px_0_#005838] sm:rounded-[2rem] sm:shadow-[12px_12px_0_#005838]"
        >
          <!-- 票根头 -->
          <div
            class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-b-2 border-gray-900 bg-brand px-5 py-3 text-[9px] font-bold uppercase tracking-[0.22em] text-white sm:px-8 sm:text-[10px]"
          >
            <span class="flex items-center gap-2">
              <span class="h-1.5 w-1.5 rounded-full bg-[#ffb09c]"></span>
              DROP {{ pad2(drop.no) }} / {{ pad2(drop.seriesTotal || 4) }} · {{ drop.category }}
            </span>
            <span class="flex items-center gap-1.5">
              <svg
                class="h-3 w-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  d="M5 13l4 4L19 7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2.5"
                />
              </svg>
              RESERVED · 已中签
            </span>
          </div>

          <div class="p-5 sm:p-8 md:p-10">
            <header class="flex items-start justify-between gap-4 sm:gap-6">
              <div class="min-w-0">
                <div class="flex items-center gap-3 sm:gap-4">
                  <span class="win-check">
                    <svg
                      class="h-5 w-5 sm:h-6 sm:w-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        d="M5 13l4 4L19 7"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2.6"
                      />
                    </svg>
                  </span>
                  <div>
                    <p
                      class="text-[8px] font-black uppercase tracking-[0.32em] text-[#E23D28] sm:text-[9px]"
                    >
                      YOU GOT IT
                    </p>
                    <h1
                      class="mt-1 text-[clamp(2rem,5vw,3.6rem)] font-black leading-[0.92] tracking-[-0.05em] text-gray-900"
                    >
                      中签记录
                    </h1>
                  </div>
                </div>

                <p class="mt-4 max-w-xl text-xs leading-6 text-gray-500 sm:text-sm">
                  {{ drop.title }} 的名额已为你锁定，请在中签凭证失效前完成支付。
                </p>
              </div>

              <div class="win-stamp" aria-hidden="true">
                <span class="win-stamp__main">中签</span>
                <span class="win-stamp__sub">RESERVED</span>
              </div>
            </header>

            <div class="my-6 border-t-2 border-dashed border-gray-200 sm:my-8"></div>

            <div class="grid gap-6 md:grid-cols-[1.03fr_1fr] md:gap-8">
              <!-- 商品 -->
              <div class="rounded-2xl border border-gray-200 bg-gray-50/70 p-4 sm:p-5">
                <p class="win-field-label">中签商品 / ITEM</p>

                <div class="mt-3 flex items-start gap-4">
                  <RouterLink
                    :to="record.product ? `/products/${record.product.id}` : '/products'"
                    class="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-white p-2"
                    :aria-label="record.product ? `查看 ${record.product.name}` : '查看商品'"
                  >
                    <img
                      v-if="record.product?.image"
                      :src="record.product.image"
                      :alt="record.product.name"
                      class="h-full w-full object-contain mix-blend-multiply"
                    />
                    <svg
                      v-else
                      class="h-7 w-7 text-gray-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        d="M4 7h16v13H4zM8 7V5a4 4 0 018 0v2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="1.6"
                      />
                    </svg>
                  </RouterLink>

                  <div class="min-w-0 flex-1">
                    <h2 class="truncate text-sm font-black text-gray-900 sm:text-base">
                      {{ record.product?.name || '本场精选商品' }}
                    </h2>
                    <p class="mt-1 text-[11px] text-gray-500">
                      {{ drop.category }} · 默认规格 · 数量 × {{ record.quantity }}
                    </p>
                    <p class="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <span class="text-lg font-black text-gray-900 sm:text-xl">
                        {{
                          record.amount == null
                            ? '—'
                            : formatMoney(record.amount, drop.offer?.currency)
                        }}
                      </span>
                      <span class="text-[8px] font-bold uppercase tracking-[0.18em] text-gray-400">
                        商品价
                      </span>
                      <span
                        v-if="record.originalAmount && record.originalAmount > record.amount"
                        class="text-[11px] text-gray-400 line-through"
                      >
                        {{ formatMoney(record.originalAmount, drop.offer?.currency) }}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <!-- 记录字段 -->
              <dl class="grid grid-cols-2 content-start gap-x-5 gap-y-5">
                <div class="col-span-2">
                  <dt class="win-field-label">订单号 / ORDER NO.</dt>
                  <dd
                    class="drop-number mt-1.5 break-all font-mono text-base font-black tracking-[0.08em] text-gray-900 sm:text-lg"
                  >
                    {{ record.orderNo }}
                  </dd>
                </div>

                <div>
                  <dt class="win-field-label">中签时间 / RESERVED AT</dt>
                  <dd class="mt-1.5 text-xs font-semibold text-gray-900 sm:text-[13px]">
                    {{ formatDropDateTime(record.createdAt) }}
                  </dd>
                </div>

                <div>
                  <dt class="win-field-label">支付截止 / PAY BEFORE</dt>
                  <dd class="mt-1.5 text-xs font-semibold text-gray-900 sm:text-[13px]">
                    {{ formatDropTime(record.expiresAt) }}
                  </dd>
                </div>

                <div class="col-span-2">
                  <dt class="win-field-label">本场权益 / OFFER</dt>
                  <dd class="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span class="text-sm font-black text-[#E23D28]">
                      {{ record.offer?.label || '—' }}
                    </span>
                    <span v-if="record.offer?.note" class="text-[11px] text-gray-500">
                      {{ record.offer.note }}
                    </span>
                  </dd>
                </div>
              </dl>
            </div>

            <div class="my-6 border-t-2 border-dashed border-gray-200 sm:my-8"></div>

            <footer>
              <div class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p class="win-field-label">PAY WITHIN / 支付剩余</p>
                  <p class="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span
                      class="drop-number text-[2rem] font-black leading-none sm:text-[2.4rem]"
                      :class="payExpired || payUrgent ? 'text-[#E23D28]' : 'text-gray-900'"
                    >
                      {{ payClock }}
                    </span>
                    <span
                      class="text-[11px] font-medium"
                      :class="payExpired ? 'text-[#E23D28]' : 'text-gray-500'"
                    >
                      {{ payHint }}
                    </span>
                  </p>
                </div>

                <div class="flex flex-col gap-2.5 sm:flex-row">
                  <RouterLink to="/cart" class="win-primary">
                    去购物车结算
                    <svg
                      class="h-3.5 w-3.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        d="M5 12h14m0 0l-6-6m6 6l-6 6"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                      />
                    </svg>
                  </RouterLink>
                  <RouterLink to="/drops" class="win-secondary">继续逛场次</RouterLink>
                </div>
              </div>

              <div
                class="mt-5 flex flex-col gap-2 border-t border-gray-100 pt-4 text-[10px] text-gray-400 sm:flex-row sm:items-center sm:justify-between"
              >
                <p>中签凭证 · 请勿向他人透露订单号</p>
                <RouterLink
                  :to="`/drops/${slug}`"
                  class="font-semibold text-gray-500 underline-offset-4 transition hover:text-gray-900 hover:underline"
                >
                  ← 查看场次详情
                </RouterLink>
              </div>
            </footer>
          </div>
        </article>

        <!-- 空态 / 场次不存在 -->
        <article
          v-else
          class="drop-rise relative mx-auto w-full max-w-[640px] overflow-hidden rounded-[1.6rem] border-2 border-gray-900 bg-white p-7 text-center shadow-[8px_8px_0_#005838] sm:rounded-[2rem] sm:p-12 sm:shadow-[12px_12px_0_#005838]"
        >
          <p class="text-[9px] font-black uppercase tracking-[0.32em] text-[#E23D28]">
            {{ store.error ? 'DROP NOT FOUND' : 'NO RECORD YET' }}
          </p>
          <h1 class="mt-3 text-[clamp(1.8rem,5vw,2.6rem)] font-black tracking-[-0.04em]">
            {{ emptyTitle }}
          </h1>
          <p class="mx-auto mt-3 max-w-md text-xs leading-6 text-gray-500 sm:text-sm">
            {{ emptyCopy }}
          </p>

          <div class="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
            <RouterLink :to="`/drops/${slug}`" class="win-primary">回到本场</RouterLink>
            <RouterLink to="/drops" class="win-secondary">全部场次</RouterLink>
          </div>
        </article>

        <p
          v-if="record"
          class="relative mx-auto mt-8 hidden max-w-[940px] text-center text-[9px] font-bold uppercase tracking-[0.26em] text-gray-400 sm:block"
        >
          Shopcart · Limited Drop · 中签记录
        </p>
      </div>
    </main>
  </div>
</template>
