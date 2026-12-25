<script setup>
defineProps({
  open: { type: Boolean, default: false },
  position: { type: Number, default: 0 },
  estimatedWaitSeconds: { type: Number, default: 30 },
  canceling: { type: Boolean, default: false }
})

defineEmits(['cancel'])
</script>

<template>
  <Teleport to="body">
    <Transition name="drop-queue">
      <div v-if="open" class="fixed inset-0 z-[120] bg-[#fff7ea]" role="dialog" aria-modal="true">
        <div class="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 text-center">
          <p class="text-[10px] font-black uppercase tracking-[0.36em] text-[#E23D28]">
            DROP QUEUE
          </p>
          <h2 class="mt-3 text-3xl font-black tracking-tight text-gray-900">
            正在为你排队
          </h2>
          <p class="mt-2 text-sm text-gray-500">前面还有</p>

          <p class="drop-number mt-2 text-[6rem] font-black leading-none text-[#E23D28] md:text-[7.5rem]">
            {{ Math.max(0, position) }}
          </p>
          <p class="text-sm font-semibold text-gray-700">
            人 · 预计 {{ estimatedWaitSeconds }} 秒
          </p>

          <div class="mt-8 h-1.5 w-64 overflow-hidden rounded-full bg-gray-200">
            <div class="h-full w-1/2 animate-pulse rounded-full bg-[#E23D28]"></div>
          </div>

          <p class="mt-6 max-w-xs text-xs leading-6 text-gray-500">
            请不要关闭页面，轮到你会自动进入。排队结果会在当前页面更新。
          </p>

          <button
            type="button"
            class="mt-8 text-xs font-semibold text-gray-500 underline underline-offset-4 transition hover:text-gray-900 disabled:opacity-50"
            :disabled="canceling"
            @click="$emit('cancel')"
          >
            {{ canceling ? '正在退出…' : '放弃排队' }}
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.drop-queue-enter-active,
.drop-queue-leave-active {
  transition: opacity 0.2s ease;
}

.drop-queue-enter-from,
.drop-queue-leave-to {
  opacity: 0;
}
</style>
