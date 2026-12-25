# Shopcart 电商前端（Vue 3 + Vite）

基于 Shopcart 原型实现的电商前端：**首页、登录/注册、分类商品页、商品详情页、结算页**，并已完成搜索、分类筛选、颜色切换、加入购物车、下单确认等前端交互。后续接入后端即可替换 mock 数据。

## 页面一览

| 页面       | 路由                                        | 说明                                                                 |
| ---------- | ------------------------------------------- | -------------------------------------------------------------------- |
| 首页       | `/`                                         | Hero 轮播、热门分类精选、今日特惠、合作品牌、立省专区、每周爆款推荐 |
| 分类商品页 | `/products`、`/products?category=furniture` | 导航栏、活动轮播横幅、价格/评分筛选、排序、搜索、商品网格、分页     |
| 商品详情页 | `/products/:id`                             | 商品图库、颜色/数量、立即购买/加入购物车、规格参数、相似商品         |
| 新品上市   | `/new-arrivals`                             | 满屏 `NEW ARRIVALS` 刊头 + 3D 图片甬道，下拉收起后折页展开新品      |
| 限时抢     | `/drops`、`/drops/:slug`                    | 场次日历、无限拖拽轮播、圆形状态贴纸、倒计时/库存、直接抢购          |
| 中签记录   | `/drops/:slug/win`                          | 白底流动大字背景、商品/订单号/中签时间/支付倒计时、中签凭证          |
| 结算页     | `/checkout`                                 | 商品确认、配送信息、优惠码、支付方式、订单金额、提交订单             |
| 订单确认   | `/order-confirmation`                       | 订单快照页（成功弹窗后可查看，也可直接访问）                          |
| 登录/注册  | `/login`、`/register`                       | 登录/注册双模式、密码校验、找回密码、第三方登录占位、登录守卫回跳    |
| 购物车     | `/cart`                                     | 两栏卡片布局、数量/删除/清空、优惠码、订单摘要、支付方式、去结算     |
| 个人中心   | `/user`                                     | 账户 Dashboard：订单 tabs/详情、收藏、地址、资料、密码、退出           |
| 404        | 任意不存在路径                              | 页面不存在提示                                                       |

首页「热门分类精选」卡片点击后会跳转到 `/products?category=<slug>`，分类页自动选中对应类目并过滤商品；商品卡片点击主图或名称进入详情页。

## 技术栈

- **Vue 3**：Composition API + `<script setup>`
- **Vite**：开发服务器与生产构建
- **Vue Router**：History 模式、路由懒加载、登录守卫
- **Pinia**：用户登录态、购物车（localStorage 持久化）
- **Axios**：统一请求实例、Token 注入、错误处理
- **Tailwind CSS 3**：Shopcart 新页面样式，主题配置在 `tailwind.config.js`
- **Element Plus**：个人中心、消息提示等
- **Sass**：全局变量与增强样式
- **ESLint + Prettier**：代码检查与格式化

## 快速开始

要求 Node.js >= 20.19。

```bash
cd shopcart-frontend
npm install
npm run dev
```

启动后访问 <http://localhost:5173>。

## 常用命令

| 命令               | 说明                              |
| ------------------ | --------------------------------- |
| `npm run dev`      | 启动开发服务器（支持局域网访问）  |
| `npm run build`    | 构建生产包到 `dist/`              |
| `npm run preview`  | 本地预览生产构建结果              |
| `npm run lint`     | ESLint 检查                       |
| `npm run lint:fix` | ESLint 自动修复                   |
| `npm run format`   | Prettier 格式化 `src/`            |

## 目录结构

