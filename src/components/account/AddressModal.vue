<script setup>
import { reactive, ref } from 'vue'

const props = defineProps({
  address: { type: Object, default: null }
})

const emit = defineEmits(['save', 'close'])

const form = reactive({
  name: props.address?.name || '',
  phone: props.address?.phone || '',
  city: props.address?.city || '',
  district: props.address?.district || '',
  address: props.address?.address || '',
  zip: props.address?.zip || '',
  label: props.address?.label || '家',
  isDefault: Boolean(props.address?.isDefault)
})

const errors = reactive({
  name: '',
  phone: '',
  city: '',
  address: ''
})

const saving = ref(false)

const labels = ['家', '公司', '学校']

function validate() {
  errors.name = form.name.trim() ? '' : '请填写收货人'
  errors.phone = /^[+\d][\d\s-]{5,}$/.test(form.phone.trim()) ? '' : '请填写有效手机号'
  errors.city = form.city.trim() ? '' : '请填写所在地区'
  errors.address = form.address.trim() ? '' : '请填写详细地址'

  return !errors.name && !errors.phone && !errors.city && !errors.address
}

function submit() {
  if (!validate()) return

  saving.value = true
  window.setTimeout(() => {
    emit('save', {
      id: props.address?.id || '',
      name: form.name.trim(),
      phone: form.phone.trim(),
      city: form.city.trim(),
      district: form.district.trim(),
      address: form.address.trim(),
      zip: form.zip.trim(),
      label: form.label,
      isDefault: form.isDefault
    })
    saving.value = false
  }, 280)
}
</script>

<template>
  <Teleport to="body">
    <Transition name="account-modal" appear>
      <div
        class="fixed inset-0 z-[145] flex items-end justify-center bg-gray-950/35 p-0 backdrop-blur-sm sm:items-center sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-label="收货地址"
        @click.self="$emit('close')"
      >
        <form class="account-modal max-w-xl" @submit.prevent="submit">
          <header class="account-modal__head">
            <div>
              <p class="text-[8px] font-bold uppercase tracking-[0.28em] text-gray-400">
                Saved Address
              </p>
              <h2 class="mt-1 text-lg font-bold tracking-tight text-gray-900">
                {{ address ? '编辑收货地址' : '新增收货地址' }}
              </h2>
            </div>
            <button type="button" class="account-modal__close" aria-label="关闭" @click="$emit('close')">
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round" stroke-width="1.8" />
              </svg>
            </button>
          </header>

          <div class="account-modal__body space-y-4">
            <div class="grid gap-4 sm:grid-cols-2">
              <label class="account-field">
                <span>收货人 <b>*</b></span>
                <input v-model="form.name" type="text" placeholder="请输入姓名" autocomplete="name" />
                <em v-if="errors.name">{{ errors.name }}</em>
              </label>

              <label class="account-field">
                <span>手机号 <b>*</b></span>
                <input v-model="form.phone" type="tel" placeholder="请输入手机号" autocomplete="tel" />
                <em v-if="errors.phone">{{ errors.phone }}</em>
              </label>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <label class="account-field">
                <span>省 / 市 <b>*</b></span>
                <input v-model="form.city" type="text" placeholder="如：上海市" />
                <em v-if="errors.city">{{ errors.city }}</em>
              </label>

              <label class="account-field">
                <span>区 / 县</span>
                <input v-model="form.district" type="text" placeholder="如：徐汇区" />
              </label>
            </div>

            <label class="account-field">
              <span>详细地址 <b>*</b></span>
              <input
                v-model="form.address"
                type="text"
                placeholder="街道、门牌号、楼层 / 房间号"
                autocomplete="street-address"
              />
              <em v-if="errors.address">{{ errors.address }}</em>
            </label>

            <div class="grid gap-4 sm:grid-cols-2">
              <label class="account-field">
                <span>邮政编码</span>
                <input v-model="form.zip" type="text" inputmode="numeric" placeholder="选填" />
              </label>

              <div class="account-field">
                <span>地址标签</span>
                <div class="flex gap-2">
                  <button
                    v-for="item in labels"
                    :key="item"
                    type="button"
                    class="account-label-chip"
                    :class="{ 'is-on': form.label === item }"
                    @click="form.label = item"
                  >
                    {{ item }}
                  </button>
                </div>
              </div>
            </div>

            <label class="account-default-check">
              <input v-model="form.isDefault" type="checkbox" />
              <span>设为默认收货地址</span>
            </label>
          </div>

          <footer class="account-modal__foot">
            <button type="button" class="account-secondary-btn" @click="$emit('close')">取消</button>
            <button type="submit" class="account-primary-btn" :disabled="saving">
              {{ saving ? '保存中…' : '保存地址' }}
            </button>
          </footer>
        </form>
      </div>
    </Transition>
  </Teleport>
</template>
