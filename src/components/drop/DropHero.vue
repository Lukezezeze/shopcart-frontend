<script setup>
import { computed } from 'vue'

import DropCountdown from '@/components/drop/DropCountdown.vue'
import DropCtaButton from '@/components/drop/DropCtaButton.vue'
import DropStatusBadge from '@/components/drop/DropStatusBadge.vue'
import DropSticker from '@/components/drop/DropSticker.vue'
import DropStock from '@/components/drop/DropStock.vue'
import { formatDropDate, formatMoney, pad2 } from '@/utils/drop'

const props = defineProps({
  drop: { type: Object, required: true },
  parts: { type: Object, required: true },
  status: { type: String, default: 'upcoming' },
  reminded: { type: Boolean, default: false },
  reserved: { type: Boolean, default: false },
  busy: { type: Boolean, default: false },
  waitlisted: { type: Boolean, default: false }
})

const emit = defineEmits(['primary'])

const isCoupon = computed(() => props.drop.offer?.type === 'coupon')
const isLive = computed(() => ['live', 'low_stock'].includes(props.status))

const countdownLabel = computed(() => {
  if (props.status === 'upcoming') return '距离开始'
  if (props.status === 'ended') return '本场已结束'
  return '距离结束'
})

const primaryLabel = computed(() => {
  if (props.reserved) return '名额已锁定，点击查看中签记录'
  if (props.status === 'upcoming') return '开抢前会提醒你'
  if (props.status === 'sold_out') return '本场已售罄，可加入候补'
  if (props.status === 'ended') return '下一场见'
  return '锁定名额后 15 分钟内完成支付'
})
</script>

