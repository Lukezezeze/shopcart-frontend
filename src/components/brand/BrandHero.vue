<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  brand: { type: Object, required: true },
  index: { type: Number, default: 1 },
  total: { type: Number, default: 1 }
})

const videoRef = ref(null)
const playing = ref(true)
const progress = ref(0)
const duration = ref(0)
const stats = ref([])
let statsFrame = 0

const pad = (value) => String(value).padStart(2, '0')
const indexLabel = computed(() => pad(props.index))
const totalLabel = computed(() => pad(props.total))

const timeLabel = computed(() => {
  const current = Math.round(progress.value * duration.value)
  return `0:${pad(Math.min(current, 59))}`
})

const firstCollectionId = computed(() => `collection-${props.brand.collections[0]?.key}`)

function isYear(value) {
  return typeof value === 'number' && value >= 1800 && value <= 2100
}

function formatNumber(value) {
  return typeof value === 'number' ? value.toLocaleString('en-US') : value
}

function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  const top = el.getBoundingClientRect().top + window.scrollY - 56
  window.scrollTo({ top, behavior: 'smooth' })
}

function togglePlay() {
  const video = videoRef.value
  if (!video) return
  if (video.paused) {
    video.play().catch(() => {
      playing.value = false
    })
  } else {
    video.pause()
  }
}

function onTimeUpdate() {
  const video = videoRef.value
  if (!video || !video.duration) return
  duration.value = video.duration
  progress.value = video.currentTime / video.duration
}

function seek(event) {
  const video = videoRef.value
  if (!video || !video.duration) return
  const rect = event.currentTarget.getBoundingClientRect()
  const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
  video.currentTime = ratio * video.duration
  progress.value = ratio
}

function animateStats() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (reduceMotion) {
    stats.value = props.brand.stats.map((stat) => ({ ...stat, shown: formatNumber(stat.value) }))
    return
  }

  const startedAt = performance.now()
  const totalDuration = 1500
  const easeOut = (t) => 1 - Math.pow(1 - t, 3)

  const tick = (now) => {
    const t = Math.min(1, (now - startedAt) / totalDuration)
    stats.value = props.brand.stats.map((stat) => {
      if (typeof stat.value !== 'number' || isYear(stat.value)) {
        return { ...stat, shown: formatNumber(stat.value) }
      }
      return {
        ...stat,
        shown: Math.round(stat.value * easeOut(t)).toLocaleString('en-US')
      }
    })
    if (t < 1) statsFrame = requestAnimationFrame(tick)
  }

  statsFrame = requestAnimationFrame(tick)
}

onMounted(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  stats.value = props.brand.stats.map((stat) => ({
    ...stat,
    shown:
      typeof stat.value === 'number' && !isYear(stat.value) ? '0' : formatNumber(stat.value)
  }))
  animateStats()

  const video = videoRef.value
  if (!video) return

  if (reduceMotion) {
    video.pause()
    playing.value = false
    return
  }

  video.play().catch(() => {
    playing.value = false
  })
})

onBeforeUnmount(() => cancelAnimationFrame(statsFrame))
</script>

