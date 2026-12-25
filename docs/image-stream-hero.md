# 图片甬道 / ImageStreamHero

> 两条镜像的图片轨道从屏幕深处驶向观众，透视投影同时完成放大和横向展开。
> 这个仓库里它是 **React 版 `image-stream-hero.tsx` 的 Vue 3 移植**，路径：
> `src/components/ui/ImageStreamHero.vue`。

## 为什么是这个路径

- 本项目是 **Vue 3 + Vite + Tailwind CSS 3 + JavaScript**，没有 React、shadcn 或 TypeScript 构建链，因此没有直接放入 `.tsx` 文件。
- 本仓库的组件默认目录是 `src/components`，可复用 UI 放在 `src/components/ui`（已有 `DoodleLink.vue` 等）；样式默认目录是 `src/styles`，由 `src/main.js` 统一引入。
- `@` 别名指向 `src/`（见 `vite.config.js`），所以组件用 `@/components/ui/ImageStreamHero.vue` 引入。
- 不要放到仓库根的 `components/ui`：Tailwind 的 `content` 只扫描 `./src/**/*.{vue,js}`，而且根目录不在 `@` 别名里，样式和导入都会失效。

## 用法

```vue
<script setup>
import ImageStreamHero from '@/components/ui/ImageStreamHero.vue'

const images = [
  { src: '/images/airpods-max.jpg', alt: 'AirPods Max' },
  { src: '/images/macbook-pro-13.jpg', alt: 'MacBook Pro 13' }
]
</script>

<template>
  <div class="relative h-[560px] overflow-hidden bg-white">
    <ImageStreamHero :images="images" :cards="9" :speed="18" :axis="55" />
  </div>
</template>
```

容器必须有明确高度；组件只负责画出甬道。甬道本身是 `aria-hidden` 的装饰层，`pointer-events: none`，不会挡住上面的文字和按钮。

## Props

| Prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `images` | `{ src, alt? }[]` | `[]` | 循环铺到两条轨道上的图片；两条轨道共用同一组，形成镜像 |
| `cards` | `number` | `9` | 每条轨道的卡片数。越大越密，不是越快 |
| `speed` | `number` | `18` | 一张卡走完整条甬道的秒数 |
| `axis` | `number` | `55` | 甬道轴线在容器高度上的百分比，页面里用 `52` |
| `path` | `object` | `{}` | 覆盖任意几何参数，合并到默认值上 |

`path` 可覆盖的字段：

| 字段 | 默认 | 说明 |
| --- | --- | --- |
| `perspective` | `30` | 透视强度，越小视角越广、冲刺感越强 |
| `cardWidth` / `cardHeight` | `18` / `25` | 卡片世界尺寸（cqw），比例决定卡片形状 |
| `cardRadius` | `0.7` | 卡片圆角（cqw） |
| `birthHeight` | `2.6` | 卡片出生时的屏幕高度（cqw） |
| `exitHeight` | `46` | 卡片离开画面时的屏幕高度（cqw） |
| `railBirth` | `-11` | 出生时的横向偏移；负值让新卡从轴线另一侧出现，堵住中心的洞 |
| `railExit` | `44` | 轨道打开后的横向偏移 |
| `fan` | `3.3` | 轨道前段打开的速度，`>1` 表示先开、后收 |
| `turnBirth` / `turnExit` | `6` / `28` | 出生 / 离开时的 Y 轴旋转角度 |
| `stops` | `24` | 采样路径的关键帧数量 |

## CSS 变量

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `--ish-collapse` | `0` | 收起进度 0 → 1；`scale` 缩向轴线、同时淡出。新品页把它接到 `--new-fold` |
| `--ish-scale` | `1` | 整体放大甬道；新品页桌面端用 `1.18`，`< 640px` 用 `1.45` |
| `--ish-axis` | 来自 `axis` prop | 缩放原点与透视原点；由组件内联写入，一般不用改 |

## 调参提示

这三个参数互相牵制，改之前先看要解决的是哪种瑕疵：

- **近端卡片撕开**：相邻卡片要始终保持重叠。提高 `exitHeight`、减少 `cards`、把 `railExit` 往里收，都会让丝带靠近边缘时出现可见的裂缝。
- **轨道太直**：`fan` 越大，轨道越早打开、后段越平；平行轨道投出来是没有弯折的直锥。
- **中心闪洞**：`railBirth` 必须为负，让新卡从轴线另一侧出生并扫回来，否则每轮循环中心都会空一下。

## 动效降级

组件在 `prefers-reduced-motion: reduce` 下把轨道动画 `animation-play-state: paused`。每张卡都靠负延迟停在半途，所以暂停后是一帧完整的静止甬道，而不是全部塌回中心。首屏的收起位移由页面侧的 CSS 媒体查询关闭。

## 与 React 原版的对应关系

| React | Vue |
| --- | --- |
| `ImageStreamHero({ images, cards, speed, axis, path, children, className, ...props })` | `ImageStreamHero.vue` 的 props + 默认插槽 |
| `React.useId()` | `useId()`（Vue 3.5+） |
| `<style>{css}</style>` | `onMounted` 时把 `@keyframes` 插入 `document.head`，卸载时移除 |
| `className={cn(...)}` | 组件根节点透传 `class` / `style` |
| `containerType: inline-size` | 相同 |

## 如果要在 React / shadcn 项目里用原版

本仓库没有 React 构建链，所以下面是另起一个 React 项目时的最短路径（需要 Node 18+）：

```bash
npm create vite@latest shopcart-react -- --template react-ts
cd shopcart-react
npm install
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
npx shadcn@latest init
```

`npx shadcn@latest init` 会生成 `components.json`、`components/ui`、`lib/utils.ts` 和 Tailwind 配置，并写入 `@/*` 别名。然后把原版 `image-stream-hero.tsx` 放到 `components/ui/image-stream-hero.tsx`、demo 放到 `app/page.tsx`（或 Vite 的 `src/App.tsx`）即可；`cn` 来自 `@/lib/utils`。图标若用到 `lucide-react`，执行 `npm install lucide-react`。

> 本仓库的对应位置是 `src/components/ui`，角色与 shadcn 的 `components/ui` 一致；只是构建链是 Vue，所以文件是 `.vue`。