<template>
  <section class="relative overflow-hidden border-b border-gray-200 bg-white">
    <div
      class="mx-auto grid max-w-[1440px] gap-10 px-4 py-10 md:px-8 lg:grid-cols-12 lg:gap-14 lg:py-14"
    >
      <!-- 主视觉 -->
      <div class="relative lg:col-span-6">
        <div class="drop-rise relative z-10">
          <div
            class="relative overflow-hidden rounded-[1.75rem] border-2 border-gray-900 bg-gray-100 shadow-[8px_8px_0_#f3efe7]"
          >
            <div class="aspect-[4/3] overflow-hidden">
              <img
                :src="drop.hero?.image"
                :alt="drop.hero?.alt || drop.title"
                class="h-full w-full object-cover"
              />
            </div>

            <div
              class="absolute left-4 top-4 rounded-full border border-gray-900 bg-white/90 px-3 py-1 text-[9px] font-black uppercase tracking-[0.22em] text-gray-900 backdrop-blur"
            >
              DROP {{ pad2(drop.no) }} / {{ pad2(drop.seriesTotal || 4) }}
            </div>
          </div>

          <div class="absolute -right-3 -top-6 z-20 md:-right-6">
            <DropSticker :no="drop.no" :total="drop.stock?.total" />
          </div>
        </div>

        <div class="relative z-10 mt-5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.24em] text-gray-400">
          <span>本场主视觉</span>
          <span>{{ drop.category }}</span>
        </div>
      </div>

      <!-- 信息区 -->
      <div class="drop-rise drop-rise-delay flex flex-col justify-center lg:col-span-6">
        <div class="flex flex-wrap items-center gap-3">
          <span class="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400">
            DROP {{ pad2(drop.no) }} · {{ drop.category }}
          </span>
          <DropStatusBadge :status="status" />
        </div>

        <h1
          class="mt-4 text-[clamp(2.5rem,4.8vw,4.6rem)] font-black leading-[0.95] tracking-[-0.045em] text-gray-900"
        >
          {{ drop.title }}
        </h1>
        <p class="mt-3 text-base font-medium text-gray-500 md:text-lg">
          {{ drop.subtitle }}
        </p>

        <!-- 价格 / 优惠 -->
        <div class="mt-7 border-y border-gray-200 py-5">
          <p class="text-[10px] font-bold uppercase tracking-[0.28em] text-[#E23D28]">
            {{ drop.offer?.label }}
          </p>

          <div class="mt-2 flex flex-wrap items-end gap-x-3 gap-y-1">
            <span class="text-[clamp(2.4rem,4vw,3.4rem)] font-black leading-none tracking-[-0.04em] text-gray-900">
              {{ formatMoney(drop.offer?.amount, drop.offer?.currency) }}
            </span>

            <span
              v-if="isCoupon"
              class="mb-1 rounded-md bg-[#E23D28] px-1.5 py-0.5 text-[10px] font-black text-white"
            >
              券
            </span>

            <span
              v-if="!isCoupon && drop.offer?.originalAmount"
              class="mb-1.5 text-sm text-gray-400 line-through"
            >
              {{ formatMoney(drop.offer.originalAmount, drop.offer.currency) }}
            </span>
          </div>

          <p class="mt-2 text-xs leading-6 text-gray-500">
            {{ drop.offer?.note }}
          </p>
        </div>

        <!-- 倒计时 -->
        <div class="mt-6">
          <div class="flex items-center justify-between">
            <p class="text-[10px] font-bold uppercase tracking-[0.26em] text-gray-400">
              {{ countdownLabel }}
            </p>
            <p v-if="isLive" class="text-[10px] font-semibold text-[#E23D28]">
              售完即止
            </p>
          </div>

          <DropCountdown
            class="mt-3"
            :parts="parts"
            :status="status"
            :label="countdownLabel"
          />

          <p v-if="status === 'sold_out'" class="mt-3 text-xs font-semibold text-[#E23D28]">
            本场已售罄。加入候补，有库存释放会第一时间通知你。
          </p>
        </div>

        <!-- 库存 -->
        <DropStock
          class="mt-6"
          :stock="drop.stock"
          :status="status"
          :accent="drop.theme?.accent || '#E23D28'"
        />

        <!-- CTA -->
        <div class="mt-7">
          <DropCtaButton
            :status="status"
            :reminded="reminded"
            :reserved="reserved"
            :busy="busy"
            :waitlisted="waitlisted"
            @click="emit('primary')"
          />
          <p class="mt-3 text-center text-[11px] leading-5 text-gray-400">
            {{ primaryLabel }}
          </p>
        </div>
      </div>
    </div>

    <!-- 场次信息条 -->
    <div class="border-t border-gray-200 bg-white">
      <div
        class="mx-auto grid max-w-[1440px] grid-cols-2 gap-x-6 gap-y-3 px-4 py-4 text-[11px] md:grid-cols-5 md:px-8"
      >
        <p class="text-gray-500">
          <span class="block text-[9px] uppercase tracking-[0.2em] text-gray-400">开抢</span>
          <span class="mt-1 block font-semibold text-gray-900">{{
            formatDropDate(drop.schedule?.startsAt)
          }}</span>
        </p>
        <p class="text-gray-500">
          <span class="block text-[9px] uppercase tracking-[0.2em] text-gray-400">结束</span>
          <span class="mt-1 block font-semibold text-gray-900">{{
            formatDropDate(drop.schedule?.endsAt)
          }}</span>
        </p>
        <p class="text-gray-500">
          <span class="block text-[9px] uppercase tracking-[0.2em] text-gray-400">限购</span>
          <span class="mt-1 block font-semibold text-gray-900">
            每人限 {{ drop.limit?.perUser || 1 }} 份
          </span>
        </p>
        <p class="text-gray-500">
          <span class="block text-[9px] uppercase tracking-[0.2em] text-gray-400">提醒</span>
          <span class="mt-1 block font-semibold text-gray-900">
            {{ (drop.reminder?.count || 0).toLocaleString('en-US') }} 人已设置
          </span>
        </p>
        <a
          href="#drop-rules"
          class="inline-flex items-center gap-2 self-end text-[11px] font-bold text-gray-500 transition hover:text-gray-900"
        >
          查看抢购规则
          <span class="h-px w-6 bg-current"></span>
        </a>
      </div>
    </div>
  </section>
</template>
