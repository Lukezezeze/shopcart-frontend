/**
 * 热销榜单演示数据
 *
 * 参考 StockX Trending 的信息结构（排名 / 成交价 / 涨跌 / 评分 / 走势）
 * 叠加 Billboard 的名次播报逻辑（名次 + 升降幅度 + 在榜时长）。
 *
 * 后端接入后，可直接替换为 src/api/modules/product.js 中的榜单接口，
 * 字段保持：rank / delta / price / change24h / rating / reviews / sold7d / spark。
 */

/** 榜单维度：前端只做排序，不做二次请求，切 tab 有 FLIP 位移动画 */
export const trendTabs = [
  { key: 'heat', label: '综合热度', en: 'OVERALL', hint: '热度指数' },
  { key: 'sold7d', label: '近 7 日销量', en: 'SALES', hint: '件' },
  { key: 'change24h', label: '24h 涨幅', en: 'MOMENTUM', hint: '%' },
  { key: 'rating', label: '口碑评分', en: 'RATING', hint: '分' },
  { key: 'releasedAt', label: '新品上架', en: 'NEW', hint: '上架' }
]

/**
 * 榜单商品
 * heat        综合热度指数（0-100）
 * sold7d      近 7 日成交量
 * change24h   24 小时价格涨跌幅（%）
 * rating      评分（5 分制）
 * reviews     评价数
 * spark       近 7 日成交均价，用于走势图
 * releasedAt  上架时间（"新品"维度排序）
 * status      角标：restock 补货 / low 库存紧张 / new 新上榜
 * weeks       在榜周数（Billboard 式信息）
 */
export const trendingItems = [
  {
    key: 'airpods-max-red',
    id: 'airpods-max',
    name: 'AirPods Max',
    colorway: 'Red',
    brand: 'Apple',
    price: 599,
    change24h: 18.9,
    heat: 96.4,
    sold7d: 412,
    rating: 4.9,
    reviews: 2041,
    weeks: 6,
    stock: 4,
    status: 'restock',
    releasedAt: '2026-09-28',
    image: '/images/airpods-max-red.png',
    spark: [505, 528, 512, 546, 559, 574, 588, 599]
  },
  {
    key: 'homepod-mini',
    id: 'homepod-mini',
    name: 'HomePod mini',
    colorway: 'Yellow',
    brand: 'Apple',
    price: 59,
    change24h: 6.8,
    heat: 94.1,
    sold7d: 502,
    rating: 4.4,
    reviews: 764,
    weeks: 11,
    stock: 18,
    status: null,
    releasedAt: '2026-08-14',
    image: '/images/homepod-mini.jpg',
    spark: [55, 57, 54, 56, 58, 57, 58, 59]
  },
  {
    key: 'supreme-water-bottle',
    id: 'supreme-water-bottle',
    name: 'Supreme Water Bottle',
    colorway: 'Red',
    brand: 'Supreme',
    price: 19,
    change24h: -8.3,
    heat: 91.7,
    sold7d: 738,
    rating: 4.2,
    reviews: 431,
    weeks: 14,
    stock: 24,
    status: null,
    releasedAt: '2026-07-02',
    image: '/images/supreme-water-bottle.jpg',
    spark: [22, 21.4, 21.8, 20.6, 20.1, 19.7, 19.2, 19]
  },
  {
    key: 'airpods-max',
    id: 'airpods-max',
    name: 'AirPods Max',
    colorway: 'Coral',
    brand: 'Apple',
    price: 559,
    change24h: 12.4,
    heat: 89.2,
    sold7d: 326,
    rating: 4.8,
    reviews: 1284,
    weeks: 9,
    stock: 6,
    status: 'low',
    releasedAt: '2026-09-12',
    image: '/images/airpods-max.jpg',
    spark: [520, 508, 516, 538, 531, 544, 551, 559]
  },
  {
    key: 'ipad-mini',
    id: 'ipad-mini',
    name: 'iPad Mini',
    colorway: 'Space Gray',
    brand: 'Apple',
    price: 539,
    change24h: -2.6,
    heat: 86.5,
    sold7d: 288,
    rating: 4.6,
    reviews: 1103,
    weeks: 8,
    stock: 8,
    status: null,
    releasedAt: '2026-06-20',
    image: '/images/ipad-mini.jpg',
    spark: [560, 549, 553, 546, 541, 538, 541, 539]
  },
  {
    key: 'laptop-sleeve-green',
    id: 'laptop-sleeve-green',
    name: 'Laptop Sleeve',
    colorway: 'Green',
    brand: 'Shopcart Studio',
    price: 59,
    change24h: 1.9,
    heat: 80.3,
    sold7d: 219,
    rating: 4.5,
    reviews: 121,
    weeks: 4,
    stock: 16,
    status: null,
    releasedAt: '2026-05-08',
    image: '/images/laptop-sleeve-green.jpg',
    spark: [58, 58.6, 57.2, 58.1, 58.8, 58.4, 58.9, 59]
  },
  {
    key: 'laptop-sleeve-terracotta',
    id: 'laptop-sleeve-terracotta',
    name: 'Laptop Sleeve',
    colorway: 'Terracotta',
    brand: 'Shopcart Studio',
    price: 59,
    change24h: 0.8,
    heat: 76.8,
    sold7d: 187,
    rating: 4.5,
    reviews: 98,
    weeks: 3,
    stock: 14,
    status: 'new',
    releasedAt: '2026-04-19',
    image: '/images/laptop-sleeve-terracotta.jpg',
    spark: [58, 58.2, 58.9, 58.4, 58.7, 59, 58.8, 59]
  },
  {
    key: 'macbook-pro-13',
    id: 'macbook-pro-13',
    name: 'MacBook Pro 13"',
    colorway: 'Lavender',
    brand: 'Apple',
    price: 1099,
    change24h: 3.1,
    heat: 74.2,
    sold7d: 164,
    rating: 4.7,
    reviews: 862,
    weeks: 12,
    stock: 6,
    status: null,
    releasedAt: '2026-03-30',
    image: '/images/macbook-pro-13.jpg',
    spark: [1052, 1061, 1068, 1063, 1081, 1089, 1094, 1099]
  },
  {
    key: 'flower-laptop-sleeve',
    id: 'flower-laptop-sleeve',
    name: 'Flower Laptop Sleeve',
    colorway: 'Floral',
    brand: 'Shopcart Studio',
    price: 39,
    change24h: -4.1,
    heat: 70.1,
    sold7d: 143,
    rating: 4.3,
    reviews: 156,
    weeks: 5,
    stock: 9,
    status: null,
    releasedAt: '2026-02-11',
    image: '/images/flower-laptop-sleeve.jpg',
    spark: [42, 41.2, 41.6, 40.3, 40.6, 39.6, 39.2, 39]
  },
  {
    key: 'ipad-mini-purple',
    id: 'ipad-mini',
    name: 'iPad Mini',
    colorway: 'Purple',
    brand: 'Apple',
    price: 559,
    change24h: 9.6,
    heat: 66.9,
    sold7d: 96,
    rating: 4.8,
    reviews: 512,
    weeks: 2,
    stock: 5,
    status: 'new',
    releasedAt: '2026-09-30',
    image: '/images/ipad-mini.jpg',
    spark: [520, 526, 533, 541, 547, 552, 556, 559]
  }
]

