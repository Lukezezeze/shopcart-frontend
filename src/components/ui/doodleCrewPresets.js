/**
 * Doodle Crew Footer · 默认内容
 *
 * 放在 .vue 外面是因为 defineProps 的默认值会被提升到模块作用域，
 * 引用 <script setup> 里的局部变量会直接编译失败；这里的内容也方便别的页面复用。
 */

export const PRESETS = {
  auto: {
    background: 'var(--color-background, #ffffff)',
    ink: 'var(--color-foreground, #0d0d0d)',
    accent: '#ff6b2c'
  },
  paper: { background: '#ffffff', ink: '#0d0d0d', accent: '#ff6b2c' },
  night: { background: '#0e0e10', ink: '#f4f1ea', accent: '#ff8a3d' },
  riso: { background: '#f4f2ff', ink: '#2433c9', accent: '#ff4f8b' },
  sunny: { background: '#ffd94a', ink: '#141414', accent: '#e8402a' }
}

export const DEFAULT_CREW = [
  { kind: 'yeti', letter: 0, seat: 'front', offset: -0.32, name: '布鲁诺', says: '饿了。有零食吗？' },
  { kind: 'bird', letter: 1, seat: 'top', offset: 0.02, sink: 0.04, name: '皮普', says: '快看，我又上榜了！' },
  { kind: 'mushroom', letter: 2, seat: 'front', offset: 0.12, scale: 0.95, name: '莫雷尔', says: '我可是个有趣的人。' },
  { kind: 'kid', letter: 3, seat: 'top', offset: -0.1, sink: 0.17, name: '朱诺', says: '上面视野最好，快上来。' },
  { kind: 'ghost', letter: 2, seat: 'behind', offset: 0.36, name: '布布', says: '嘘——我就看看，不买。' },
  { kind: 'cat', letter: 3, seat: 'front', offset: 0.44, flip: true, name: '帕奇', says: '喵。这份榜单不错。' }
]

export const DEFAULT_COLUMNS = [
  {
    title: '榜单',
    links: [
      { label: '实时热销', to: '/trending' },
      { label: '24 小时涨幅', to: '/trending' },
      { label: '新品上榜', to: '/new-arrivals' },
      { label: '历史名次', to: '/trending' }
    ]
  },
  {
    title: '逛逛',
    links: [
      { label: '全部商品', to: '/products' },
      { label: '限时特惠', to: '/products' },
      { label: '精选品牌', to: '/brand' },
      { label: '新品上市', to: '/new-arrivals' }
    ]
  },
  {
    title: '服务',
    links: [
      { label: '我的订单', to: '/account' },
      { label: '配送与自提', to: '/account' },
      { label: '退换货政策', href: '#' },
      { label: '联系客服', href: '#' }
    ]
  }
]

export const DEFAULT_ACTIONS = [
  { label: '看完整榜单', href: '#tr-board', icon: 'sandwich', variant: 'outline' },
  { label: '挑一件带走', to: '/products', icon: 'bolt', variant: 'solid' }
]

export const DEFAULT_DOODLES = ['flame', 'sandwich', 'star', 'flame', 'heart', 'sandwich', 'bolt', 'sparkle']

export const FONT_SIZE = 200
export const DEFAULT_FONT =
  '"Arial Black", "Inter Display", Inter, "Helvetica Neue", Helvetica, Arial, "PingFang SC", "Microsoft YaHei", sans-serif'
export const DEFAULT_SERIF =
  '"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, "Songti SC", serif'