```text
shopcart-frontend/
├─ public/
│  └─ images/                 # 原型商品图（已下载到本地，不依赖外链）
├─ src/
│  ├─ api/
│  │  ├─ request.js           # Axios 实例、拦截器、统一错误提示
│  │  └─ modules/             # user / product / cart / order 接口示例
│  ├─ components/
│  │  ├─ account/
│  │  │  ├─ OrderCard.vue       # 订单卡片
│  │  │  ├─ OrderDetailModal.vue # 订单详情与物流时间线
│  │  │  └─ AddressModal.vue    # 新增 / 编辑地址
│  │  ├─ auth/
│  │  │  └─ AuthField.vue      # 登录/注册输入框（错误态、密码可见切换）
│  │  ├─ new/
│  │  │  ├─ NewArrivalsHero.vue # 满屏刊头：标题、页脚、收起进度
│  │  │  └─ NewArrivalRow.vue   # 新品单行：左图右信息、折页与刻度
│  │  ├─ ui/
│  │  │  └─ ImageStreamHero.vue # 3D 图片甬道（React 组件的 Vue 移植）
│  │  ├─ shop/
│  │  │  ├─ ShopHeader.vue    # 商城顶部导航 + 搜索 + 购物车徽标
│  │  │  ├─ ShopFooter.vue    # 完整 / 紧凑两种页脚
│  │  │  └─ ShopProductCard.vue
│  │  └─ PagePlaceholder.vue
│  ├─ composables/
│  │  ├─ useNewArrivalDeck.js  # 新品折页的滚动进度、褪色、跳转
│  │  └─ useHeroFold.js        # 首屏收起进度 → --new-fold
│  ├─ data/
│  │  ├─ shop.js              # 分类、商品、品牌、优惠等 mock 数据
│  │  ├─ newArrivals.js       # 新品上市编辑数据
│  │  └─ account.js           # 个人中心订单 / 地址 / 状态数据
│  ├─ mocks/
│  │  └─ auth.js              # 本地演示账号（仅 VITE_USE_MOCK_AUTH=true 时启用）
│  ├─ layouts/
│  │  └─ DefaultLayout.vue    # 购物车 / 个人中心布局
│  ├─ router/
│  │  └─ index.js
│  ├─ stores/
│  │  ├─ user.js
│  │  ├─ wishlist.js          # 收藏状态（商品卡片与个人中心共用）
│  │  └─ cart.js
│  ├─ styles/
│  │  ├─ tailwind.scss        # Tailwind 入口
│  │  ├─ shop.scss            # Shopcart 自定义交互样式
│  │  ├─ new-arrivals.scss    # 新品上市：满屏刊头、甬道收起、折页视觉
│  │  ├─ account.scss         # 个人中心 Dashboard 与订单卡
│  │  ├─ variables.scss       # 品牌色 / Element Plus 主题
│  │  ├─ reset.scss
│  │  └─ index.scss
│  ├─ utils/
│  │  ├─ coupon.js            # 优惠码（购物车 / 结算共用）
│  │  ├─ format.js
│  │  └─ storage.js
│  ├─ views/
│  │  ├─ home/HomeView.vue
│  │  ├─ new/NewArrivalsView.vue         # 新品上市：首屏 + 折页 + 尾页
│  │  ├─ drop/DropListView.vue
│  │  ├─ drop/DropView.vue               # 场次详情、抢购
│  │  ├─ drop/DropWinView.vue            # 中签记录（白底 + 流动大字）
│  │  ├─ product/ProductListView.vue
│  │  ├─ product/ProductDetailView.vue   # 图库、颜色、规格、相似商品
│  │  ├─ checkout/CheckoutView.vue       # 结算表单、优惠码、支付
│  │  ├─ checkout/OrderConfirmationView.vue
│  │  ├─ user/LoginView.vue
│  │  ├─ user/UserCenterView.vue         # 个人中心：订单/收藏/地址/资料/密码
│  │  ├─ cart/CartView.vue
│  │  └─ NotFoundView.vue
│  ├─ App.vue
│  └─ main.js
├─ tailwind.config.js
├─ postcss.config.js
├─ vite.config.js
├─ .env.development
├─ .env.production
└─ package.json
```

## 已实现的交互

