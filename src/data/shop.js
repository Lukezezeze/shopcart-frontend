/**
 * 商城演示数据
 * 后端接入后，这些数据将由 src/api/modules/product.js 中的接口替代。
 */

const swatch = (name, value, filter = 'none') => ({ name, value, filter })

export const products = [
  {
    id: 'laptop-sleeve-green',
    name: 'Laptop sleeve MacBook',
    price: 59,
    description: '有机纯棉材质，环保认证防刮减震内衬',
    descriptionEn: 'Organic cotton sleeve with a soft, protective interior for everyday carry.',
    image: '/images/laptop-sleeve-green.jpg',
    rating: 4.5,
    reviews: 121,
    stock: 16,
    categories: ['furniture', 'fashion', 'education'],
    colors: [
      swatch('Green', '#4f6b58'),
      swatch('Sand', '#c7a07a', 'hue-rotate(-35deg) saturate(0.7)'),
      swatch('Black', '#2f3237', 'grayscale(1) brightness(0.55)'),
      swatch('Blue', '#3c556b', 'hue-rotate(185deg) saturate(0.8)')
    ]
  },
  {
    id: 'airpods-max',
    name: 'AirPods Max',
    price: 559,
    description: '高保真沉浸式音质，主动降噪与空间音频',
    descriptionEn:
      'A perfect balance of exhilarating high-fidelity audio and the effortless magic of AirPods.',
    image: '/images/airpods-max.jpg',
    detailImage: '/images/airpods-max-red.png',
    rating: 4.5,
    reviews: 121,
    stock: 12,
    categories: ['gadgets', 'fitness'],
    brand: 'Apple',
    modelName: 'AirPods Max Wireless Headphones',
    releaseDate: 'December 2020',
    modelNumber: 'AirPods Max',
    headphoneType: 'Over-Ear',
    connectivity: 'Wireless',
    colors: [
      swatch('Coral', '#e2686f'),
      swatch('Black', '#2f3237', 'grayscale(1) brightness(0.55)'),
      swatch('Green', '#a9c4b1', 'hue-rotate(95deg) saturate(0.75)'),
      swatch('Silver', '#d9dce0', 'grayscale(1) brightness(1.05)'),
      swatch('Blue', '#334e6f', 'hue-rotate(205deg) saturate(0.9)')
    ],
    techSpecs: [
      { label: 'Microphone', value: 'Yes' },
      { label: 'Driver Type', value: 'Dynamic' },
      { label: 'Driver Size (mm)', value: '40' },
      { label: 'Number of Drivers', value: '1' },
      { label: 'Water Resistant', value: 'No' },
      { label: 'Weight (g)', value: '385.00' },
      { label: 'Battery Life (Hrs)', value: '20' }
    ]
  },
  {
    id: 'flower-laptop-sleeve',
    name: 'Flower Laptop Sleeve',
    price: 39,
    description: '15 x 10 英寸，磁吸翻盖多角度支撑',
    descriptionEn: 'A floral laptop sleeve with a magnetic flap and multi-angle support.',
    image: '/images/flower-laptop-sleeve.jpg',
    rating: 4.5,
    reviews: 121,
    stock: 9,
    categories: ['fashion'],
    colors: [
      swatch('Floral', '#d9a7c7'),
      swatch('Blush', '#e6b7a4', 'hue-rotate(-25deg)'),
      swatch('Slate', '#7c8796', 'grayscale(1) brightness(0.9)'),
      swatch('Violet', '#8a6a9e', 'hue-rotate(35deg) saturate(0.8)')
    ]
  },
  {
    id: 'supreme-water-bottle',
    name: 'Supreme Water Bottle',
    price: 19,
    description: '食品级安全材质，防漏便携耐磨耐温',
    descriptionEn: 'Food-grade stainless steel bottle, leak-proof and built for everyday use.',
    image: '/images/supreme-water-bottle.jpg',
    rating: 4.5,
    reviews: 121,
    stock: 24,
    categories: ['sneakers', 'fitness'],
    colors: [
      swatch('Red', '#d93a3a'),
      swatch('Black', '#2f3237', 'grayscale(1) brightness(0.55)'),
      swatch('Blue', '#334e6f', 'hue-rotate(205deg) saturate(0.9)'),
      swatch('Silver', '#d9dce0', 'grayscale(1) brightness(1.05)')
    ]
  },
  {
    id: 'laptop-sleeve-terracotta',
    name: 'Laptop sleeve MacBook',
    price: 59,
    description: '再生帆布与防水内衬，通勤电脑包',
    descriptionEn: 'Recycled canvas laptop sleeve with a water-repellent lining.',
    image: '/images/laptop-sleeve-terracotta.jpg',
    rating: 4.5,
    reviews: 121,
    stock: 14,
    categories: ['furniture', 'fashion'],
    colors: [
      swatch('Terracotta', '#b36a4a'),
      swatch('Black', '#2f3237', 'grayscale(1) brightness(0.55)'),
      swatch('Sand', '#c7a07a', 'hue-rotate(-20deg) saturate(0.7)'),
      swatch('Olive', '#6b7250', 'hue-rotate(-70deg) saturate(0.7)')
    ]
  },
  {
    id: 'macbook-pro-13',
    name: 'Macbook pro 13"',
    price: 1099,
    description: 'Apple M2 芯片，8 核 CPU 与 10 核 GPU',
    descriptionEn: 'Apple M2 chip with an 8-core CPU and 10-core GPU.',
    image: '/images/macbook-pro-13.jpg',
    rating: 4.5,
    reviews: 121,
    stock: 6,
    categories: ['gadgets', 'education'],
    colors: [
      swatch('Lavender', '#a78bc9'),
      swatch('Space Gray', '#6b7280', 'grayscale(1) brightness(0.8)'),
      swatch('Silver', '#d9dce0', 'grayscale(1) brightness(1.1)'),
      swatch('Blue', '#334e6f', 'hue-rotate(170deg) saturate(0.8)')
    ]
  },
  {
    id: 'homepod-mini',
    name: 'HomePod mini',
    price: 59,
    description: '全向发声震撼声场，智能家居中枢控制',
    descriptionEn: 'Room-filling sound and an intelligent assistant for your home.',
    image: '/images/homepod-mini.jpg',
    rating: 4.5,
    reviews: 121,
    stock: 18,
    categories: ['gadgets', 'furniture'],
    colors: [
      swatch('White', '#f2f3f5'),
      swatch('Space Gray', '#6b7280', 'grayscale(1) brightness(0.75)'),
      swatch('Blue', '#4d6a86', 'hue-rotate(190deg) saturate(0.8)'),
      swatch('Yellow', '#e6c56b', 'hue-rotate(40deg) saturate(0.8)')
    ]
  },
  {
    id: 'ipad-mini',
    name: 'Ipad Mini',
    price: 539,
    description: '全面屏轻巧设计，强悍芯片支持手写笔',
    descriptionEn: 'Mega power. Mini sized. Liquid Retina display.',
    image: '/images/ipad-mini.jpg',
    rating: 4.5,
    reviews: 121,
    stock: 8,
    categories: ['gadgets', 'education'],
    colors: [
      swatch('Purple', '#a78bc9'),
      swatch('Space Gray', '#6b7280', 'grayscale(1) brightness(0.75)'),
      swatch('Silver', '#d9dce0', 'grayscale(1) brightness(1.1)'),
      swatch('Blue', '#334e6f', 'hue-rotate(185deg) saturate(0.8)')
    ]
  }
]