<template>
  <section class="relative bg-white">
    <div class="grid min-h-[calc(100vh-124px)] lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <!-- 左：品牌短片 -->
      <div class="flex flex-col px-5 pb-8 pt-8 md:px-10 md:pb-10 md:pt-10">
        <div class="flex items-start justify-between gap-4">
          <div
            class="flex items-center gap-2.5 text-[9px] font-semibold uppercase tracking-[0.32em] text-gray-500 md:text-[10px]"
          >
            <span
              class="h-1.5 w-1.5 rounded-full"
              :style="{ backgroundColor: brand.accent }"
            ></span>
            品牌影像 / Brand Film
          </div>
          <span
            class="shrink-0 text-[9px] font-medium uppercase tracking-[0.3em] text-gray-400 md:text-[10px]"
          >
            N°{{ indexLabel }} — {{ brand.since }}
          </span>
        </div>

        <div
          class="relative mt-6 aspect-[4/3] overflow-hidden rounded-2xl bg-gray-100 ring-1 ring-gray-900/5 lg:aspect-auto lg:min-h-[320px] lg:flex-1"
        >
          <video
            ref="videoRef"
            class="brand-film absolute inset-0 h-full w-full object-cover"
            :poster="brand.poster"
            :aria-label="`${brand.name} 品牌故事短片`"
            autoplay
            muted
            loop
            playsinline
            preload="metadata"
            @play="playing = true"
            @pause="playing = false"
            @timeupdate="onTimeUpdate"
          >
            <source :src="brand.film" type="video/mp4" />
          </video>
        </div>

        <div class="mt-4 flex items-center justify-between gap-5">
          <div class="min-w-0">
            <p class="text-[9px] uppercase tracking-[0.32em] text-gray-400">
              Film {{ indexLabel }}
            </p>
            <p class="mt-1 truncate text-[13px] font-semibold text-gray-900">
              {{ brand.en }} — 品牌故事短片
            </p>
          </div>

          <div class="flex shrink-0 items-center gap-3">
            <button
              type="button"
              class="flex h-9 w-9 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-700 transition hover:border-gray-900 hover:bg-gray-50"
              :aria-label="playing ? '暂停品牌短片' : '播放品牌短片'"
              @click="togglePlay"
            >
              <svg
                v-if="playing"
                class="h-3.5 w-3.5"
                fill="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
              <svg
                v-else
                class="ml-0.5 h-3.5 w-3.5"
                fill="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M8 5.5v13l11-6.5z" />
              </svg>
            </button>

            <button
              type="button"
              class="group w-24 text-left md:w-32"
              aria-label="短片播放进度"
              @click="seek"
            >
              <span class="block h-1 w-full rounded-full bg-gray-200">
                <span
                  class="block h-1 rounded-full"
                  :style="{ width: `${Math.min(progress, 1) * 100}%`, backgroundColor: brand.accent }"
                ></span>
              </span>
              <span
                class="mt-2 flex justify-between text-[9px] font-medium tabular-nums text-gray-400"
              >
                <span>{{ timeLabel }}</span>
                <span>LOOP</span>
              </span>
            </button>
          </div>
        </div>
      </div>

      <!-- 右：品牌故事 -->
      <div
        class="relative flex flex-col justify-between overflow-hidden border-t border-gray-200 bg-white px-5 py-10 md:px-9 md:py-12 lg:border-l lg:border-t-0 xl:px-12"
      >
        <span
          class="pointer-events-none absolute -right-6 top-16 hidden select-none text-[15rem] font-black leading-none text-gray-900/[0.035] xl:block"
          aria-hidden="true"
        >
          {{ brand.en.charAt(0) }}
        </span>

        <div class="relative">
          <div
            class="flex items-center gap-3 text-[9px] font-semibold uppercase tracking-[0.32em] text-gray-500 md:text-[10px]"
          >
            <span class="inline-block h-px w-8" :style="{ backgroundColor: brand.accent }"></span>
            品牌档案 / Brand File
            <span class="ml-auto font-medium tabular-nums text-gray-400">
              {{ indexLabel }} / {{ totalLabel }}
            </span>
          </div>

          <div class="mt-8 md:mt-10">
            <p
              class="text-[9px] font-bold uppercase tracking-[0.34em] md:text-[10px]"
              :style="{ color: brand.accent }"
            >
              {{ brand.taglineEn }}
            </p>

            <h1
              class="mt-4 text-[clamp(2.5rem,5.2vw,5.4rem)] font-black uppercase leading-[0.95] tracking-[-0.045em] text-gray-900"
            >
              <span class="brand-rise">
                <span>{{ brand.en }}</span>
              </span>
            </h1>

            <p
              class="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] text-gray-500"
            >
              <span class="text-base font-bold text-gray-900">{{ brand.cn }}</span>
              <span class="h-3 w-px bg-gray-200"></span>
              <span>{{ brand.origin }}</span>
              <span class="h-3 w-px bg-gray-200"></span>
              <span>{{ brand.since }} 年创立</span>
            </p>
          </div>

          <p class="mt-7 max-w-md text-[15px] font-semibold leading-8 tracking-tight text-gray-900 md:text-base">
            {{ brand.tagline }}
          </p>
          <p class="mt-3 max-w-md text-[13px] leading-7 text-gray-500">
            {{ brand.intro }}
          </p>

          <div class="mt-6 max-w-md border-l pl-5" :style="{ borderColor: `${brand.accent}66` }">
            <p class="text-[13px] font-medium leading-7 text-gray-700">
              「{{ brand.quote.text }}」
            </p>
            <p class="mt-2 text-[9px] font-semibold uppercase tracking-[0.24em] text-gray-400">
              {{ brand.quote.source }}
            </p>
          </div>
        </div>

        <div class="relative mt-10">
          <div
            class="grid grid-cols-3 divide-x divide-gray-200 border-t border-gray-200 pt-6"
          >
            <div
              v-for="(stat, i) in stats"
              :key="stat.label"
              class="min-w-0"
              :class="i ? 'pl-4' : ''"
            >
              <p
                class="text-[clamp(1.15rem,1.9vw,1.65rem)] font-black leading-none tracking-tight text-gray-900 tabular-nums"
              >
                {{ stat.shown }}<span class="ml-0.5 text-[11px] font-bold">{{ stat.suffix }}</span>
              </p>
              <p
                class="mt-2 truncate text-[9px] font-bold uppercase tracking-[0.16em] text-gray-500"
              >
                {{ stat.label }}
              </p>
              <p class="mt-1 truncate text-[10px] text-gray-400">{{ stat.sub }}</p>
            </div>
          </div>

          <div class="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <button
              type="button"
              class="group inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-[12px] font-bold text-white transition hover:bg-brand-dark"
              @click="scrollToId(firstCollectionId)"
            >
              探索本季精选
              <svg
                class="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M5 12h14m0 0l-6-6m6 6l-6 6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                />
              </svg>
            </button>

            <button
              type="button"
              class="group inline-flex items-center gap-2 text-[12px] font-semibold text-gray-500 transition hover:text-gray-900"
              @click="scrollToId('brand-story')"
            >
              阅读品牌故事
              <span class="h-px w-6 bg-current transition-all group-hover:w-9"></span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
