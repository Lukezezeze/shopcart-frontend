<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

import DropCtaButton from '@/components/drop/DropCtaButton.vue'
import DropHero from '@/components/drop/DropHero.vue'
import DropMarquee from '@/components/drop/DropMarquee.vue'
import DropNext from '@/components/drop/DropNext.vue'
import DropProducts from '@/components/drop/DropProducts.vue'
import DropReminderSheet from '@/components/drop/DropReminderSheet.vue'
import DropRules from '@/components/drop/DropRules.vue'
import DropStory from '@/components/drop/DropStory.vue'
import ShopFooter from '@/components/shop/ShopFooter.vue'
import ShopHeader from '@/components/shop/ShopHeader.vue'
import { useDropStore } from '@/stores/drop'
import {
  formatCountdown,
  formatMoney,
  getCountdown,
  getDropStatusLabel,
  pad2
} from '@/utils/drop'

const route = useRoute()
const router = useRouter()
const store = useDropStore()

const slug = computed(() => String(route.params.slug || ''))
const drop = computed(() => store.current)
const parts = computed(() => getCountdown(drop.value?.schedule, store.serverNow))
const status = computed(() => drop.value?.status || 'upcoming')
const accent = computed(() => drop.value?.theme?.accent || '#E23D28')
const reserved = computed(() => store.reservation?.status === 'reserved')

const reminderOpen = ref(false)
const submittingReminder = ref(false)

let statusTimer = null

const pillLabel = computed(() => {
  if (!drop.value) return ''
  if (status.value === 'upcoming') return `距开抢 ${formatCountdown(parts.value)}`
  if (['live', 'low_stock'].includes(status.value)) return `距结束 ${formatCountdown(parts.value)}`
  if (status.value === 'sold_out') return '本场已售罄'
  if (status.value === 'ended') return '本场已结束'
  if (status.value === 'paused') return '本场暂停'
  return ''
})

const activityText = computed(() => {
  if (!drop.value) return ''
  const count = (drop.value.reminder?.count || 0).toLocaleString('en-US')
  if (status.value === 'upcoming') {
    return `${count} 人已设置提醒 · 开抢前 10 分钟通知`
  }
  if (['live', 'low_stock'].includes(status.value)) {
    return `本场限量 ${drop.value.stock?.total || 0} 份 · ${count} 人已设置提醒`
  }
  if (status.value === 'sold_out') return '本场已售罄 · 可加入候补或查看下一场'
  if (status.value === 'ended') return '本场已结束 · 看看下一场'
  return `${count} 人已设置提醒`
})

function stopStatusPolling() {
  if (statusTimer) {
    window.clearInterval(statusTimer)
    statusTimer = null
  }
}

function startStatusPolling() {
  stopStatusPolling()
  statusTimer = window.setInterval(async () => {
    if (document.hidden || !drop.value) return
    if (['ended', 'sold_out', 'paused'].includes(drop.value.status)) return
    await store.refreshStatus(slug.value)
  }, 5000)
}

async function handlePrimary() {
  if (!drop.value || store.actionLoading) return

  if (reserved.value) {
    router.push({ name: 'drop-win', params: { slug: slug.value } })
    return
  }

  if (status.value === 'upcoming') {
    reminderOpen.value = true
    return
  }

  if (status.value === 'sold_out') {
    if (!store.waitlisted) {
      try {
        await store.joinWaitlist()
      } catch {
        // store 已提示
      }
    }
    return
  }

  if (['ended', 'paused'].includes(status.value)) return

  try {
    const reservation = await store.reserve()
    if (!reservation) return

    if (reservation.status === 'reserved') {
      await store.refreshStatus(slug.value)
      router.push({ name: 'drop-win', params: { slug: slug.value } })
      return
    }

    // 后端仍然返回排队态时，不再展示排队页；给出轻提示即可
    ElMessage.info('名额已锁定，订单生成后会提示你')
    await store.refreshStatus(slug.value)
  } catch (error) {
    if (error?.code === 'SOLD_OUT') {
      await store.refreshStatus(slug.value)
    }
  }
}

async function submitReminder(channel) {
  submittingReminder.value = true
  try {
    await store.setReminder(channel)
    reminderOpen.value = false
  } catch {
    // store 已提示
  } finally {
    submittingReminder.value = false
  }
}

async function load() {
  stopStatusPolling()
  reminderOpen.value = false
  store.resetCurrent()

  try {
    const result = await store.loadDrop(slug.value)
    startStatusPolling()

    const reservation = result?.userState?.reservation
    if (reservation?.status === 'queued') {
      // 排队流程暂时停用：清理掉旧的排队预约，避免再次进入等待态
      await store.cancelReservation().catch(() => {})
    }
  } catch {
    // store.error 展示错误
  }
}

onMounted(async () => {
  store.startClock()
  await load()
})

onBeforeUnmount(() => {
  stopStatusPolling()
  store.stopClock()
  document.body.style.overflow = ''
})

watch(slug, async () => {
  await load()
})

watch(
  () => parts.value.total,
  (total, previous) => {
    if (total === 0 && previous > 0) {
      store.refreshStatus(slug.value)
    }
  }
)

watchEffect(() => {
  if (!drop.value) return
  const appTitle = import.meta.env.VITE_APP_TITLE || 'Shopcart'
  document.title = `${drop.value.title} · 限时掉落 - ${appTitle}`
})
</script>