export const categories = [
  { slug: 'all', en: 'All', zh: '全部' },
  { slug: 'gadgets', en: 'Gadgets', zh: '数码科技' },
  { slug: 'fashion', en: 'Fashion', zh: '时尚包袋' },
  { slug: 'toys', en: 'Toys', zh: '母婴玩具' },
  { slug: 'education', en: 'Education', zh: '精选图书' },
  { slug: 'beauty', en: 'Beauty', zh: '美妆个护' },
  { slug: 'fitness', en: 'Fitness', zh: '运动健身' },
  { slug: 'furniture', en: 'Furniture', zh: '家具家居' },
  { slug: 'sneakers', en: 'Sneakers', zh: '潮流球鞋' }
]

/** 首页「热门分类精选」六张卡片 */
export const featuredCategories = [
  {
    slug: 'furniture',
    label: '家具家居',
    image: '/images/laptop-sleeve-green.jpg',
    imageClass: 'object-cover',
    bgClass: 'bg-[#eaf3ee]'
  },
  {
    slug: 'fashion',
    label: '时尚包袋',
    image: '/images/flower-laptop-sleeve.jpg',
    imageClass: 'object-cover',
    bgClass: 'bg-[#f7efe5]'
  },
  {
    slug: 'education',
    label: '精选图书',
    image: '/images/ipad-mini.jpg',
    imageClass: 'object-cover',
    bgClass: 'bg-[#fbeeed]'
  },
  {
    slug: 'gadgets',
    label: '数码科技',
    image: '/images/airpods-max.jpg',
    imageClass: 'object-cover',
    bgClass: 'bg-[#e8f2ee]'
  },
  {
    slug: 'sneakers',
    label: '潮流球鞋',
    image: '/images/supreme-water-bottle.jpg',
    imageClass: 'object-cover',
    bgClass: 'bg-[#f2ecf8]'
  },
  {
    slug: 'fashion',
    label: '出行箱包',
    image: '/images/laptop-sleeve-terracotta.jpg',
    imageClass: 'object-cover',
    bgClass: 'bg-[#fbeee2]'
  }
]

