<script setup>
defineProps({
  variant: { type: String, default: 'full' }
})

const departmentLinks = [
  { label: '时尚穿搭', to: '/products?category=fashion' },
  { label: '生鲜果蔬', to: '/products' },
  { label: '图书文创', to: '/products?category=education' },
  { label: '冷冻速食', to: '/products' },
  { label: '数码配件', to: '/products?category=gadgets' },
  { label: '精选酒饮', to: '/products' },
  { label: '出行装备', to: '/products?category=fashion' },
  { label: '办公用品', to: '/products' },
  { label: '潮流球鞋', to: '/products?category=sneakers' },
  { label: '美妆个护', to: '/products?category=beauty' },
  { label: '家具家居', to: '/products?category=furniture' },
  { label: '运动户外', to: '/products?category=fitness' }
]

const aboutLinks = [
  '关于 Shopcart',
  '招贤纳士',
  '企业新闻与动态',
  '媒体报道中心',
  '全国门店查询',
  '品牌入驻合作'
]

const serviceLinks = [
  '电子购物礼品卡',
  'Shopcart 客户端 APP',
  '极速配送与收费说明',
  '就近门店自提',
  '大客户企业采购'
]

const helpLinks = ['常见问题', '退换货政策', '物流追踪', '联系在线客服', '意见与建议']
</script>

<template>
  <footer
    v-if="variant === 'full'"
    class="border-t border-gray-200 bg-white pb-8 pt-16 text-gray-600"
  >
    <div class="mx-auto max-w-[1360px] px-4 md:px-10">
      <div class="grid grid-cols-1 gap-10 border-b border-gray-100 pb-12 md:grid-cols-2 lg:grid-cols-12">
        <div class="space-y-4 lg:col-span-4">
          <RouterLink to="/" class="flex items-center gap-2">
            <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand">
              <svg class="h-5 w-5 stroke-current" fill="none" viewBox="0 0 24 24">
                <path
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                />
              </svg>
            </div>
            <span class="text-2xl font-black tracking-tight text-brand">Shopcart</span>
          </RouterLink>

          <p class="max-w-sm text-xs leading-relaxed text-gray-500">
            提供高品质全品类一站式购物体验，甄选全球好物，完善贴心的履约物流服务，让每一次消费都成为享受。
          </p>

          <div class="pt-3">
            <h5 class="mb-3 text-xs font-bold uppercase tracking-wider text-gray-900">支持的支付方式</h5>
            <div class="flex flex-wrap gap-2">
              <span
                v-for="method in ['微信支付', '支付宝', '银联支付', 'Visa', 'Mastercard', 'Apple Pay']"
                :key="method"
                class="rounded-lg border border-gray-200 bg-gray-50/50 px-2.5 py-1.5 text-xs font-medium text-gray-700"
              >
                {{ method }}
              </span>
            </div>
          </div>
        </div>

        <div class="lg:col-span-3">
          <h4 class="mb-4 text-sm font-bold text-gray-900">全部商品分类</h4>
          <ul class="grid grid-cols-2 gap-y-2.5 text-xs text-gray-500">
            <li v-for="link in departmentLinks" :key="link.label">
              <RouterLink :to="link.to" class="transition-colors hover:text-brand">
                {{ link.label }}
              </RouterLink>
            </li>
          </ul>
        </div>

        <div class="lg:col-span-2">
          <h4 class="mb-4 text-sm font-bold text-gray-900">关于我们</h4>
          <ul class="space-y-2.5 text-xs text-gray-500">
            <li v-for="label in aboutLinks" :key="label">
              <a href="#" class="transition-colors hover:text-brand" @click.prevent>{{ label }}</a>
            </li>
          </ul>
        </div>

        <div class="lg:col-span-2">
          <h4 class="mb-4 text-sm font-bold text-gray-900">特色服务</h4>
          <ul class="space-y-2.5 text-xs text-gray-500">
            <li v-for="label in serviceLinks" :key="label">
              <a href="#" class="transition-colors hover:text-brand" @click.prevent>{{ label }}</a>
            </li>
          </ul>
        </div>

        <div class="lg:col-span-1">
          <h4 class="mb-4 text-sm font-bold text-gray-900">帮助支持</h4>
          <ul class="space-y-2.5 text-xs text-gray-500">
            <li v-for="label in helpLinks" :key="label">
              <a href="#" class="transition-colors hover:text-brand" @click.prevent>{{ label }}</a>
            </li>
          </ul>
        </div>
      </div>

      <div class="flex flex-col items-center justify-between gap-4 pt-8 text-xs text-gray-500 md:flex-row">
        <div class="flex items-center gap-6">
          <a href="#" class="flex items-center gap-1.5 transition-colors hover:text-brand" @click.prevent>
            <span class="h-1.5 w-1.5 rounded-full bg-rose-500"></span>
            成为合作商家
          </a>
          <a href="#" class="flex items-center gap-1.5 transition-colors hover:text-brand" @click.prevent>
            <span class="h-1.5 w-1.5 rounded-full bg-pink-500"></span>
            电子礼品卡
          </a>
          <a href="#" class="flex items-center gap-1.5 transition-colors hover:text-brand" @click.prevent>
            <span class="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
            帮助中心
          </a>
        </div>

        <div class="flex items-center gap-5">
          <a href="#" class="hover:underline" @click.prevent>服务条款</a>
          <a href="#" class="hover:underline" @click.prevent>隐私保护政策</a>
          <a href="#" class="hover:underline" @click.prevent>合规资质信息公示</a>
        </div>

        <div class="text-gray-400">版权所有 © 2024 Shopcart. 保留所有权利。</div>
      </div>
    </div>
  </footer>

  <footer v-else class="mt-20 border-t border-gray-100 bg-gray-50">
    <div class="mx-auto max-w-[1360px] px-4 py-12 sm:px-6 lg:px-10">
      <div class="flex flex-col items-center justify-between gap-6 md:flex-row">
        <div class="flex items-center gap-3">
          <div class="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-white">
            <svg class="h-4 w-4 stroke-current" fill="none" viewBox="0 0 24 24">
              <path
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
              />
            </svg>
          </div>
          <span class="text-lg font-bold text-gray-900">Shopcart</span>
          <span class="border-l border-gray-200 pl-3 text-xs text-gray-400">
            © 2024 Shopcart. 保留所有权利。
          </span>
        </div>

        <div class="flex items-center gap-6 text-xs text-gray-500">
          <a href="#" class="transition hover:text-gray-900" @click.prevent>隐私政策</a>
          <a href="#" class="transition hover:text-gray-900" @click.prevent>服务条款</a>
          <a href="#" class="transition hover:text-gray-900" @click.prevent>配送说明</a>
          <a href="#" class="transition hover:text-gray-900" @click.prevent>帮助支持</a>
        </div>
      </div>
    </div>
  </footer>
</template>
