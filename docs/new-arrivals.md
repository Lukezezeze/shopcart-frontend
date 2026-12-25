# 新品上市（New Arrivals）设计与滚动说明

> 首屏是满屏的 `NEW ARRIVALS` 刊头加一条 3D 图片甬道；向下滚动时甬道朝轴线收缩、刊头淡出，折页式新品叠层紧跟着盖上来。
>
> 路由：`/new-arrivals`。入口在顶部导航「新品上市」。

## 预览

![首屏](preview-new/01-intro.png)

![第一件新品](preview-new/02-row.png)

![折页过渡：第二件新品盖住第一件](preview-new/03-fold.png)

![移动端首屏](preview-new/04-mobile.png)

![移动端折页](preview-new/05-mobile-row.png)

---

## 1. 页面结构

```
ShopHeader（sticky-header）
└─ .new-hero-stage
   └─ .new-hero（height: 100svh - 69px）
      ├─ ImageStreamHero（3D 图片甬道，aria-hidden）
      └─ .new-hero__content
         ├─ NEW / ARRIVALS
         └─ 底部一条滚动细线（也是点击展开按钮）
└─ .new-deck
   └─ .new-row × 4（sticky top: 69px）
      ├─ 左：新品图 + 序号 + 徽标 + 颜色 / 年份
      └─ 右：序号 / 发售时间、名称、标语、描述、价格、倒计时、规格、CTA、颜色
└─ 尾页 NEXT ARRIVAL
└─ ShopFooter
```

- 首屏高度 `calc(100svh - 69px)`，69px 是导航高度；`min-height: 620px`，避免横屏被压扁。
- 首屏分三层：图片甬道 `z-index: 1`、顶部白色渐变 `z-index: 2`、文字内容 `z-index: 3`。
- 首屏只保留 `NEW ARRIVALS` 标题和底部一条滚动细线；原来的 `SHOPCART / NEW ARRIVALS`、`AW 26 · VOL. 04`、`新品上市 / 每周五 10:00`、`04 ITEMS / 2026`、`SCROLL TO UNFOLD` 等灰色小字全部移除。
- 标题居中，甬道轴线在首屏高度的 52% 处横穿画面，视觉上位于页面中部。

## 2. 首屏图片甬道

组件在 `src/components/ui/ImageStreamHero.vue`，是 React 版 `image-stream-hero.tsx` 的 1:1 Vue 移植。

- 左右两条镜像轨道，每条默认 9 张卡；卡片从远处沿透视驶来，投影同时放大卡片和屏幕横向位置。
- 纵深按「视觉尺寸」等比编排，相邻卡片的尺寸比恒定，因此近端不会撕开。
- 所有长度都是 `cqw`（容器宽度的百分比），任何宽度下比例一致。
- 每条轨道用一份 CSS `@keyframes` 采样路径；`animation-delay` 为负值，首帧就是一条完整甬道。
- 桌面端通过 `--ish-scale: 1.18` 放大整条甬道，窄屏提高到 `1.45`，否则高屏手机上它会变成一条很细的带子。
- `prefers-reduced-motion: reduce` 时轨道动画暂停在中途的一帧，页面仍然完整。

组件的 props、几何参数和 CSS 变量见 [`image-stream-hero.md`](image-stream-hero.md)。

## 3. 收起与折页

### 3.1 首屏收起

`src/composables/useHeroFold.js` 只做一件事：把首屏滚出视口的进度写进 CSS 变量 `--new-fold`。

- 行程取首屏高度的 80%，用 smoothstep 缓动；只写 CSS 变量，不触发 Vue 重渲染。
- 甬道通过 `.new-hero` 上的 `--ish-collapse: var(--new-fold)` 收缩：`scale(1 → 0.5)`、透明度 `1 → 0.15`。
- 文字层上移 `4vh`、透明度 `1 → 0.18`，不会整块消失，折页盖上来时仍有层次。
- 首屏底部那条细线也是一个按钮，点击后平滑滚到第一张折页（`useNewArrivalDeck.scrollToRow(0)`）。
- 直接监听 `scroll` 并在回调里量、写，不套 `requestAnimationFrame`：后台标签页 / 无头浏览器会节流 rAF，变量会停在旧值。

### 3.2 折页滚动

桌面端每一行都是 `position: sticky; top: 69px` 的纸页。

1. 第一行进入视口，吸在导航下方；继续滚动时第二行从下方滑上来。
2. 第二行顶部有一条 1px 折痕线和两侧的小折角，向上盖住第一行。
3. 被盖住的行按覆盖进度变淡：`opacity = 1 - covered * 0.68`，最低约 `0.32`。
4. 第三、第四行重复这个过程；右侧信息栏的 `SCROLL TO UNFOLD` 刻度也会同步高亮当前行。
5. 点击刻度会按行高平滑滚动到对应新品。