- 首页 Hero 三屏轮播（箭头 + 圆点切换）
- 分类页顶部活动轮播横幅：3 张幻灯片、自动播放、悬停暂停、按钮/圆点/箭头切换，CTA 直达对应类目
- 点击顶部搜索框展开「热门类目」浮层：类目图片 + 商品数量，点击直达分类页，点击外部或 Esc 关闭
- 「今日特惠 / 每周爆款」横向商品列表：桌面端 3 列大卡片、移动端 2 列，底部带可拖拽进度条，支持箭头翻页
- 热门分类卡片 → 分类商品页自动过滤
- 商品卡片主图/名称 → 进入 `/products/:id` 商品详情
- 详情页商品图库（缩略图）、颜色切换、数量步进、立即购买 / 加入购物车
- 详情页规格参数（基本信息 / 商品详情）与 4 列相似商品推荐
- 立即购买 → `/checkout`；购物车「去结算」→ `/checkout`
- 结算页配送信息校验、保存信息、优惠码（`SHOPCART10` / `SAVE20`）、支付方式切换、订单金额计算
- 提交订单 → 订单提交成功弹窗（交易号 + 继续购物），订单快照保存在 `sessionStorage`
- 继续购物后清空购物车并返回商品列表；`/order-confirmation` 保留为订单快照页
- 顶部搜索框按商品名称/描述搜索
- 商品页价格区间、评分筛选、排序（分类胶囊暂时移除，类目过滤仍可通过首页分类卡片或 URL 参数生效）
- 购物车两栏布局：商品数量步进、删除、清空、优惠码、订单摘要、支付方式、去结算
- 优惠码在购物车与结算页共用（localStorage），应用到结算金额
- 加入购物车（Pinia + localStorage），顶部购物车徽标同步
- 商品收藏心形切换（Pinia + localStorage，与个人中心收藏清单同步）
- 限时抢 `/drops`：白底极简布局，顶部红色跑马灯与状态筛选已移除，标题居中；无限拖拽轮播中间放大、两侧缩小，松手吸附到最近场次；圆形状态贴纸 + 图片下方信息，支持箭头、圆点与键盘方向键
- 抢购成功 → 中签记录页 `/drops/:slug/win`：白底 + 背后流动大字，记录商品、订单号、中签时间、支付截止与 15 分钟倒计时；场次页保留「查看中签记录」入口
- 新品上市 `/new-arrivals`：满屏 `NEW ARRIVALS` 刊头 + 3D 图片甬道；向下滚动时甬道向轴线收缩、刊头淡出，折页式 sticky 叠层随即盖上来，下一件新品滑上来盖住上一件；含发售时间/倒计时、价格、规格、颜色切换与提醒
- 个人中心 `/user`：订单 Dashboard（配送中/已送达/已取消 tabs、物流详情弹层）、收藏清单、收货地址增删改与默认地址、资料编辑、修改密码、退出登录

> 限时抢与中签记录的页面结构、状态机、字段与接口约定见 [`docs/drop-page.md`](docs/drop-page.md)。
>
> 新品上市的首屏甬道、折页滚动、字段与响应式说明见 [`docs/new-arrivals.md`](docs/new-arrivals.md)。
>
> 图片甬道组件的 props / CSS 变量与 React 原版对照见 [`docs/image-stream-hero.md`](docs/image-stream-hero.md)。
>
> 个人中心的订单、地址、收藏与响应式说明见 [`docs/user-center.md`](docs/user-center.md)。
- 登录/注册页：登录与注册标签切换（URL `?mode=register` 同步）、邮箱/手机号与密码校验、密码可见切换、密码强度提示、记住账号、协议勾选、找回密码邮件流程、登录成功回跳原地址
- 演示模式下内置体验账号 `demo@shopcart.com / shop1234`，支持一键填入；注册账号保存在浏览器 localStorage
- 桌面与 390px 移动端适配，实测无横向溢出

> 登录 / 注册页的桌面端与移动端预览截图见 `docs/preview-auth/`。

> 详情页 AirPods Max 主图取自参考原型截图并处理为透明背景；颜色切换目前用 CSS `filter` 模拟。接入后端后可直接替换为真实的多图/颜色图。
>
> 「In Stock Only」目前为演示筛选，mock 商品均有货；后端接入后可返回真实库存字段。

## 数据与后端接入

### 1. 当前 mock 数据

商品、分类、品牌、优惠信息都在 `src/data/shop.js`：

```js
{
  id: 'airpods-max',
  name: 'AirPods Max',
  price: 559,
  description: '高保真沉浸式音质，主动降噪与空间音频',
  image: '/images/airpods-max.jpg',
  rating: 4.5,
  reviews: 121,
  categories: ['gadgets', 'fitness']
}
```