<template>
  <div class="min-h-screen bg-white pb-20 font-sans text-gray-900 antialiased lg:pb-0">
    <ShopHeader :show-nav="true" />

    <template v-if="drop">
      <div class="border-b border-gray-200 bg-white">
        <div
          class="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-2.5 text-[11px] md:px-8"
        >
          <RouterLink
            to="/drops"
            class="group inline-flex items-center gap-1.5 font-semibold text-gray-500 transition hover:text-gray-900"
          >
            <svg class="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M15 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" />
            </svg>
            全部场次
          </RouterLink>
          <span class="font-semibold uppercase tracking-[0.24em] text-gray-400">
            DROP {{ pad2(drop.no) }} / {{ pad2(drop.seriesTotal || 4) }}
          </span>
        </div>
      </div>

      <!-- 已中签提示：不再自动弹窗，改为可长期访问的中签记录入口 -->
      <div v-if="reserved" class="border-b border-brand/15 bg-brand/[0.06]">
        <div
          class="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-4 py-2.5 md:px-8"
        >
          <p class="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-brand">
            <span class="flex h-4 w-4 items-center justify-center rounded-full bg-brand text-white">
              <svg
                class="h-2.5 w-2.5"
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
            </span>
            你已中签，名额已锁定
            <span
              v-if="store.reservation?.orderNo"
              class="font-mono text-[10px] font-medium tracking-wider text-gray-500"
            >
              {{ store.reservation.orderNo }}
            </span>
          </p>
          <RouterLink
            :to="{ name: 'drop-win', params: { slug } }"
            class="text-[11px] font-bold text-brand underline decoration-brand/30 underline-offset-4 transition hover:decoration-brand"
          >
            查看中签记录 →
          </RouterLink>
        </div>
      </div>

      <DropMarquee
        :items="drop.marquee?.items"
        :speed="drop.marquee?.speed"
        :pill-label="pillLabel"
        :band-color="drop.theme?.band"
        :band-text-color="drop.theme?.bandText"
        sticky
      />

      <main>
        <DropHero
          :drop="drop"
          :parts="parts"
          :status="status"
          :reminded="store.reminder.reminded"
          :reserved="reserved"
          :busy="store.actionLoading"
          :waitlisted="store.waitlisted"
          @primary="handlePrimary"
        />

        <div class="border-b border-gray-200 bg-[#fff7ea]">
          <div
            class="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-3 text-[11px] font-semibold text-gray-600 md:px-8"
          >
            <p class="flex items-center gap-2">
              <span class="h-1.5 w-1.5 rounded-full" :style="{ backgroundColor: accent }"></span>
              {{ activityText }}
            </p>
            <p class="text-gray-400">
              {{ getDropStatusLabel(status) }} · {{ pillLabel }}
            </p>
          </div>
        </div>

        <DropProducts :products="drop.products" :accent="accent" />
        <DropStory :story="drop.story" :accent="accent" />
        <DropRules :rules="drop.rules" />
        <DropNext :next-drop="drop.nextDrop" :accent="accent" />
      </main>

      <ShopFooter variant="full" />

      <!-- 移动端固定购买条 -->
      <div class="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div class="flex items-center gap-3">
          <div class="min-w-0 flex-1">
            <p class="truncate text-[9px] font-bold uppercase tracking-[0.16em] text-[#E23D28]">
              {{ drop.offer?.label }} · {{ pillLabel }}
            </p>
            <p class="mt-0.5 text-lg font-black leading-none text-gray-900">
              {{ formatMoney(drop.offer?.amount, drop.offer?.currency) }}
              <span class="ml-1 text-[10px] font-medium text-gray-400">{{ drop.offer?.note }}</span>
            </p>
          </div>

          <DropCtaButton
            :block="false"
            :status="status"
            :reminded="store.reminder.reminded"
            :reserved="reserved"
            :busy="store.actionLoading"
            :waitlisted="store.waitlisted"
            class="shrink-0 px-5"
            @click="handlePrimary"
          />
        </div>
      </div>

      <DropReminderSheet
        :open="reminderOpen"
        :channels="drop.reminder?.channels"
        :current-channel="store.reminder.channel"
        :submitting="submittingReminder"
        @close="reminderOpen = false"
        @submit="submitReminder"
      />
    </template>

    <template v-else>
      <div v-if="store.loadingDrop" class="mx-auto max-w-[1440px] px-4 py-10 md:px-8">
        <div class="drop-skeleton h-16 w-full"></div>
        <div class="mt-8 grid gap-10 lg:grid-cols-12">
          <div class="drop-skeleton aspect-[4/5] rounded-[1.75rem] lg:col-span-7"></div>
          <div class="space-y-4 lg:col-span-5">
            <div class="drop-skeleton h-4 w-1/2"></div>
            <div class="drop-skeleton h-16 w-full"></div>
            <div class="drop-skeleton h-4 w-3/4"></div>
            <div class="drop-skeleton h-32 w-full"></div>
          </div>
        </div>
      </div>

      <div v-else class="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 text-center">
        <p class="text-[10px] font-bold uppercase tracking-[0.3em] text-[#E23D28]">DROP NOT FOUND</p>
        <h1 class="mt-4 text-3xl font-black tracking-tight">这个场次不存在</h1>
        <p class="mt-3 text-sm leading-7 text-gray-500">
          {{ store.error || '场次可能已经下线，或者链接不正确。' }}
        </p>
        <RouterLink
          to="/drops"
          class="mt-7 rounded-full bg-brand px-6 py-3 text-xs font-bold text-white transition hover:bg-brand-dark"
        >
          返回全部场次
        </RouterLink>
      </div>
    </template>
  </div>
</template>