/**
 * 上一期榜单名次（人为快照）
 * 升降幅度 = prevRank - 当前名次，正数为上升、负数为下降。
 * 接入后端后改由接口返回上一期快照。
 */
const previousRanks = {
  'airpods-max-red': 4,
  'homepod-mini': 1,
  'supreme-water-bottle': 2,
  'airpods-max': 7,
  'ipad-mini': 3,
  'laptop-sleeve-green': 8,
  'laptop-sleeve-terracotta': 5,
  'macbook-pro-13': 6,
  'flower-laptop-sleeve': 10,
  'ipad-mini-purple': 11
}

export const itemsWithBaseline = trendingItems.map((item) => ({
  ...item,
  prevRank: previousRanks[item.key] ?? trendingItems.length
}))

/** 榜单整体行情摘要（Hero 数字条） */
export const marketSummary = [
  { key: 'volume', label: '24 小时成交额', value: 286400, prefix: '¥', suffix: '', decimals: 0 },
  { key: 'listings', label: '在榜商品', value: 10, prefix: '', suffix: ' 款', decimals: 0 },
  { key: 'rising', label: '上涨占比', value: 70, prefix: '', suffix: '%', decimals: 0 },
  { key: 'rating', label: '平均评分', value: 4.6, prefix: '', suffix: '', decimals: 1 }
]

/** 24h 涨幅前三（Hero 右侧涨幅榜） */
export const mostActive = [...trendingItems]
  .sort((a, b) => b.change24h - a.change24h)
  .slice(0, 3)

/** 跑马灯文案 */
export const tickerWords = [
  '实时榜单',
  '名次每分钟更新',
  '价格随市场浮动',
  '前十热销',
  '评分与销量双维度',
  '24 小时实时行情'
]
