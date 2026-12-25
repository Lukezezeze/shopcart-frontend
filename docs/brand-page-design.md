# 品牌馆页面设计方案

> 参考 Phenomenon Studio 的叙事型版面，把「品牌」从首页的一个小卡片，升级成一页可以讲故事、看影像、逛系列的内容页。
>
> 整体沿用商城现有的浅色基调：白底、墨绿主色、浅灰卡片与细边框，不再使用整块深色背景。
>
> 路由：`/brands/:slug`（例：`/brands/staples`），品牌墙：`/brands`（默认跳到第一个品牌）。

## 预览

![品牌首屏：左视频右故事](preview/01-hero.png)

![工艺细节：滚动钉住 + 横向画廊](preview/03-gallery.png)

![移动端首屏](preview/07-mobile.png)

---

## 1. 页面结构

```
ShopHeader（原商城导航，滚动后离开视口）
└─ BrandNav        吸顶品牌导航：品牌标记 / 品牌故事 / 品牌历程 / 工艺细节 / 三个商品分类 / 全部品牌
└─ BrandHero       左：品牌短片（自动播放、静音循环、可暂停/拖进度）  右：品牌名 + 品牌故事 + 数据 + CTA
└─ 关键词跑马灯
└─ BrandManifesto  品牌宣言：文字随滚动逐字点亮
└─ BrandChapters   品牌历程：左侧粘性章节索引 + 右侧大图（视差）+ 章节文字
└─ BrandGallery    工艺细节：纵向滚动驱动的横向画廊（钉住一屏），末卡为品牌金句
└─ BrandCollections 品牌商品分类：桌面效率 / 通勤收纳 / 专注配件，每类两张商品卡
└─ BrandQuote      左引言 + 右品牌海报（轻量视差）
└─ BrandNext       下一个品牌 + 全部品牌切换 + 回到顶部
└─ ShopFooter      商城页脚
```

### 视觉基调

- 页面底色：`#ffffff`；卡片 / 输入 / 图片容器：`#f6f7f8` 到 `#f3f4f6`
- 主文字：`#111827`；次级文字：`#6b7280`；弱化文字：`#9ca3af`
- 分割线：`#e5e7eb`；主按钮：商城墨绿 `#005838`
- 品牌色只用于编号、进度条、强调线和小面积标签，不再作为大块背景
- 影像、海报、商品图保留原色，不叠加深色蒙版

### 首屏（核心诉求）

- **左侧 60%**：品牌短片，放在浅灰圆角卡片中（`rounded-2xl` + `ring-1 ring-gray-900/5`），`<video autoplay muted loop playsinline>`，海报兜底；下方是播放/暂停 + 进度条 + 时间码。
- **右侧 40%**：白色故事面板，用细边框与视频区分。品牌档案编号、英文大标题（自动换行）、中英文名/产地/创立年份、一句话主张、品牌简介、金句、三项数据（滚动数字）、两个 CTA。
- 桌面首屏高度 `calc(100vh - 124px)`（商城导航 68 + 品牌导航 56），保证视频控制条和 CTA 都在首屏内。
- 移动端视频在上（4:3 卡片），故事在下，导航水平滑动。

---

## 2. 动效清单与实现

| 效果 | 位置 | 实现 |
| --- | --- | --- |
| 标题遮罩升起 | 首屏品牌名 | `.brand-rise` + `@keyframes brand-rise` |
| 短片呼吸缩放 | 首屏视频 | `.brand-film` + 22s alternate 关键帧 |
| 数字滚动 | 首屏数据 | `requestAnimationFrame` + easeOutCubic，年份不滚动 |
| 文字逐字点亮 | 品牌宣言 | 把滚动进度映射到字符数量，逐个给 `.brand-char` 加 `is-on`；中文不会被从中间裁断 |
| 图片视差 | 品牌历程 / 引言 | `[data-parallax]` + `data-speed` + `data-parallax-scale`，统一 rAF 计算 |
| 图片裁切入场 | 品牌历程 | `[data-reveal="clip"]` + `clip-path: inset(0 0 100% 0)` |
| 内容上浮入场 | 商品卡 / 章节文字 | `[data-reveal]` + `.is-visible`，`--reveal-delay` 做错峰 |
| 横向滚动画廊 | 工艺细节 | 板块高度 = 一屏 + 横向可滚动距离，`translate3d` 按进度位移，1:1 映射 |
| 关键词跑马灯 | 首屏下方 | 双份内容 + `translateX(-50%)` 无限循环，hover 暂停 |
| 导航滚动进度 | 品牌导航 | 底部 1px 品牌色进度条 + 分类 scrollspy |
| 下一品牌 | 页面底部 | 超大字号 + hover 位移，品牌色描边箭头 |

所有动效统一放在 `src/composables/useScrollScene.js` 的同一个 `requestAnimationFrame` 里，避免多个 scroll 监听抢帧；同时尊重 `prefers-reduced-motion`（关闭视差、跑马灯、短片动画，横向画廊退化为可滚动容器）。

---

## 3. 数据模型

