# 热销榜单（Trending）设计与动效说明

> 结构：StockX 的榜单信息密度（名次 / 成交价 / 涨跌 / 评分 / 走势）
> ＋ Billboard 的名次播报（升降幅度 / 在榜周数）
> ＋ Phenomenon Studio 的排版节奏（大字号、细分隔线、克制的层级）。
>
> 视觉：中性浅灰 + 纯白，近黑文字，不带米黄色调；绿色只做涨跌与强调。
>
> 路由：`/trending`。入口在顶部导航「热销榜 HOT」。

## 预览

![首屏（占满一屏，滚动后收起）](preview-trending/01-hero.png)

![榜单面板与前三名](preview-trending/02-cards.png)

![名次表](preview-trending/03-list.png)

![移动端](preview-trending/04-mobile.png)

---

## 1. 排版规范

### 字体

拉丁与数字用 **Poppins**（自托管，圆润几何体），中文回落到系统黑体：

```scss
font-family: 'Poppins', -apple-system, BlinkMacSystemFont, 'PingFang SC',
  'HarmonyOS Sans SC', 'Microsoft YaHei', 'Noto Sans SC', sans-serif;
```

Poppins 的 woff2 放在 `public/fonts/`，每个字重约 8KB（只含拉丁字符），
`@font-face` 写在 `src/styles/trending.scss` 顶部。

> 中文没有用圆体：完整中文圆体通常 3–9MB，会拖垮首屏。
> 中文的「圆润感」靠更大字号、更松行高、更弱字重实现。
> 若一定要中文圆体，建议用 阿里巴巴普惠体 / HarmonyOS Sans 做成子集后再放进 `public/fonts/`。

### 字号与字重

**数字和标题偏粗，说明文字偏细**，这是整页的核心对比：

| 层级 | 字号 | 字重 | 用途 |
| --- | --- | --- | --- |
| 首屏主标题 | `clamp(3.8rem, 8.8vw, 7.6rem)` | 600 | 热销榜单 |
| 数字条 | `clamp(2rem, 3vw, 2.7rem)` | 700 | 成交额 / 在榜商品 |
| 区块标题 | `clamp(2.6rem, 5vw, 3.9rem)` | 600 | 实时名次 |
| 卡片价格 | 27px | 700 | ¥599 |
| 行价格 | 21px | 700 | ¥559 |
| 卡片名称 | 20px | 600 | 商品名 |
| 行名称 | 18px | 600 | 商品名 |
| 首屏描述 | 17px / 1.85 | **300** | 说明文案 |
| 区块描述 | 16px / 1.85 | **300** | 口径说明 |
| 元信息 | 13.5px | 300–400 | 评分条数 / 售出 |
| 标签 | 11px + `0.16em` 字距 | 500 | 品牌 / 在榜周数 |
| 名次数字 | 卡片 44px / 行 30px | 300 | 01 / 04 |

三条约束：

1. **数字全部 `tabular-nums`**，切榜单时不跳动。
2. **中文大字不压字距**：标题 `-0.02em`（拉丁才用 `-0.03em` 以下）。
3. **浅灰只给标签**：正文最浅到 `#6b6b6b`，`#9a9a9a` 只用于全大写小标签。

## 2. 首屏：占满一屏 + 下拉收起

```
ShopHeader
└─ .tr-hero（position: sticky; top: 0; height: calc(100svh - 导航高度)）
   ├─ 顶部细线：24 小时实时行情 ／ 更新时间
   ├─ 左：热销榜单（超大标题）
   ├─ 右：说明文案 + 24 小时涨幅榜（细线进度条列表）
   ├─ 底部：4 个数字 + 「向下滚动」指示
   └─ 跑马灯（细线 + 无底色）
└─ .tr-board（白色、圆角 34px、上阴影，盖住首屏）
```

> 页面上不放大写英文小标签（LIVE MARKET、TRENDING、OVERALL 之类），
> 中文标注最小 11.5px，避免出现「看不清的小字」。

收起逻辑在 `TrendingView.vue`：

1. `--tr-head` 写入导航实际高度，首屏高度 = `100svh - 导航高度`，滚动前正好一屏；
2. 进度 `p = clamp(scrollY / (首屏高度 × 0.7), 0, 1)` 直接写到 `.tr-hero` 的 `--p`；
3. CSS 用 `--p` 驱动内容 `translateY(-70px × p)` / `scale(1 - .04p)` / `opacity(1 - .95p)`；
4. 首屏是 sticky 的，所以是「缩小淡出」，榜单面板带圆角盖上来，形成收起感；
5. `≤960px` 关闭 sticky 与缩放，改为普通纵向流。

> `--p` 直接写 DOM 而不是走响应式状态，是为了避免每帧触发 Vue 的依赖更新。

## 3. 名次规则

