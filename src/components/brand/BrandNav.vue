<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  brand: { type: Object, required: true },
  sections: { type: Array, default: () => [] },
  index: { type: Number, default: 1 },
  total: { type: Number, default: 1 }
})

const activeId = ref(props.sections[0]?.id || '')
const progress = ref(0)
let frame = 0

function update() {
  frame = 0

  const scrollable = document.documentElement.scrollHeight - window.innerHeight
  progress.value = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0

  let current = props.sections[0]?.id || ''
  props.sections.forEach((section) => {
    const el = document.getElementById(section.id)
    if (el && el.getBoundingClientRect().top <= 100) current = section.id
  })

  // 走完最后一个分类后（引言 / 下一个品牌区域）不再高亮任何分类
  const lastSection = props.sections[props.sections.length - 1]
  const lastEl = lastSection ? document.getElementById(lastSection.id) : null
  if (lastEl && lastEl.getBoundingClientRect().bottom < 180) current = ''

  activeId.value = current
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(update)
}

function scrollTo(id) {
  const el = document.getElementById(id)
  if (!el) return
  const top = el.getBoundingClientRect().top + window.scrollY - 56
  window.scrollTo({ top, behavior: 'smooth' })
}

onMounted(() => {
  update()
  window.addEventListener('scroll', schedule, { passive: true })
})

watch(
  () => props.sections,
  () => nextTick(update),
  { deep: true }
)

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  window.removeEventListener('scroll', schedule)
})

const pad = (value) => String(value).padStart(2, '0')
</script>

<template>
  <div
    class="sticky top-0 z-40 border-b border-gray-200 bg-white/95 text-gray-900 shadow-sm backdrop-blur-xl"
  >
    <div class="mx-auto flex h-14 max-w-[1440px] items-center gap-3 px-4 md:gap-5 md:px-8">
      <RouterLink
        to="/"
        class="flex shrink-0 items-center gap-2.5"
        :aria-label="`${brand.name} 返回商城首页`"
      >
        <span
          class="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-black"
          :style="{ backgroundColor: brand.accent, color: brand.accentInk }"
        >
          {{ pad(index) }}
        </span>
        <span class="hidden text-[12px] font-bold tracking-[0.2em] text-gray-900 sm:block">
          {{ brand.mark }}
        </span>
      </RouterLink>

      <span class="h-4 w-px shrink-0 bg-gray-200"></span>

      <nav class="brand-nav-scroll flex flex-1 items-center gap-1 overflow-x-auto text-[13px]">
        <a
          v-for="section in sections"
          :key="section.id"
          :href="`#${section.id}`"
          class="shrink-0 rounded-full px-3 py-2 transition-colors duration-300"
          :class="
            activeId === section.id
              ? 'bg-brand/10 text-brand'
              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
          "
          :aria-current="activeId === section.id ? 'true' : undefined"
          @click.prevent="scrollTo(section.id)"
        >
          {{ section.label }}
        </a>
      </nav>

      <div class="hidden shrink-0 items-center gap-4 md:flex">
        <span class="text-[10px] font-medium uppercase tracking-[0.24em] text-gray-400">
          {{ pad(index) }} / {{ pad(total) }}
        </span>
        <RouterLink
          to="/#brands"
          class="flex items-center gap-1.5 rounded-full border border-gray-300 px-3.5 py-1.5 text-[11px] font-semibold text-gray-600 transition hover:border-gray-900 hover:text-gray-900"
        >
          全部品牌
          <svg class="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              d="M7 17L17 7M17 7H8M17 7v9"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
            />
          </svg>
        </RouterLink>
      </div>
    </div>

    <div class="h-px w-full bg-gray-100">
      <div
        class="h-px origin-left"
        :style="{ width: `${progress * 100}%`, backgroundColor: brand.accent }"
      ></div>
    </div>
  </div>
</template>
