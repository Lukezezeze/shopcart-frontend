<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  channels: { type: Array, default: () => ['inapp', 'sms', 'email'] },
  currentChannel: { type: String, default: 'inapp' },
  submitting: { type: Boolean, default: false }
})

const emit = defineEmits(['close', 'submit'])

const selected = ref('inapp')

const channelMeta = {
  inapp: { label: '站内信', desc: '打开商城即可看到提醒' },
  sms: { label: '短信', desc: '发送到绑定手机号' },
  email: { label: '邮件', desc: '发送到绑定邮箱' }
}

watch(
  () => props.open,
  (open) => {
    if (open) {
      selected.value = props.currentChannel || props.channels[0] || 'inapp'
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
  }
)

function close() {
  if (props.submitting) return
  emit('close')
}

function submit() {
  emit('submit', selected.value)
}

function onKeydown(event) {
  if (event.key === 'Escape' && props.open) close()
}

onMounted(() => document.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition name="drop-sheet">
      <div
        v-if="open"
        class="fixed inset-0 z-[110] flex items-end justify-center bg-gray-950/30 p-0 backdrop-blur-sm md:items-center md:p-6"
        @click.self="close"
      >
        <div
          class="w-full max-w-md rounded-t-[1.75rem] bg-white p-6 shadow-2xl md:rounded-[1.75rem] md:p-8"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drop-reminder-title"
        >
          <div class="mx-auto mb-5 h-1 w-10 rounded-full bg-gray-200 md:hidden"></div>

          <p class="text-[9px] font-bold uppercase tracking-[0.3em] text-[#E23D28]">
            REMIND ME
          </p>
          <h2 id="drop-reminder-title" class="mt-2 text-2xl font-black tracking-tight text-gray-900">
            开抢前，提醒我
          </h2>
          <p class="mt-2 text-sm leading-6 text-gray-500">
            我们会在开抢前 10 分钟通过下面的方式提醒你，提醒免费，可随时修改。
          </p>

          <div class="mt-6 space-y-2.5">
            <label
              v-for="channel in channels"
              :key="channel"
              class="flex cursor-pointer items-center justify-between gap-4 rounded-xl border-2 px-4 py-3.5 transition"
              :class="
                selected === channel
                  ? 'border-gray-900 bg-gray-50'
                  : 'border-gray-200 hover:border-gray-300'
              "
            >
              <span>
                <span class="block text-sm font-bold text-gray-900">
                  {{ channelMeta[channel]?.label || channel }}
                </span>
                <span class="mt-0.5 block text-[11px] text-gray-400">
                  {{ channelMeta[channel]?.desc || '' }}
                </span>
              </span>

              <input
                v-model="selected"
                type="radio"
                name="drop-reminder-channel"
                :value="channel"
                class="sr-only"
              />
              <span
                class="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition"
                :class="selected === channel ? 'border-gray-900' : 'border-gray-300'"
              >
                <span
                  v-if="selected === channel"
                  class="h-2 w-2 rounded-full bg-gray-900"
                ></span>
              </span>
            </label>
          </div>

          <button
            type="button"
            class="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand text-sm font-bold text-white transition hover:bg-brand-dark disabled:opacity-70"
            :disabled="submitting"
            @click="submit"
          >
            <svg
              v-if="submitting"
              class="h-4 w-4 animate-spin"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle class="opacity-25" cx="12" cy="12" r="9" stroke="currentColor" stroke-width="3" />
              <path d="M21 12a9 9 0 00-9-9" stroke="currentColor" stroke-linecap="round" stroke-width="3" />
            </svg>
            {{ submitting ? '设置中…' : '确认提醒' }}
          </button>

          <button
            type="button"
            class="mt-3 w-full text-center text-[11px] text-gray-400 transition hover:text-gray-600"
            @click="close"
          >
            暂不提醒
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.drop-sheet-enter-active,
.drop-sheet-leave-active {
  transition: opacity 0.22s ease;
}

.drop-sheet-enter-active > div,
.drop-sheet-leave-active > div {
  transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
}

.drop-sheet-enter-from,
.drop-sheet-leave-to {
  opacity: 0;
}

.drop-sheet-enter-from > div,
.drop-sheet-leave-to > div {
  transform: translateY(24px);
}
</style>
