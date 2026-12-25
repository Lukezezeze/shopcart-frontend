import { products } from './shop'

/**
 * 新品上市（New Arrivals）
 * ------------------------------------------------------------------
 * 页面只消费这里整理好的字段；productId 对应 src/data/shop.js 里的商品，
 * 接入后端后把这份数据换成接口返回即可。
 *
 * releaseAt 用于发售倒计时，releaseLabel 用于版式上的日期标签。
 */
const editorial = [
  {
    productId: 'airpods-max',
    displayName: 'AirPods Max',
    kicker: 'APPLE / AUDIO',
    tagline: '把安静，戴在头上。',
    description:
      '主动降噪、空间音频与 20 小时续航。铝合金耳罩和记忆棉耳垫，把每一次聆听都变成私人现场。',
    releaseAt: '2026-10-23T10:00:00+08:00',
    releaseLabel: '10.23 / FRI / 10:00',
    price: 559,
    badge: 'FIRST LOOK',
    colorName: 'Coral',
    imageCaption: 'CORAL / 2026',
    imagePosition: '50% 52%',
    specs: [
      { label: '驱动单元', value: '40mm 动圈' },
      { label: '续航', value: '20 小时' },
      { label: '降噪', value: '主动降噪' }
    ]
  },
  {
    productId: 'macbook-pro-13',
    displayName: 'MacBook Pro 13″',
    kicker: 'APPLE / COMPUTE',
    tagline: '轻，但什么都装得下。',
    description:
      'M2 芯片带来 8 核 CPU 与 10 核 GPU。安静、冷静、随时展开工作，把一整套桌面装进背包。',
    releaseAt: '2026-10-30T10:00:00+08:00',
    releaseLabel: '10.30 / FRI / 10:00',
    price: 1099,
    badge: 'NEW CHIP',
    colorName: 'Lavender',
    imageCaption: 'LAVENDER / 2026',
    imagePosition: '50% 52%',
    specs: [
      { label: '芯片', value: 'Apple M2' },
      { label: '内存', value: '8GB 统一内存' },
      { label: '续航', value: '最长 20 小时' }
    ]
  },
  {
    productId: 'laptop-sleeve-terracotta',
    displayName: 'Laptop Sleeve MacBook',
    kicker: 'SHOPCART / CARRY',
    tagline: '给电脑一件会旧得好看的外套。',
    description:
      '再生帆布与防水内衬，越用越贴合。通勤、出差、去咖啡馆，它替你收好所有细碎的东西。',
    releaseAt: '2026-11-06T10:00:00+08:00',
    releaseLabel: '11.06 / FRI / 10:00',
    price: 59,
    badge: 'NEW COLOR',
    colorName: 'Terracotta',
    imageCaption: 'TERRACOTTA / 2026',
    imagePosition: '50% 55%',
    specs: [
      { label: '材质', value: '再生帆布' },
      { label: '内衬', value: '防水织物' },
      { label: '适配', value: '14 英寸' }
    ]
  },
  {
    productId: 'flower-laptop-sleeve',
    displayName: 'Flower Laptop Sleeve',
    kicker: 'SHOPCART / SPECIAL',
    tagline: '把春天，装进包里。',
    description:
      '磁吸翻盖与多角度支撑，开合之间像翻开一本植物图鉴。限量花色，每只的纹路都不完全相同。',
    releaseAt: '2026-11-13T10:00:00+08:00',
    releaseLabel: '11.13 / FRI / 10:00',
    price: 39,
    badge: 'LIMITED',
    colorName: 'Floral',
    imageCaption: 'FLORAL / 2026',
    imagePosition: '50% 50%',
    specs: [
      { label: '尺寸', value: '15 × 10 in' },
      { label: '结构', value: '磁吸翻盖' },
      { label: '表面', value: '防泼水' }
    ]
  }
]

const byId = (id) => products.find((product) => product.id === id)

export const newArrivals = editorial
  .map((item) => {
    const product = byId(item.productId)
    if (!product) return null

    return {
      ...product,
      ...item,
      id: product.id,
      name: product.name,
      image: product.image,
      colors: product.colors || []
    }
  })
  .filter(Boolean)

export const newArrivalCount = newArrivals.length

/**
 * 首屏图片甬道用的图片。
 * ------------------------------------------------------------------
 * 新增 / 更换新品时只需要改上面的 editorial：这里会自动取每件新品的
 * 主图，顺序与折页一致。想单独换首屏图，在对应条目里加 `heroImage`，
 * 或直接替换返回项里的 `src` 即可。
 */
export const newArrivalHeroImages = newArrivals.map((item) => ({
  src: item.heroImage || item.image,
  alt: `${item.displayName || item.name} 新品图`
}))