分类 slug：`gadgets`、`fashion`、`toys`、`education`、`beauty`、`fitness`、`furniture`、`sneakers`。

### 2. 接口地址与代理

开发环境前端请求 `/api/**`，由 Vite 代理到 `VITE_PROXY_TARGET`（默认 `http://localhost:8080`）。

- 后端接口带 `/api` 前缀：保持默认配置。
- 后端接口没有 `/api` 前缀：打开 `vite.config.js` 中 `rewrite` 那行注释。
- 生产环境：由 Nginx 把 `/api` 反向代理到后端。

### 3. 响应格式约定

`src/api/request.js` 默认兼容：

```json
{ "code": 0, "message": "ok", "data": {} }
```

`code` 为 `0` 或 `200` 视为成功，页面直接拿到 `data`；没有该包装则原样返回。后端成功码不同时只需改响应拦截器。

### 4. 商品接口建议

在 `src/api/modules/product.js` 中实现真实接口后，把首页和商品页的数据来源从 `src/data/shop.js` 换成接口返回值即可，字段保持上面的商品结构。

### 5. 登录、注册与 Token

- 演示环境默认开启本地 mock：`.env.development` / `.env.production` 中 `VITE_USE_MOCK_AUTH=true`，无需后端即可登录、注册、找回密码。
- 体验账号：`demo@shopcart.com / shop1234`；注册的新账号保存在浏览器 `localStorage`（键名 `mall_mock_users`）。
- 接入真实后端时，把 `VITE_USE_MOCK_AUTH` 改为 `false`，并按后端约定调整 `src/api/modules/user.js`：

| 功能       | 方法 | 默认路径                       | 入参                                |
| ---------- | ---- | ------------------------------ | ----------------------------------- |
| 登录       | POST | `/auth/login`                  | `{ email 或 phone, password }`      |
| 注册       | POST | `/auth/register`               | `{ nickname, email, password }`     |
| 找回密码   | POST | `/auth/password/reset-request` | `{ email }`                         |
| 获取资料   | GET  | `/user/profile`                | -                                   |

- 登录/注册成功约定返回 `{ token, userInfo }`；只有 `userInfo` 没有 `token` 时，注册页会引导用户返回登录。
- 请求头自动携带 `Authorization: Bearer <token>`，token 与用户信息持久化在 `localStorage`（`mall_token` / `mall_user_info`）。
- 登录成功后回跳 `redirect` 参数指向的站内地址；`/user` 等需要登录的页面由路由守卫统一拦截。

## 主题定制

- Tailwind 品牌色、字体、圆角阴影：`tailwind.config.js`
- Shopcart 页面补充样式（轮播、收藏、加购动画等）：`src/styles/shop.scss`
- Element Plus 主色（购物车、按钮等）：`src/styles/variables.scss`

两套样式体系共存：新页面以 Tailwind 为主，个人中心继续使用 Element Plus 的消息提示与确认弹窗。

## 构建与部署

```bash
npm run build
```

产物在 `dist/`。History 模式需要 Nginx SPA 回退：

```nginx
server {
    listen 80;
    server_name example.com;
    root /path/to/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

> 如希望 Nginx 去掉 `/api` 前缀，把 `proxy_pass` 改成 `http://127.0.0.1:8080/`（末尾带斜杠）。

## 待完善

- 真实支付渠道与订单接口、订单列表、地址管理
- 第三方登录（Google / Facebook / Apple / X）真实接入与短信/邮箱验证码
- 后端商品、购物车、订单接口联调

## 常见问题

**端口被占用**

```bash
npm run dev -- --port 5174
```

**登录或商品数据加载失败**

登录/注册默认使用本地 mock，不会请求后端；如需联调，关闭 `VITE_USE_MOCK_AUTH` 后启动后端，或修改 `VITE_PROXY_TARGET`。

**修改品牌色后 Element Plus 颜色不一致**

同时修改 `src/styles/variables.scss` 中的 `--el-color-primary` 系列变量。

**重新安装依赖**

```bash
npm ci
```
