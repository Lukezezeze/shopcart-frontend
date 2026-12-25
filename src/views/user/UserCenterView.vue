<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

import AddressModal from '@/components/account/AddressModal.vue'
import OrderCard from '@/components/account/OrderCard.vue'
import OrderDetailModal from '@/components/account/OrderDetailModal.vue'
import AuthField from '@/components/auth/AuthField.vue'
import ShopProductCard from '@/components/shop/ShopProductCard.vue'
import { demoAddresses, demoOrders, formatAddress, mapCheckoutOrder } from '@/data/account'
import { useUserStore } from '@/stores/user'
import { useWishlistStore } from '@/stores/wishlist'
import { getItem, setItem } from '@/utils/storage'

const ADDRESS_KEY = 'addresses'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const wishlist = useWishlistStore()

const sections = [
  {
    id: 'profile',
    label: '个人资料',
    icon: 'profile',
    title: '个人资料',
    eyebrow: 'My Profile',
    copy: '查看并管理你的账户信息。'
  },
  {
    id: 'wishlist',
    label: '收藏清单',
    icon: 'heart',
    title: '收藏清单',
    eyebrow: 'Wishlist',
    copy: '把喜欢的商品留在这里，等合适的时候再带走。'
  },
  {
    id: 'orders',
    label: '我的订单',
    icon: 'bag',
    title: '我的订单',
    eyebrow: 'My Orders',
    copy: '查看订单状态、物流与每一笔购买记录。'
  },
  {
    id: 'addresses',
    label: '收货地址',
    icon: 'pin',
    title: '收货地址',
    eyebrow: 'Saved Address',
    copy: '管理常用收货信息，结算时可以直接使用。'
  },
  {
    id: 'password',
    label: '修改密码',
    icon: 'shield',
    title: '修改密码',
    eyebrow: 'Security',
    copy: '定期更新密码，让账户保持安全。'
  }
]

const icons = {
  profile: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
  heart:
    'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z',
  bag: 'M4 7h16v13H4zM8 7V5a4 4 0 018 0v2',
  pin: 'M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z',
  shield: 'M12 3l8 4v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4zM9.5 12.2l1.7 1.7 3.4-3.6',
  logout: 'M17 16l4-4m0 0l-4-4m4 4H7m6 8H5a2 2 0 01-2-2V6a2 2 0 012-2h8'
}

const validTabs = sections.map((section) => section.id)
const resolveTab = (value) => (validTabs.includes(String(value)) ? String(value) : 'orders')
const activeTab = ref(resolveTab(route.query.tab))
const activeSection = computed(
  () => sections.find((section) => section.id === activeTab.value) || sections[2]
)

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning,'
  if (hour < 18) return 'Good afternoon,'
  return 'Good evening,'
})

const displayName = computed(() => userStore.displayName)
const initial = computed(() => (displayName.value || 'S').trim().charAt(0).toUpperCase())
const userInfo = computed(() => userStore.userInfo || {})

