# 限时掉落（DROP）页面设计与接后端说明

> 参考 SNKRS 的「等、抢、售罄」状态，以及 Pretty Patty 的海报式排版：红色通栏跑马灯、超大字号、硬边胶囊、贴纸徽章。
>
> 路由：`/drops`（全部场次）、`/drops/:slug`（单场详情）、`/drops/:slug/win`（中签记录）。
>
> 当前默认使用本地 mock，页面可以完整演示；接后端时只需要改环境变量和接口路径。

## 预览

![抢购中场次页](preview-drop/02-live.png)

![全部场次：白底、居中、中间放大的无限拖拽轮播](preview-drop/07-list.png)

![移动端全部场次](preview-drop/12-list-mobile.png)

![首页 4 场入口](preview-drop/01-home.png)

![移动端与固定购买条](preview-drop/03-mobile.png)

![中签记录](preview-drop/10-success.png)

![中签记录移动端](preview-drop/13-win-mobile.png)

---

## 0. 全部场次页（/drops）

```
ShopHeader
└─ 页头              DROP CALENDAR / 限时掉落（全部居中）
└─ DropCarousel      白底无限轮播：中间放大、两侧缩小、圆形状态贴纸、信息在下方
└─ ShopFooter
```

轮播参考 Pretty Patty 的汉堡展示方式：

- 顶部不再使用红色跑马灯横幅，页面统一白底，信息居中；
- 5 份循环轨道实现无限拖拽，拖到边界时无感换轨，不会出现空白；
- 中心卡片 `1.16x`，两侧 `0.86x`，远处淡出；松手后按拖动距离吸附到最近场次；
- 支持鼠标 / 触屏拖动、左右箭头、底部圆点、键盘左右方向键；
- 信息只保留图片下方的场次标题、优惠与倒计时；分类、副标题、库存、提醒人数等灰色辅助小字已移除；
- 底部只保留圆点指示器，拖动提示文字已移除，页面更干净；
- `DropStatusSticker` 把状态做成圆形贴纸：外圈旋转文字 + 中心图标 + 中文状态，颜色按 `upcoming / live / low_stock / sold_out / ended / paused` 区分；

## 1. 页面结构

### 1.1 场次详情（/drops/:slug）

```
ShopHeader
└─ DropMarquee      红底跑马灯 + 右侧倒计时胶囊（详情页吸顶）
└─ 已中签提示条      有预约时显示订单号 +「查看中签记录」入口
└─ DropHero         左：4:3 主图 + 旋转贴纸；右：场次标题、价格、倒计时、库存、CTA
└─ 场次信息条       开抢 / 结束 / 限购 / 提醒 / 规则入口
└─ 活动条           本场限量 / 提醒人数 / 当前状态
└─ DropProducts     本场精选商品，可直接同场加购
└─ DropStory        选品故事（左文右图）
└─ DropRules        抢购规则（折叠）
└─ DropNext         下一场预告
└─ 移动端固定购买条  价格 + 倒计时 + CTA
└─ ShopFooter
```

> 详情页的红带使用 `position: sticky` 吸顶，滚动到商品区时仍然能看到倒计时；移动端底部另有一条固定购买条，倒计时也在里面。

### 1.2 中签记录（/drops/:slug/win）

抢购成功后不再弹窗，而是进入独立的中签记录页，刷新/收藏后仍可查看。

```
ShopHeader
└─ DropFlowText      三行超大斜体字横向流动（纯装饰，白底）
└─ 中签凭证卡片
   ├─ 票根头         DROP 01 / 04 · 分类 + RESERVED · 已中签
   ├─ 标题           中签记录 + 中签章 + 场次名
   ├─ 中签商品       商品图、名称、规格、数量、本场价
   ├─ 记录字段       订单号、中签时间、支付截止、本场权益
   └─ 支付区         15 分钟倒计时 + 去购物车结算 / 继续逛场次
```

- 背景固定为纯白（`#fff`），不使用米白/奶油色；流动大字使用品牌绿实心、描边与浅绿三种层级。
- 三行文字分别向左/向右循环，`prefers-reduced-motion` 下停止动画；移动端只保留顶部一行，避免遮挡卡片。
- 卡片压在大字上方，带硬边描边和品牌绿偏移阴影，沿用 DROP 场次页的贴纸语汇。
- 支付倒计时以预约的 `expiresAt` 为准（缺失时用 `createdAt + 15 分钟`），超时后显示「支付窗口已关闭」。
- 没有预约时显示空态「还没有中签记录」，背景切换为「LIMITED DROP / STAY TUNED / GOOD LUCK」。
- 场次页在有预约时显示提示条，主按钮文案变为「查看中签记录」，不再自动弹窗打断浏览。

## 2. 状态机

| status | 页面表现 | 主按钮 |
| --- | --- | --- |
| `upcoming` | 完整倒计时（天/时/分/秒），库存条为空 | 提醒我 / 已设置提醒 · 修改 |
| `live` | 倒计时到结束，库存条品牌色 | 立即抢购 |
| `low_stock` | 倒计时与库存变信号红，按钮轻微呼吸 | 立即抢购 |
| `sold_out` | 售罄提示，库存条灰 | 加入候补 / 已加入候补 |
| `ended` | 本场结束 | 本场已结束 |
| `paused` | 运营暂停 | 本场暂停 |