`src/data/brands.js` 一个数组驱动整页，新增品牌只需要补一条记录：

```js
{
  slug: 'staples',              // 路由 /brands/staples
  name: 'Staples 史泰博',
  cn: '史泰博',
  en: 'STAPLES',
  mark: 'Staples',
  accent: '#c8402f',            // 品牌色（用于导航进度、编号、强调线）
  accentInk: '#f7f2e8',         // 品牌色底上的文字色（自动保证可读）
  since: '1986',
  origin: '美国 · 波士顿',
  tagline: '让每一次落笔，都更接近答案。',
  taglineEn: 'Make it happen.',
  intro: '……',
  keywords: ['办公美学', '效率工具', '精选文具'],
  film: '/videos/brand-staples.mp4',
  poster: '/images/brands/staples.jpg',
  stats: [{ value: 1200, suffix: '+', label: '全球门店', sub: '遍布 8 个国家' }],
  manifesto: '……',
  quote: { text: '……', source: '……' },
  chapters: [{ no: '01', kicker: 'ORIGIN', title: '……', text: '……', image: '……', caption: '……' }],
  collections: [{ key: 'desk', name: '桌面效率', en: 'DESK ESSENTIALS', desc: '……', productIds: ['macbook-pro-13', 'ipad-mini'] }],
  gallery: [{ image: '……', no: '01', title: '……', note: '……' }]
}
```

- `collections[].productIds` 直接引用 `src/data/shop.js` 里的商品 id；接后端时把这里换成接口返回即可。
- `getBrandSections()` 自动生成品牌导航的分类锚点，无需手写。
- 品牌顺序即「上一家 / 下一家」的顺序，自动循环。

### 添加一个品牌

1. 在 `brandProfiles` 里复制一条记录，改 `slug / 名称 / 文案 / 颜色`。
2. 把 2–4 张商品图放进 `public/images/`。
3. 运行 `powershell -ExecutionPolicy Bypass -File ./scripts/generate-brand-films.ps1`（在 `frontend/` 下）生成短片与海报。
4. 完成后首页品牌卡、品牌导航、下一个品牌会自动出现。

---

## 4. 影像素材

`frontend/scripts/generate-brand-films.ps1` 用 ffmpeg 把 3 张商品图做成 9.6 秒的品牌短片：

- 每张图 3.6s，Ken Burns 缓慢推近 + 淡入淡出转场；
- 统一 1280×720 / 25fps / H.264，CRF 27，无音轨，`faststart`；
- 同时截取第 2 秒作为 `poster`；
- 8 个品牌总体积约 2.7 MB，适合首屏直接加载。

替换成真实品牌片时，保留同名路径即可，页面无需改代码。

---

## 5. 响应式与可访问性

- 断点：`lg` 以下首屏上下堆叠、横向画廊取消钉住改为原生横滑、商品分类单列。
- 品牌导航在移动端横向滚动，隐藏「全部品牌」按钮。
- 所有按钮/链接有 `aria-label` 或可见文字；导航使用 `aria-current`。
- 视频静音、`playsinline`，可手动暂停；`prefers-reduced-motion` 下不自动播放。
- 图片懒加载；首屏海报随 `<video poster>` 立即出现。
- 焦点样式：品牌页内 `:focus-visible` 使用墨绿 `#005838` 描边。

---

## 6. 与后端对接

目前所有内容来自 `src/data/brands.js` 与 `src/data/shop.js`。接后端时建议：

- `GET /api/brands` → 品牌列表（首页卡片）
- `GET /api/brands/:slug` → 品牌详情（故事、章节、系列）
- `GET /api/brands/:slug/products?collection=desk` → 分类商品

页面组件只依赖上述字段，接口层放在 `src/api/modules/brand.js`，用 `async` 数据替换 `brandProfiles` 即可，无需改动动效逻辑。

---

## 7. 关键文件

| 文件 | 作用 |
| --- | --- |
| `src/views/brand/BrandView.vue` | 页面装配、路由参数、标题、品牌切换刷新 |
| `src/components/brand/BrandHero.vue` | 首屏视频 + 品牌故事 |
| `src/components/brand/BrandNav.vue` | 吸顶分类导航 / scrollspy / 进度条 |
| `src/components/brand/BrandManifesto.vue` | 滚动点亮宣言 |
| `src/components/brand/BrandChapters.vue` | 粘性章节 + 视差大图 |
| `src/components/brand/BrandGallery.vue` | 横向钉住画廊 |
| `src/components/brand/BrandCollections.vue` | 商品分类与商品卡 |
| `src/components/brand/BrandQuote.vue` | 左引言 + 右海报 |
| `src/components/brand/BrandNext.vue` | 下一品牌 / 品牌切换 |
| `src/composables/useScrollScene.js` | 所有滚动场景（入场 / 视差 / 点亮 / 横向） |
| `src/styles/brand.scss` | 品牌页视觉系统与动效样式 |
| `src/data/brands.js` | 品牌内容数据 |
| `scripts/generate-brand-films.ps1` | 品牌短片与海报生成 |