function selectTab(id) {
  activeTab.value = id
  selectedOrder.value = null
  addressModal.open = false
  router.replace({ query: { ...route.query, tab: id } })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

watch(
  () => route.query.tab,
  (value) => {
    const next = resolveTab(value)
    if (next !== activeTab.value) activeTab.value = next
  }
)

// ---------- 订单 ----------
const orderTab = ref('shipping')
const lastOrder = ref(null)
const selectedOrder = ref(null)

const orders = computed(() => {
  const list = [...demoOrders]
  if (lastOrder.value && !list.some((order) => order.id === lastOrder.value.id)) {
    list.unshift(lastOrder.value)
  }
  return list
})

const orderTabs = computed(() => [
  {
    id: 'shipping',
    label: '配送中',
    count: orders.value.filter((order) => order.status === 'shipping').length
  },
  {
    id: 'arrived',
    label: '已送达',
    count: orders.value.filter((order) => order.status === 'arrived').length
  },
  {
    id: 'canceled',
    label: '已取消',
    count: orders.value.filter((order) => order.status === 'canceled').length
  }
])

const filteredOrders = computed(() =>
  orders.value.filter((order) => order.status === orderTab.value)
)

const shippingCount = computed(
  () => orders.value.filter((order) => order.status === 'shipping').length
)

// ---------- 个人资料 ----------
const editingProfile = ref(false)
const profileForm = reactive({ nickname: '', phone: '' })
const profileErrors = reactive({ nickname: '', phone: '' })

function startProfileEdit() {
  profileForm.nickname = userInfo.value.nickname || displayName.value || ''
  profileForm.phone = userInfo.value.phone || ''
  profileErrors.nickname = ''
  profileErrors.phone = ''
  editingProfile.value = true
}

function cancelProfileEdit() {
  editingProfile.value = false
  profileErrors.nickname = ''
  profileErrors.phone = ''
}

function saveProfile() {
  profileErrors.nickname = profileForm.nickname.trim() ? '' : '请填写昵称'
  profileErrors.phone =
    !profileForm.phone.trim() || /^[+\d][\d\s-]{5,}$/.test(profileForm.phone.trim())
      ? ''
      : '请输入有效手机号'

  if (profileErrors.nickname || profileErrors.phone) return

  userStore.updateProfileLocal({
    nickname: profileForm.nickname.trim(),
    phone: profileForm.phone.trim()
  })
  editingProfile.value = false
  ElMessage.success('个人资料已更新')
}

// ---------- 地址 ----------
const storedAddresses = getItem(ADDRESS_KEY, null)
const addresses = ref(
  Array.isArray(storedAddresses)
    ? storedAddresses
    : demoAddresses.map((address) => ({ ...address }))
)

const addressModal = reactive({ open: false, model: null })

const sortedAddresses = computed(() =>
  [...addresses.value].sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
)

watch(
  addresses,
  (value) => {
    setItem(ADDRESS_KEY, value)
  },
  { deep: true }
)

function openNewAddress() {
  addressModal.model = null
  addressModal.open = true
}

function openEditAddress(address) {
  addressModal.model = { ...address }
  addressModal.open = true
}

function ensureDefaultAddress() {
  if (!addresses.value.length) return
  if (!addresses.value.some((address) => address.isDefault)) {
    addresses.value[0].isDefault = true
  }
}

function saveAddress(payload) {
  const next = { ...payload, id: payload.id || `addr-${Date.now().toString(36)}` }

  if (next.isDefault) {
    addresses.value.forEach((address) => {
      address.isDefault = false
    })
  }

  if (payload.id) {
    const index = addresses.value.findIndex((address) => address.id === payload.id)
    if (index >= 0) addresses.value.splice(index, 1, next)
    else addresses.value.push(next)
  } else {
    addresses.value.push(next)
  }

  ensureDefaultAddress()
  addressModal.open = false
  ElMessage.success(payload.id ? '收货地址已更新' : '收货地址已添加')
}

function setDefaultAddress(id) {
  addresses.value = addresses.value.map((address) => ({
    ...address,
    isDefault: address.id === id
  }))
  ElMessage.success('已设为默认收货地址')
}

async function removeAddress(address) {
  try {
    await ElMessageBox.confirm(
      `删除「${address.label || '收货地址'}」后不可恢复，确定继续吗？`,
      '删除地址',
      { confirmButtonText: '删除', cancelButtonText: '取消', type: 'warning' }
    )
  } catch {
    return
  }

  addresses.value = addresses.value.filter((item) => item.id !== address.id)
  ensureDefaultAddress()
  ElMessage.success('收货地址已删除')
}

// ---------- 密码 ----------
const passwordForm = reactive({ current: '', next: '', confirm: '' })
const passwordErrors = reactive({ current: '', next: '', confirm: '' })
const passwordBusy = ref(false)

function validatePassword() {
  passwordErrors.current = passwordForm.current ? '' : '请输入当前密码'
  passwordErrors.next = passwordForm.next.length >= 8 ? '' : '新密码至少需要 8 位字符'
  passwordErrors.confirm =
    passwordForm.confirm === passwordForm.next ? '' : '两次输入的新密码不一致'

  if (!passwordErrors.next && passwordForm.next === passwordForm.current) {
    passwordErrors.next = '新密码不能与当前密码相同'
  }

  return !passwordErrors.current && !passwordErrors.next && !passwordErrors.confirm
}

function submitPassword() {
  if (!validatePassword()) return

  passwordBusy.value = true
  window.setTimeout(() => {
    passwordBusy.value = false
    passwordForm.current = ''
    passwordForm.next = ''
    passwordForm.confirm = ''
    ElMessage.success('密码已更新（演示环境仅做前端校验）')
  }, 520)
}

// ---------- 收藏 ----------
async function clearWishlist() {
  try {
    await ElMessageBox.confirm('清空后需要重新收藏商品，确定继续吗？', '清空收藏', {
      confirmButtonText: '清空',
      cancelButtonText: '取消',
      type: 'warning'
    })
  } catch {
    return
  }

  wishlist.clear()
  ElMessage.success('收藏清单已清空')
}

// ---------- 退出 ----------
async function handleLogout() {
  try {
    await ElMessageBox.confirm('退出后需要重新登录才能查看订单与收藏，确定退出吗？', '退出登录', {
      confirmButtonText: '退出登录',
      cancelButtonText: '取消',
      type: 'warning'
    })
  } catch {
    return
  }

  userStore.logout()
  ElMessage.success('已退出登录')
  router.push({ name: 'home' })
}

// ---------- 弹层与滚动锁 ----------
watch([selectedOrder, () => addressModal.open], ([order, addressOpen]) => {
  document.body.style.overflow = order || addressOpen ? 'hidden' : ''
})

function onKeydown(event) {
  if (event.key !== 'Escape') return
  selectedOrder.value = null
  addressModal.open = false
}

onMounted(() => {
  try {
    const raw = sessionStorage.getItem('mall_last_order')
    if (raw) lastOrder.value = mapCheckoutOrder(JSON.parse(raw))
  } catch {
    lastOrder.value = null
  }

  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})
</script>

<template>
  <div class="account-page">
    <div class="mx-auto w-full max-w-[1360px] px-4 py-6 md:px-8 md:py-9">
      <div class="account-shell">
        <!-- 侧边栏 -->
        <aside class="account-sidebar">
          <div class="account-user">
            <div class="account-avatar">{{ initial }}</div>
            <div class="min-w-0">
              <p class="account-greeting">{{ greeting }}</p>
              <p class="account-name">{{ displayName }}</p>
            </div>
          </div>

          <nav class="account-nav" aria-label="个人中心导航">
            <button
              v-for="section in sections"
              :key="section.id"
              type="button"
              class="account-nav__item"
              :class="{ 'is-active': activeTab === section.id }"
              :aria-current="activeTab === section.id ? 'page' : undefined"
              @click="selectTab(section.id)"
            >
              <span class="account-nav__icon">
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    :d="icons[section.icon]"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="1.7"
                  />
                </svg>
              </span>
              <span class="account-nav__label">{{ section.label }}</span>
            </button>
          </nav>

          <div class="account-sidebar__foot">
            <button type="button" class="account-logout" @click="handleLogout">
              <span class="account-nav__icon">
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    :d="icons.logout"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="1.7"
                  />
                </svg>
              </span>
              退出登录
            </button>
          </div>
        </aside>

        <!-- 主内容 -->
        <main class="account-main">
          <header class="account-head">
            <div>
              <p class="account-eyebrow">{{ activeSection.eyebrow }}</p>
              <h1 class="account-title">{{ activeSection.title }}</h1>
              <p class="account-subtitle">{{ activeSection.copy }}</p>
            </div>

            <RouterLink v-if="activeTab === 'wishlist'" to="/products" class="account-link">
              去逛逛
              <span>→</span>
            </RouterLink>
            <button
              v-else-if="activeTab === 'orders'"
              type="button"
              class="account-link"
              @click="selectTab('addresses')"
            >
              管理收货地址
              <span>→</span>
            </button>
          </header>

          <!-- 订单 -->
          <section v-if="activeTab === 'orders'" class="account-panel" aria-label="我的订单">
            <div class="account-tabs" role="tablist">
              <button
                v-for="tab in orderTabs"
                :key="tab.id"
                type="button"
                role="tab"
                class="account-tab"
                :class="{ 'is-active': orderTab === tab.id }"
                :aria-selected="orderTab === tab.id"
                @click="orderTab = tab.id"
              >
                {{ tab.label }}
                <span class="account-tab__count">{{ tab.count }}</span>
              </button>
            </div>

            <div v-if="filteredOrders.length" class="mt-5 space-y-4">
              <OrderCard
                v-for="order in filteredOrders"
                :key="order.id"
                :order="order"
                @view="selectedOrder = $event"
              />
            </div>

            <div v-else class="account-empty">
              <span class="account-empty__icon">
                <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    d="M4 7h16v13H4zM8 7V5a4 4 0 018 0v2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="1.6"
                  />
                </svg>
              </span>
              <h2>这里还没有订单</h2>
              <p>
                {{
                  orderTab === 'shipping'
                    ? '下单后，物流进度会出现在这里。'
                    : '暂时没有这个状态的订单，去挑一件新的吧。'
                }}
              </p>
              <RouterLink to="/products" class="account-primary-btn">去逛逛</RouterLink>
            </div>
          </section>

          <!-- 个人资料 -->
          <section v-else-if="activeTab === 'profile'" class="account-panel" aria-label="个人资料">
            <div class="account-profile-hero">
              <div class="account-avatar account-avatar--lg">{{ initial }}</div>
              <div class="min-w-0 flex-1">
                <h2 class="truncate text-xl font-bold tracking-tight text-gray-900">
                  {{ displayName }}
                </h2>
                <p class="mt-1 truncate text-xs text-gray-400">
                  {{ userInfo.email || '未绑定邮箱' }}
                </p>
              </div>
              <button
                type="button"
                class="account-outline-btn"
                @click="editingProfile ? cancelProfileEdit() : startProfileEdit()"
              >
                {{ editingProfile ? '取消' : '编辑资料' }}
              </button>
            </div>

            <form
              v-if="editingProfile"
              class="account-form-card mt-5"
              @submit.prevent="saveProfile"
            >
              <div class="grid gap-4 sm:grid-cols-2">
                <AuthField
                  id="profile-nickname"
                  v-model="profileForm.nickname"
                  label="昵称"
                  placeholder="怎么称呼你"
                  :error="profileErrors.nickname"
                />
                <AuthField
                  id="profile-phone"
                  v-model="profileForm.phone"
                  label="手机号"
                  placeholder="用于接收订单通知"
                  :error="profileErrors.phone"
                />
              </div>
              <div class="mt-5 flex items-center justify-end gap-3">
                <button type="button" class="account-secondary-btn" @click="cancelProfileEdit">
                  取消
                </button>
                <button type="submit" class="account-primary-btn">保存修改</button>
              </div>
            </form>

            <div v-else class="account-info-grid">
              <div class="account-info-card">
                <p>昵称</p>
                <strong>{{ userInfo.nickname || displayName }}</strong>
              </div>
              <div class="account-info-card">
                <p>邮箱</p>
                <strong class="break-all">{{ userInfo.email || '未绑定' }}</strong>
              </div>
              <div class="account-info-card">
                <p>手机号</p>
                <strong>{{ userInfo.phone || '未绑定' }}</strong>
              </div>
              <div class="account-info-card">
                <p>账户编号</p>
                <strong class="font-mono text-sm">{{ userInfo.id || '—' }}</strong>
              </div>
            </div>

            <div class="account-note mt-5">
              <p class="account-note__title">关于你的资料</p>
              <p>
                个人资料只用于订单通知和配送。演示环境中的修改会保存在当前浏览器，接入后端后会同步到账户服务。
              </p>
            </div>

            <div class="account-info-grid account-info-grid--three mt-5">
              <div class="account-info-card">
                <p>配送中订单</p>
                <strong>{{ shippingCount }} 笔</strong>
              </div>
              <div class="account-info-card">
                <p>收藏清单</p>
                <strong>{{ wishlist.count }} 件</strong>
              </div>
              <div class="account-info-card">
                <p>收货地址</p>
                <strong>{{ addresses.length }} 个</strong>
              </div>
            </div>
          </section>

          <!-- 收藏 -->
          <section v-else-if="activeTab === 'wishlist'" class="account-panel" aria-label="收藏清单">
            <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p class="text-xs text-gray-500">
                共 <span class="font-bold text-gray-900">{{ wishlist.count }}</span> 件收藏
              </p>
              <button
                v-if="wishlist.count"
                type="button"
                class="account-text-btn"
                @click="clearWishlist"
              >
                清空收藏
              </button>
            </div>

            <div v-if="wishlist.count" class="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              <ShopProductCard
                v-for="product in wishlist.items"
                :key="product.id"
                :product="product"
                aspect="4/3"
              />
            </div>

            <div v-else class="account-empty">
              <span class="account-empty__icon">
                <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="1.6"
                  />
                </svg>
              </span>
              <h2>收藏清单还是空的</h2>
              <p>在商品卡片上点一下心形，喜欢的商品就会出现在这里。</p>
              <RouterLink to="/products" class="account-primary-btn">去逛逛</RouterLink>
            </div>
          </section>

          <!-- 地址 -->
          <section
            v-else-if="activeTab === 'addresses'"
            class="account-panel"
            aria-label="收货地址"
          >
            <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p class="text-xs text-gray-500">
                已保存 <span class="font-bold text-gray-900">{{ addresses.length }}</span> 个地址
              </p>
              <button
                type="button"
                class="account-primary-btn account-primary-btn--sm"
                @click="openNewAddress"
              >
                + 新增地址
              </button>
            </div>

            <div v-if="sortedAddresses.length" class="grid gap-4 md:grid-cols-2">
              <article
                v-for="address in sortedAddresses"
                :key="address.id"
                class="account-address"
                :class="{ 'is-default': address.isDefault }"
              >
                <div class="flex items-start justify-between gap-3">
                  <div class="flex items-center gap-2">
                    <span class="account-address__label">{{ address.label || '地址' }}</span>
                    <span v-if="address.isDefault" class="account-address__default">默认</span>
                  </div>
                  <span class="font-mono text-[10px] text-gray-300">{{ address.zip }}</span>
                </div>

                <p class="mt-4 text-sm font-bold text-gray-900">{{ address.name }}</p>
                <p class="mt-1 text-xs text-gray-500">{{ address.phone }}</p>
                <p class="mt-3 text-xs leading-6 text-gray-600">
                  {{ formatAddress(address) }}
                </p>

                <div class="mt-4 flex flex-wrap items-center gap-3 border-t border-gray-100 pt-3">
                  <button
                    v-if="!address.isDefault"
                    type="button"
                    class="account-text-btn"
                    @click="setDefaultAddress(address.id)"
                  >
                    设为默认
                  </button>
                  <button type="button" class="account-text-btn" @click="openEditAddress(address)">
                    编辑
                  </button>
                  <button
                    type="button"
                    class="account-text-btn account-text-btn--danger"
                    @click="removeAddress(address)"
                  >
                    删除
                  </button>
                </div>
              </article>
            </div>

            <div v-else class="account-empty">
              <span class="account-empty__icon">
                <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="1.6"
                  />
                </svg>
              </span>
              <h2>还没有收货地址</h2>
              <p>添加一个常用地址，结算时就不用重复填写。</p>
              <button type="button" class="account-primary-btn" @click="openNewAddress">
                新增地址
              </button>
            </div>
          </section>

          <!-- 密码 -->
          <section v-else-if="activeTab === 'password'" class="account-panel" aria-label="修改密码">
            <div class="account-form-card max-w-xl">
              <p class="text-xs leading-6 text-gray-500">
                建议使用 8 位以上、包含字母与数字的密码，并避免与其他网站重复。
              </p>

              <form class="mt-5 space-y-4" @submit.prevent="submitPassword">
                <AuthField
                  id="password-current"
                  v-model="passwordForm.current"
                  type="password"
                  label="当前密码"
                  placeholder="输入当前密码"
                  autocomplete="current-password"
                  :error="passwordErrors.current"
                  required
                />
                <AuthField
                  id="password-next"
                  v-model="passwordForm.next"
                  type="password"
                  label="新密码"
                  placeholder="至少 8 位字符"
                  autocomplete="new-password"
                  :error="passwordErrors.next"
                  required
                />
                <AuthField
                  id="password-confirm"
                  v-model="passwordForm.confirm"
                  type="password"
                  label="确认新密码"
                  placeholder="再次输入新密码"
                  autocomplete="new-password"
                  :error="passwordErrors.confirm"
                  required
                />

                <button type="submit" class="account-primary-btn" :disabled="passwordBusy">
                  {{ passwordBusy ? '更新中…' : '更新密码' }}
                </button>
              </form>

              <p class="mt-5 border-t border-gray-100 pt-4 text-[10px] leading-5 text-gray-400">
                演示环境仅做前端校验，不会修改本地演示账号的真实密码。接入后端后在这里调用修改密码接口。
              </p>
            </div>
          </section>
        </main>
      </div>
    </div>

    <OrderDetailModal v-if="selectedOrder" :order="selectedOrder" @close="selectedOrder = null" />

    <AddressModal
      v-if="addressModal.open"
      :address="addressModal.model"
      @close="addressModal.open = false"
      @save="saveAddress"
    />
  </div>
</template>