| 维度 | 排序字段 | 说明 |
| --- | --- | --- |
| 综合热度 | `heat` | 默认维度 |
| 近 7 日销量 | `sold7d` | |
| 24h 涨幅 | `change24h` | |
| 口碑评分 | `rating` | 同分用 `reviews` 兜底 |
| 新品上架 | `releasedAt` | ISO 字符串倒序 |

升降幅度 = `prevRank - 当前名次`：

- `> 0` 显示 `▲n`（绿），`< 0` 显示 `▼n`（红），`= 0` 显示 `—`；
- `status: 'new'` 时名次下方显示 `NEW` 胶囊，忽略升降；
- `prevRank` 是上一期快照，存在 `previousRanks` 里，**不随维度切换重置**。

切换维度用 `<TransitionGroup name="tr-stagger">` 做 FLIP 位移。

## 4. 悬停与动效

| 位置 | 效果 |
| --- | --- |
| 前三名卡片 | 整卡上浮 **10px**、描边转近黑、投影加深 |
| 前三名卡片 | 商品图放大 1.08；右下角「查看 →」深色胶囊从下方浮出 |
| 前三名卡片 | 名次数字由浅灰转近黑（第 1 名常驻绿色） |
| 名次行 | 底色提亮 + **左侧绿色竖线从上落下** |
| 名次行 | 名次数字转绿、名称加下划线、缩略图放大、箭头填充并右移 |
| 走势图 | 描边从左到右生长（`stroke-dashoffset`），末端圆点延迟出现 |
| 销量条 | 从 0 生长到当前占比（`scaleX` + `--d` 错峰） |
| 进场 | 元素进入视口后淡入上移（`v-reveal`） |

两条踩过的坑：

1. **走势线不能用 `clip-path` 动画**：在 SVG `<path>` 上动画会失效，线被永久裁掉。
   现在用 `stroke-dashoffset`，且**基础状态就是可见的**，动画只作加成。
2. **进度条/走势条不依赖 `.is-revealed` 后代选择器**：改用挂载即播放的 CSS 动画。

## 5. 关键文件

```
src/views/trending/TrendingView.vue          页面结构 + 排序 + 滚动收起
src/components/trending/TrendingHero.vue     首屏（标题 / 数字条 / 涨幅榜 / 跑马灯）
src/components/trending/TrendingPodium.vue   前三名卡片
src/components/trending/TrendingRow.vue      4–10 名行
src/components/trending/TrendSparkline.vue   迷你走势图
src/components/trending/TrendRating.vue      星级评分
src/composables/useCountUp.js                数字滚动 + 千分位
src/directives/reveal.js                     v-reveal 进场指令
src/data/trending.js                         榜单数据与维度定义
src/styles/trending.scss                     字体声明 + 全部视觉与动效
public/fonts/poppins-*.woff2                 Poppins 300/400/500/600/700
```

## 6. 数据字段

| 字段 | 用途 |
| --- | --- |
| `key` | 列表 key，同商品不同配色也要唯一 |
| `id` | 关联 `data/shop.js` 的商品 id，决定详情页链接 |
| `name` / `colorway` / `brand` | 名称、配色、品牌 |
| `price` | 近 24h 成交中位价（非吊牌价） |
| `change24h` | 24h 涨跌幅（%），决定红绿与走势图颜色 |
| `heat` | 综合热度指数（0–100） |
| `sold7d` | 近 7 日成交量，同时用于行内销量条 |
| `rating` / `reviews` | 评分与评价条数 |
| `weeks` | 在榜周数 |
| `status` | `restock` / `low` / `new` |
| `spark` | 近 7 日成交均价数组 |

## 7. 响应式

- `> 1120px`：首屏左文右面板；名次表 6 列。
- `≤ 1120px`：首屏单列；区块标题与说明上下排。
- `≤ 960px`：关闭首屏 sticky 与缩放；前三名单列；名次表三列，隐藏走势与箭头。
- `≤ 640px`：字号与间距收紧，数字条 2×2，维度 tabs 横向滑动。

## 8. 无障碍与降级

- `prefers-reduced-motion`：关闭动画与位移，数字直接落终值。
- 升降用箭头形状 + 颜色 + 数字三重编码，不只依赖颜色。
- 卡片与整行都是「拉伸链接」：一个 `<RouterLink>` 覆盖整块，键盘 Tab 一次聚焦。
- 走势图 `aria-hidden`，对应数据在文字里都有。

## 9. 接入后端

替换 `src/data/trending.js`，字段保持不变：

```js
const res = await request.get('/api/ranking/trending', { params: { metric: activeTab.value } })
```

1. 后端返回的 `rank` 与 `prevRank` 直接用于升降，前端不要二次推导；
2. `spark` 至少给 7 个点，组件会自动归一化坐标。
