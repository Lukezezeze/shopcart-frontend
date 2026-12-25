<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  modelValue: { type: String, default: '' },
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
  autocomplete: { type: String, default: 'off' },
  error: { type: String, default: '' },
  required: { type: Boolean, default: false },
  maxlength: { type: [String, Number], default: undefined }
})

const emit = defineEmits(['update:modelValue', 'input', 'blur'])

const inputRef = ref(null)
const revealed = ref(false)

const inputType = computed(() =>
  props.type === 'password' && revealed.value ? 'text' : props.type
)
const describedBy = computed(() => (props.error ? `${props.id}-error` : undefined))

function focus() {
  inputRef.value?.focus()
}

function handleInput(event) {
  emit('update:modelValue', event.target.value)
  emit('input', event)
}

defineExpose({ focus })
</script>

<template>
  <div>
    <div class="mb-2 flex items-baseline justify-between gap-3">
      <label :for="id" class="text-sm font-semibold text-gray-800">
        {{ label }}
        <span v-if="required" class="font-normal text-red-500">*</span>
      </label>
      <slot name="label-extra"></slot>
    </div>

    <div class="relative">
      <span
        v-if="$slots.icon"
        class="pointer-events-none absolute left-3.5 top-1/2 flex -translate-y-1/2 items-center text-gray-400"
      >
        <slot name="icon"></slot>
      </span>

      <input
        :id="id"
        ref="inputRef"
        :value="modelValue"
        :type="inputType"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
        :maxlength="maxlength"
        :aria-invalid="Boolean(error)"
        :aria-describedby="describedBy"
        class="w-full rounded-xl border bg-white py-3.5 text-sm text-gray-900 shadow-sm outline-none transition-all placeholder:text-gray-400"
        :class="[
          $slots.icon ? 'pl-11' : 'pl-4',
          type === 'password' ? 'pr-12' : 'pr-4',
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
            : 'border-gray-300 hover:border-gray-400 focus:border-brand focus:ring-2 focus:ring-brand/20'
        ]"
        @input="handleInput"
        @blur="emit('blur', $event)"
      />

      <button
        v-if="type === 'password'"
        type="button"
        class="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        :aria-label="revealed ? '隐藏密码' : '显示密码'"
        :aria-pressed="revealed"
        @click="revealed = !revealed"
      >
        <svg
          v-if="revealed"
          class="h-[18px] w-[18px]"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m2.62-2.62A9.958 9.958 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21M3 3l18 18"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.8"
          />
        </svg>
        <svg
          v-else
          class="h-[18px] w-[18px]"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.8"
          />
          <path
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.8"
          />
        </svg>
      </button>
    </div>

    <p
      v-if="error"
      :id="`${id}-error`"
      class="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-red-500"
    >
      <svg
        class="mt-0.5 h-3.5 w-3.5 flex-none"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
        />
      </svg>
      <span>{{ error }}</span>
    </p>
  </div>
</template>
