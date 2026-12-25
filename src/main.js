import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'

import 'element-plus/dist/index.css'
import '@/styles/tailwind.scss'
import '@/styles/index.scss'
import '@/styles/shop.scss'
import '@/styles/brand.scss'
import '@/styles/drop.scss'
import '@/styles/new-arrivals.scss'
import '@/styles/account.scss'
import '@/styles/trending.scss'

import App from './App.vue'
import router from './router'
import { reveal } from '@/directives/reveal'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(ElementPlus, { locale: zhCn })

app.directive('reveal', reveal)

app.mount('#app')