状态由接口返回，前端不通过本地时间自行推导。倒计时到 0 时只触发一次 `/status` 刷新。

## 3. 接口约定

### 3.1 接口列表

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/api/drops?placement=home` | 首页场次卡片 |
| GET | `/api/drops?status=upcoming,live` | 全部场次 / 日历 |
| GET | `/api/drops/{slug}` | 单场完整 DTO |
| GET | `/api/drops/{slug}/status` | 轻量轮询：状态、库存、serverTime |
| POST | `/api/drops/{slug}/reminders` | 设置提醒 `{ channel }` |
| POST | `/api/drops/{slug}/reservations` | 抢购/预占库存，带 `Idempotency-Key` |
| GET | `/api/reservations/{token}` | 排队位次 / 预占结果 |
| DELETE | `/api/reservations/{token}` | 放弃排队 |
| POST | `/api/drops/{slug}/waitlist` | 售罄候补 |

统一响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "serverTime": "2026-10-18T15:00:00+08:00",
    "drops": []
  }
}
```

`serverTime` 放在 `data` 里，因为现有 `request.js` 会把 `data` 解包出来。

### 3.2 单场 DTO

```json
{
  "slug": "home-refresh",
  "no": 1,
  "seriesTotal": 4,
  "status": "live",
  "category": "家居生活",
  "title": "家居焕新场",
  "subtitle": "把客厅换成春天的颜色",
  "hero": { "image": "...", "alt": "..." },
  "offer": {
    "type": "coupon",
    "label": "立省 ¥100",
    "amount": 10000,
    "originalAmount": 29900,
    "note": "满 ¥299 可用",
    "currency": "CNY"
  },
  "schedule": {
    "startsAt": "2026-10-18T13:00:00+08:00",
    "endsAt": "2026-10-18T18:00:00+08:00"
  },
  "stock": { "total": 500, "remaining": 160, "lowThreshold": 60, "soldPercent": 68 },
  "limit": { "perUser": 1 },
  "queue": { "enabled": false, "estimatedWaitSeconds": 0 },
  "reminder": {
    "enabled": true,
    "channels": ["inapp", "sms", "email"],
    "count": 2341
  },
  "marquee": {
    "items": ["LIMITED DROP", "限时掉落", "ONLY 500", "售完即止"],
    "speed": 30
  },
  "theme": { "accent": "#E23D28", "band": "#F03A22", "bandText": "#FFF7EA" },
  "products": [
    {
      "id": "laptop-sleeve-terracotta",
      "name": "Laptop sleeve MacBook",
      "image": "/images/laptop-sleeve-terracotta.jpg",
      "price": 5900,
      "originalPrice": 5900,
      "stock": 14
    }
  ],
  "story": {
    "eyebrow": "WHY THIS DROP",
    "title": "为什么是这一场",
    "paragraphs": ["...", "..."],
    "image": "...",
    "caption": "..."
  },
  "rules": [{ "title": "限购说明", "content": "每个账号每场限购 1 份。" }],
  "nextDrop": {
    "slug": "book-edit",
    "no": 2,
    "title": "书籍文创场",
    "startsAt": "2026-10-19T17:00:00+08:00"
  },
  "userState": {
    "reminded": false,
    "reminderChannel": "",
    "reservation": null,
    "waitlisted": false
  },
  "flags": { "activityFeed": true, "waitlist": true }
}
```

金额统一按“分”存储，展示时由 `formatMoney` 转成元。

### 3.3 命令返回

提醒：

```json
{ "reminded": true, "channel": "sms", "count": 2342, "serverTime": "..." }
```

抢购：

```json
{
  "reservation": {
    "token": "drop_home-refresh_xxx",
    "status": "reserved",
    "position": 0,
    "estimatedWaitSeconds": 0,
    "orderNo": "D202610188032",
    "createdAt": "2026-10-18T18:44:00+08:00",
    "expiresAt": "2026-10-18T18:59:00+08:00",
    "quantity": 1,
    "product": {
      "id": "laptop-sleeve-terracotta",
      "name": "Laptop sleeve MacBook",
      "image": "/images/laptop-sleeve-terracotta.jpg",
      "price": 5900,
      "originalPrice": 5900
    },
    "offer": { "type": "coupon", "label": "立省 ¥100", "amount": 10000, "note": "满 ¥299 可用" }
  },
  "serverTime": "..."
}
```

抢购接口当前直接返回 `reserved` / `orderNo`；如后端启用排队，轮询到 `reserved` 时返回 `orderNo`，售罄返回 `sold_out`。中签记录页读取 `GET /drops/{slug}` 里的 `userState.reservation`，不需要新增接口；`product / createdAt / expiresAt / offer` 可以随预约一起快照，缺失时前端回退到场次商品和 `createdAt + 15 分钟`。

### 3.4 错误码