export const heroSlides = [
  {
    badge: '2024 春季品质精选季',
    line1: '品质生活，',
    line2: '一站式购物百货。',
    description: '购物是一种放松身心的高品质享受，在这里探索全球设计良品与生活好物。'
  },
  {
    badge: '全球设计师严选',
    line1: '全球好物，',
    line2: '触手可及。',
    description: '从家居到数码，从穿搭到出行，精选供应链与权威质检为每一次下单保驾护航。'
  },
  {
    badge: '会员专享权益',
    line1: '闪电结算，',
    line2: '安心每一单。',
    description: '端到端数据加密与极速物流，让品质生活更简单、更安心。',
    image: '/images/home-hero.png'
  }
]

export const promos = [
  {
    value: '¥100',
    desc: '探索精选现代客厅家具与高品质软装家饰',
    accent: 'text-[#d28b17]',
    card: 'bg-[#faeedd] border-amber-100',
    imageBg: 'bg-amber-100',
    image: '/images/laptop-sleeve-green.jpg',
    imageClass: 'object-contain p-4 mix-blend-multiply'
  },
  {
    value: '¥29',
    desc: '探索畅销精装书籍、杂志与美学文创用品',
    accent: 'text-[#b82d3e]',
    card: 'bg-[#fde9eb] border-rose-100',
    imageBg: 'bg-rose-100',
    image: '/images/ipad-mini.jpg',
    imageClass: 'object-contain p-4 mix-blend-multiply'
  },
  {
    value: '¥67',
    desc: '探索本季潮流风尚穿搭与精致配饰系列',
    accent: 'text-[#9c6130]',
    card: 'bg-[#f4ebe1] border-stone-200',
    imageBg: 'bg-stone-100',
    image: '/images/flower-laptop-sleeve.jpg',
    imageClass: 'object-contain p-4 mix-blend-multiply'
  },
  {
    value: '¥59',
    desc: '探索开学季学生背包与多功能校园装备',
    accent: 'text-[#006e52]',
    card: 'bg-[#e0f6ee] border-teal-100',
    imageBg: 'bg-teal-100',
    image: '/images/laptop-sleeve-terracotta.jpg',
    imageClass: 'object-contain p-4 mix-blend-multiply'
  }
]

const byId = (id) => products.find((product) => product.id === id)

/** 今日超值特惠（横向滚动） */
export const dealProducts = [
  byId('homepod-mini'),
  byId('airpods-max'),
  byId('laptop-sleeve-terracotta'),
  byId('supreme-water-bottle'),
  byId('flower-laptop-sleeve'),
  byId('ipad-mini'),
  byId('macbook-pro-13'),
  byId('laptop-sleeve-green')
]

/** 每周爆款推荐 */
export const weeklyProducts = [
  byId('laptop-sleeve-terracotta'),
  byId('airpods-max'),
  byId('ipad-mini'),
  byId('homepod-mini'),
  byId('flower-laptop-sleeve')
]
