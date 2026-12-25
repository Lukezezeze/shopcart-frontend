<script setup>
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  item: { type: Object, required: true },
  index: { type: Number, required: true },
  total: { type: Number, required: true },
  activeIndex: { type: Number, default: 0 },
  opacity: { type: Number, default: 1 },
  now: { type: Number, default: () => Date.now() }
})

const emit = defineEmits(['jump'])

const selectedColor = ref(props.item.colorName || props.item.colors?.[0]?.name || '')
const reminded = ref(false)

const pad2 = (value) => String(value).padStart(2, '0')

const active = computed(() => props.activeIndex === props.index)
const displayName = computed(() => props.item.displayName || props.item.name)

const activeColor = computed(
  () =>
    props.item.colors?.find((color) => color.name === selectedColor.value) ||
    props.item.colors?.[0] ||
    null
)

const imageStyle = computed(() => ({
  objectPosition: props.item.imagePosition || '50% 50%',
  filter: activeColor.value?.filter || 'none'
}))

const priceLabel = computed(() => {
  const value = Number(props.item.price) || 0
  return `¥${new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 0 }).format(value)}`
})

const countdown = computed(() => {
  const target = new Date(props.item.releaseAt).getTime()
  const diff = target - props.now

  if (!Number.isFinite(target) || diff <= 0) {
    return { label: '已发售', urgent: false, released: true }
  }

  const days = Math.floor(diff / 86400000)
  const hours = Math.floor((diff % 86400000) / 3600000)
  const minutes = Math.floor((diff % 3600000) / 60000)

  return {
    label:
      days > 0
        ? `D-${pad2(days)} · ${pad2(hours)}H`
        : `${pad2(hours)}H ${pad2(minutes)}M`,
    urgent: diff <= 3 * 86400000,
    released: false
  }
})

function selectColor(color) {
  selectedColor.value = color.name
}

function remind() {
  if (reminded.value) return
  reminded.value = true
  ElMessage.success(`已设置「${displayName.value}」发售提醒`)
}
</script>

<template>
  <article
    class="new-row"
    :class="{ 'is-active': active }"
    :style="{ zIndex: index + 2 }"
    :aria-label="`${displayName}，第 ${index + 1} 件新品`"
  >
    <span class="new-row__seam" aria-hidden="true"></span>

    <div class="new-row__inner" :style="{ opacity }">
      <div class="new-row__grid">
        <!-- 左：新品图 -->
        <figure class="new-media" data-new-reveal style="--new-delay: 0ms">
          <div class="new-media__frame">
            <img
              :src="item.image"
              :alt="`${displayName} 新品图`"
              class="new-media__img"
              :style="imageStyle"
              loading="lazy"
            />

            <span class="new-media__index">{{ pad2(index + 1) }}</span>
            <span class="new-media__badge">{{ item.badge }}</span>

            <figcaption class="new-media__caption">
              <span>{{ selectedColor }}</span>
              <span>{{ item.imageCaption }}</span>
            </figcaption>

            <span class="new-media__stamp" aria-hidden="true">
              <span>NEW</span>
              <span>ARRIVAL</span>
            </span>
          </div>
        </figure>

        <!-- 右：发售信息 -->
        <div class="new-copy" data-new-reveal style="--new-delay: 90ms">
          <div class="new-copy__meta">
            <span>NO. {{ pad2(index + 1) }} / {{ pad2(total) }}</span>
            <span>{{ item.releaseLabel }}</span>
          </div>

          <div class="new-copy__body">
            <p class="new-kicker">{{ item.kicker }}</p>
            <h2 class="new-title">{{ displayName }}</h2>
            <p class="new-tagline">{{ item.tagline }}</p>
            <p class="new-desc">{{ item.description }}</p>

            <div class="new-price-row">
              <span class="new-price">{{ priceLabel }}</span>
              <span class="new-price-note">含税 / CNY</span>
              <span class="new-countdown" :class="{ 'is-urgent': countdown.urgent }">
                <span class="new-countdown__dot"></span>
                {{ countdown.released ? 'AVAILABLE NOW' : `距发售 ${countdown.label}` }}
              </span>
            </div>

            <dl class="new-specs">
              <div v-for="spec in item.specs" :key="spec.label">
                <dt>{{ spec.label }}</dt>
                <dd>{{ spec.value }}</dd>
              </div>
            </dl>
          </div>

          <div class="new-copy__bottom">
            <div class="new-actions">
              <RouterLink :to="`/products/${item.id}`" class="new-cta">
                {{ countdown.released ? '立即购买' : '查看商品' }}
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

              <button
                type="button"
                class="new-remind"
                :class="{ 'is-set': reminded }"
                @click="remind"
              >
                {{ reminded ? '已设提醒' : '设置提醒' }}
              </button>

              <div class="new-colors" role="group" aria-label="选择颜色">
                <button
                  v-for="color in item.colors?.slice(0, 5)"
                  :key="color.name"
                  type="button"
                  class="new-color"
                  :class="{ 'is-on': color.name === selectedColor }"
                  :style="{ backgroundColor: color.value }"
                  :aria-label="color.name"
                  :title="color.name"
                  @click="selectColor(color)"
                ></button>
                <span class="new-color-name">{{ selectedColor }}</span>
              </div>
            </div>

            <div class="new-rail">
              <span class="new-rail__hint">SCROLL TO UNFOLD</span>
              <div class="new-rail__ticks">
                <button
                  v-for="tick in total"
                  :key="tick"
                  type="button"
                  :class="{ 'is-on': tick - 1 === activeIndex }"
                  :aria-label="`查看第 ${tick} 件新品`"
                  @click="emit('jump', tick - 1)"
                ></button>
              </div>
              <span class="new-rail__count">{{ pad2(activeIndex + 1) }} / {{ pad2(total) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </article>
</template>