| code | 前端处理 |
| --- | --- |
| `DROP_NOT_FOUND` | 显示“这个场次不存在” |
| `DROP_NOT_STARTED` | 保持预告态，刷新状态 |
| `DROP_ENDED` | 刷新为已结束 |
| `SOLD_OUT` | 刷新库存，按钮切“加入候补” |
| `QUEUE_FULL` | 提示稍后再试 |
| `UNAUTHORIZED` | 跳登录并回跳当前场次 |
| `RATE_LIMITED` | 提示操作频繁 |

## 4. Mock 与真实后端切换

```bash
# frontend/.env.development
VITE_USE_MOCK_DROPS=true   # true: 本地 mock，false: 请求 /api/drops
```

- Mock 数据：`src/mocks/drop.js`
- 接口封装：`src/api/modules/drop.js`
- 真实接口路径、字段都在 `drop.js` 里调整，页面不需要改。
- Mock 用 localStorage 模拟库存、提醒和候补，键名以 `mall_drop_` 开头。
- 排队流程暂时停用：`mockReserveDrop` 直接返回 `reserved` 并生成订单号，抢购成功立即进入中签记录页；预约里同时快照商品、权益、中签时间与支付截止时间。旧版本留下的 `queued` 预约会在读取时自动清理。
- 当前 4 个演示场次分别是：抢购中、即将开始、仅剩少量、已售罄。

## 5. 不写死的字段

| 页面元素 | 数据来源 |
| --- | --- |
| 标题、副标题、故事 | `title / subtitle / story` |
| 倒计时 | `schedule + serverTime` |
| 价格 / 券 / 划线价 | `offer` |
| 库存条 / 仅剩提示 | `stock` |
| 状态与按钮 | `status` |
| 中签记录（商品/订单/时间/支付截止） | `userState.reservation` 的 `product / orderNo / createdAt / expiresAt / offer` |
| 中签页背景大字 | `DropFlowText` 的 `rows`（空态单独一套文案） |
| 跑马灯文字、速度 | `marquee` |
| 红带 / 强调色 | `theme` |
| 商品 | `products` |
| 规则 | `rules` |
| 下一场 | `nextDrop` |
| 提醒渠道 | `reminder.channels` |
| 排队 / 候补 | `queue.enabled / flags.waitlist` |

## 6. 前端文件

| 文件 | 作用 |
| --- | --- |
| `src/views/drop/DropView.vue` | 详情页、状态轮询、提醒、抢购后跳转中签记录 |
| `src/views/drop/DropWinView.vue` | 中签记录页：凭证卡片、商品/订单/时间字段、支付倒计时 |
| `src/views/drop/DropListView.vue` | 全部场次 + 状态筛选 |
| `src/components/drop/DropFlowText.vue` | 中签页背景流动大字（三行、反向、描边/实心） |
| `src/components/drop/DropHero.vue` | 主视觉与场次信息 |
| `src/components/drop/DropMarquee.vue` | 红底跑马灯 + 倒计时胶囊 |
| `src/components/drop/DropCountdown.vue` | 四格倒计时 |
| `src/components/drop/DropStock.vue` | 库存条 |
| `src/components/drop/DropCtaButton.vue` | 按状态切换按钮 |
| `src/components/drop/DropQueueOverlay.vue` | 排队全屏层（当前暂时停用，保留组件） |
| `src/components/drop/DropReminderSheet.vue` | 提醒渠道面板 |
| `src/components/drop/DropCard.vue` | 首页入场卡片（首页入口使用） |
| `src/components/drop/DropPromoGrid.vue` | 首页 4 场入口 |
| `src/components/drop/DropCarousel.vue` | 全部场次无限拖拽轮播、吸附、箭头 / 圆点 / 键盘 |
| `src/components/drop/DropCarouselCard.vue` | 轮播卡片：图片、下方信息、进入 CTA |
| `src/components/drop/DropStatusSticker.vue` | 圆形状态贴纸（旋转外圈文字 + 状态图标） |
| `src/stores/drop.js` | DTO、时钟、轮询、命令 |
| `src/utils/drop.js` | 倒计时、金额、状态文案 |
| `src/mocks/drop.js` | mock 服务 |

## 7. 服务端需要保证

- 库存原子扣减，防超卖；
- 预占库存 TTL，支付超时释放；
- `POST reservations` 幂等（`Idempotency-Key` + 用户维度唯一索引）；
- 每用户限购；
- `serverTime` 为准，客户端改时间无效；
- 高频接口限流、防刷；
- 排队 token 可恢复，刷新页面不丢队列；
- 管理后台可配置场次时间、库存、商品、规则、主题、跑马灯、上下线。

## 8. 测试路径

| 场景 | 地址 |
| --- | --- |
| 抢购中 | `/drops/home-refresh` |
| 即将开始 | `/drops/book-edit` |
| 仅剩少量 | `/drops/fashion-drop` |
| 已售罄 | `/drops/back-to-school` |
| 全部场次 | `/drops` |
| 中签记录（需先在抢购中场次下单） | `/drops/home-refresh/win` |