状态在 `src/composables/useNewArrivalDeck.js` 中用 `requestAnimationFrame` 计算：

- `activeIndex`：当前最靠上的行；
- `rowOpacity`：每行被下一行覆盖的比例；
- `scrollToRow(index)`：点击刻度 / 首屏按钮时跳转；
- `IntersectionObserver`：给图片和信息加入场动画（移动端也生效）。

## 4. 数据

数据在 `src/data/newArrivals.js`，通过 `productId` 合并 `src/data/shop.js` 的商品图、颜色和基础字段。

| 字段 | 用途 |
| --- | --- |
| `productId` | 关联商品，决定图片、颜色和详情页链接 |
| `displayName` | 版式展示名，可修正商品库里的英文大小写 |
| `heroImage` | 可选。首屏甬道单独使用的图片；不填就用商品主图 |
| `kicker` | 品牌 / 品类小标 |
| `tagline` | 一句中文标语 |
| `description` | 两行左右的商品描述 |
| `releaseAt` | 发售时间，驱动倒计时 |
| `releaseLabel` | 版式上的发售标签，如 `10.23 / FRI / 10:00` |
| `price` | 展示价格（元） |
| `badge` | 图片右上角徽标 |
| `colorName` | 默认颜色 |
| `imageCaption` | 图片底部右侧的年份 / 颜色注记 |
| `imagePosition` | `object-position`，避免裁切产品主体 |
| `specs` | 3 条规格，右侧三列展示 |

`newArrivalHeroImages` 会自动从 `editorial` 生成首屏图片列表，顺序与折页一致，所以增加新品时首屏会一起更新。

## 5. 更换首屏图片

1. 把图片放进 `public/images/`（或复用现有商品图）。
2. 在 `src/data/newArrivals.js` 的 `editorial` 里新增 / 修改条目，`productId` 指向 `shop.js` 中的商品。
3. 如果首屏想用另一张图，在条目里加 `heroImage: '/images/xxx.jpg'`；不填则自动使用商品主图。
4. 只调整顺序就改 `editorial` 的顺序；想完全自定义首屏列表，改 `newArrivalHeroImages` 的 `map` 即可。

> 甬道默认每条轨道 9 张卡，图片按 `newArrivalHeroImages` 循环，所以不足 9 张时会重复，这是预期效果。想换节奏可以改 `NewArrivalsHero` 上传给组件的 `cards` / `speed` / `axis`。

## 6. 文件

| 文件 | 作用 |
| --- | --- |
| `src/views/new/NewArrivalsView.vue` | 首屏、折页列表、尾页 |
| `src/components/new/NewArrivalsHero.vue` | 满屏刊头：标题、底部滚动细线、点击展开 |
| `src/components/ui/ImageStreamHero.vue` | 3D 图片甬道（React 组件的 Vue 移植） |
| `src/components/new/NewArrivalRow.vue` | 单件新品：左图右信息、颜色、倒计时、刻度 |
| `src/composables/useHeroFold.js` | 首屏收起进度 → `--new-fold` |
| `src/composables/useNewArrivalDeck.js` | sticky 折页的滚动进度、褪色、跳转、入场 |
| `src/data/newArrivals.js` | 新品编辑数据 + 首屏图片列表 |
| `src/styles/new-arrivals.scss` | 满屏刊头、甬道收起、折痕、响应式与降级 |
| `src/components/shop/ShopHeader.vue` | `stickyHeader` 开关；本页开启，其他页面保持原行为 |

## 7. 响应式

| 宽度 | 行为 |
| --- | --- |
| `≥ 1280px` | 首屏 100svh；标题 `clamp(3.4rem, 8.4vw, 8.6rem)`；甬道 `--ish-scale: 1.18`；折页左图右文，sticky 叠层 |
| `1024–1279px` | 首屏 100svh，标题 `clamp(3.2rem, 11vw, 6.6rem)`；折页改为图片在上、信息在下；导航保留，隐藏搜索框和账户文字 |
| `640–1023px` | 纵向卡片，图片 `16 / 10`，导航收起 |
| `< 640px` | 甬道放大 1.45；标题 `clamp(3rem, 15.5vw, 4.8rem)`；纵向卡片，图片 `4 / 3`，单列规格、全宽颜色 |

## 8. 测试路径

| 场景 | 地址 |
| --- | --- |
| 新品上市 | `/new-arrivals` |
| 首屏 / 甬道 | 打开页面，不滚动 |
| 收起与展开 | 从首屏向下滚动到折页第一行 |
| 点击展开 | 点击首屏底部的滚动细线 |
| 移动端 | 390 × 844 |
| 从导航进入 | 顶部「新品上市」 |
