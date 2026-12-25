import { createRouter, createWebHistory } from 'vue-router'

import DefaultLayout from '@/layouts/DefaultLayout.vue'
import { getToken } from '@/utils/storage'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/home/HomeView.vue'),
    meta: { title: '首页' }
  },
  {
    path: '/products',
    name: 'product-list',
    component: () => import('@/views/product/ProductListView.vue'),
    meta: { title: '全部商品' }
  },
  {
    path: '/new-arrivals',
    name: 'new-arrivals',
    component: () => import('@/views/new/NewArrivalsView.vue'),
    meta: { title: '新品上市' }
  },
  {
    path: '/trending',
    name: 'trending',
    component: () => import('@/views/trending/TrendingView.vue'),
    meta: { title: '热销榜单' }
  },
  {
    path: '/brands',
    redirect: '/brands/staples'
  },
  {
    path: '/brands/:slug',
    name: 'brand-detail',
    component: () => import('@/views/brand/BrandView.vue'),
    meta: { title: '品牌馆' }
  },
  {
    path: '/drops',
    name: 'drop-list',
    component: () => import('@/views/drop/DropListView.vue'),
    meta: { title: '限时掉落' }
  },
  {
    path: '/drops/:slug',
    name: 'drop-detail',
    component: () => import('@/views/drop/DropView.vue'),
    meta: { title: '限时掉落' }
  },
  {
    path: '/drops/:slug/win',
    name: 'drop-win',
    component: () => import('@/views/drop/DropWinView.vue'),
    meta: { title: '中签记录' }
  },
  {
    path: '/products/:id',
    name: 'product-detail',
    component: () => import('@/views/product/ProductDetailView.vue'),
    meta: { title: '商品详情' }
  },
  {
    path: '/cart',
    name: 'cart',
    component: () => import('@/views/cart/CartView.vue'),
    meta: { title: '购物车' }
  },
  {
    path: '/user',
    component: DefaultLayout,
    children: [
      {
        path: '',
        name: 'user-center',
        component: () => import('@/views/user/UserCenterView.vue'),
        meta: { title: '个人中心', requiresAuth: true }
      }
    ]
  },
  {
    path: '/checkout',
    name: 'checkout',
    component: () => import('@/views/checkout/CheckoutView.vue'),
    meta: { title: '结算' }
  },
  {
    path: '/order-confirmation',
    name: 'order-confirmation',
    component: () => import('@/views/checkout/OrderConfirmationView.vue'),
    meta: { title: '订单确认' }
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/user/LoginView.vue'),
    meta: { title: '登录 / 注册' }
  },
  {
    path: '/register',
    redirect: { name: 'login', query: { mode: 'register' } }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: '页面不存在' }
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition

    if (to.hash) {
      // 等目标页面渲染后再滚动，并给吸顶导航留出偏移
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({ el: to.hash, top: 56, behavior: 'smooth' })
        }, 260)
      })
    }

    return { top: 0 }
  }
})

// 登录守卫：需要登录的页面统一跳转到登录页，并记录来源地址
router.beforeEach((to) => {
  if (to.meta.requiresAuth && !getToken()) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.name === 'login' && getToken()) {
    return { name: 'home' }
  }

  return true
})

router.afterEach((to) => {
  const appTitle = import.meta.env.VITE_APP_TITLE || 'Shopcart'
  document.title = to.meta.title ? `${to.meta.title} - ${appTitle}` : appTitle
})

export default router
