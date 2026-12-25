# 个人中心（My Account）设计与交互说明

> 参考 Urbanmuse 的账户 Dashboard：浅灰外壳、白色面板、左侧账户导航、右侧订单卡片与详情。
>
> 路由：`/user`，由路由守卫要求登录后访问。入口在顶部导航的账户图标。

## 预览

![我的订单](preview-account/01-orders.png)

![订单详情](preview-account/02-order-detail.png)

![个人资料](preview-account/03-profile.png)

![移动端](preview-account/05-mobile.png)

---

## 1. 页面结构

```
ShopHeader（sticky）
└─ .account-page（浅灰外壳）
   └─ .account-shell（白色 Dashboard）
      ├─ 侧边栏
      │  ├─ 问候 + 名字
      │  ├─ 个人资料 / 收藏清单 / 我的订单 / 收货地址 / 修改密码
      │  └─ 退出登录
      └─ 主内容
         ├─ 标题（MY ORDERS / 我的订单）
         ├─ 订单 tabs（配送中 / 已送达 / 已取消）
         ├─ OrderCard × N
         └─ 其他面板：资料 / 收藏 / 地址 / 密码
```

- 桌面端 `272px` 侧栏 + 自适应主内容；侧栏吸顶在顶部导航下方。
- `< 1024px` 侧栏变为顶部账户区，导航保持纵向单列，每个选项独占一行。
- 导航项为浅灰圆角行，左侧图标放在白色圆底中；选中项反转为黑底白字，退出登录保留红色文字。
- 每个导航项只显示中文名称，不再显示英文小字，侧栏也不再显示会员标识，页面更干净。
- 页面外壳使用 `#f2f3f1`，卡片纯白，和参考图的「仪表盘」层次一致。

## 2. 我的订单

### 2.1 状态 tabs

| tab | 说明 |
| --- | --- |
| 配送中 | 已发货、在途订单，默认选中 |
| 已送达 | 已签收的历史订单 |
| 已取消 | 取消订单 |

- 每个 tab 显示数量；数量来自订单数据，不是写死的。
- 点击 tab 只切换筛选，不离开 `/user`。

### 2.2 订单卡片

每张卡片包含：

- 订单号、下单时间、状态徽标（橙 / 绿 / 灰）；
- 发货仓 → 收货城市 / 收货人的路线，中央为预计送达 / 已送达 / 已取消；
- 商品图、名称、颜色、尺码、数量与小计；
- 合计金额与「查看详情」。

### 2.3 订单详情

点击「查看详情」打开弹层，包含：

- 订单号、状态、下单时间；
- 物流时间线：已下单 → 已发货 → 配送中 → 已签收（已取消显示取消节点）；
- 发货路线与物流单号；
- 商品清单；
- 收货信息、支付方式、预计送达；
- 商品小计 / 运费 / 优惠 / 合计。

弹层支持点击背景、关闭按钮与 `Esc` 关闭，打开时会锁定页面滚动。

## 3. 其他面板

### 个人资料

- 查看昵称、邮箱、手机号、账户编号；
- 点击「编辑资料」可就地编辑昵称与手机号，保存到当前浏览器；
- 入接后端时把 `updateProfileLocal` 换成 `updateProfile` 接口即可。

### 收藏清单

- 收藏状态抽成 `useWishlistStore`，商品卡片上的心形与个人中心共用同一份数据；
- 首次打开演示环境会预置 3 件收藏，清空后会保存空数组，不会再次自动填充；
- 收藏卡片可直接加入购物车、进入商品详情；
- 支持清空收藏，空态引导去 `/products`。

### 收货地址

- 默认预置 2 个演示地址；
- 支持新增 / 编辑 / 删除 / 设为默认；
- 地址表单校验收货人、手机号、所在地区和详细地址；
- 数据保存在 `localStorage` 的 `mall_addresses`，刷新不丢。

### 修改密码

- 当前密码、新密码、确认新密码，`AuthField` 提供显示 / 隐藏；
- 校验：当前密码必填、新密码至少 8 位、两次一致、不能与当前密码相同；
- 演示环境只做前端校验，不修改 mock 账号的真实密码。

### 退出登录

- 二次确认后清空 token / userInfo，回到首页；
- 路由守卫会在未登录时自动拦截 `/user`。

## 4. 数据与本地存储

| 键 / 来源 | 用途 |
| --- | --- |
| `src/data/account.js` 的 `demoOrders` | 6 笔演示订单（3 配送中 / 2 已送达 / 1 已取消） |
| `sessionStorage.mall_last_order` | 结算页刚提交的订单，读取后作为「配送中」置顶显示 |
| `localStorage.mall_addresses` | 收货地址列表 |
| `localStorage.mall_wishlist` | 收藏商品 id |
| `localStorage.mall_user_info` | 当前资料（昵称 / 手机号修改后同步） |

金额单位统一为元；日期格式化集中在 `data/account.js` 的 `formatAccountDate / formatAccountDateTime / formatAccountMoney`。

## 5. 文件

| 文件 | 作用 |
| --- | --- |
| `src/views/user/UserCenterView.vue` | Dashboard 外壳、侧栏、各面板、弹层状态 |
| `src/components/account/OrderCard.vue` | 订单卡片 |
| `src/components/account/OrderDetailModal.vue` | 订单详情弹层与物流时间线 |
| `src/components/account/AddressModal.vue` | 新增 / 编辑地址表单 |
| `src/data/account.js` | 演示订单、地址、状态与格式化 |
| `src/stores/wishlist.js` | 收藏状态（商品卡片 / 个人中心共用） |
| `src/stores/user.js` | `updateProfileLocal` 本地资料更新 |
| `src/styles/account.scss` | Dashboard、订单卡、时间线、弹层与响应式 |
| `src/layouts/DefaultLayout.vue` | 个人中心使用完整导航 + sticky header |

## 6. 响应式

| 宽度 | 行为 |
| --- | --- |
| `≥ 1024px` | 272px 侧栏 + 主内容；侧栏吸顶，导航纵向排列 |
| `640–1023px` | 侧栏折叠为顶部账户区，导航纵向单列，宽度限制在 460px 内 |
| `< 640px` | 导航仍为纵向单列，占满侧栏宽度；订单卡路线、时间线、详情弹层改为纵向 |

## 7. 测试路径

| 场景 | 地址 |
| --- | --- |
| 个人中心（需登录） | `/user` |
| 订单 / 详情 | 默认 tab，点击任意「查看详情」 |
| 收藏 | 侧栏「收藏清单」 |
| 地址 | 侧栏「收货地址」→ 新增 / 编辑 |
| 密码 | 侧栏「修改密码」 |
| 登录 | `/login`，演示账号 `demo@shopcart.com / shop1234` |
