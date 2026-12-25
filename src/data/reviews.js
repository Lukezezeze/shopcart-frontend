/**
 * 商品评价演示数据
 * 后端接入后，这些数据将由 src/api/modules/review.js 中的接口替代。
 */

const AVATAR_TONES = ['rose', 'amber', 'emerald', 'sky', 'violet', 'slate']

const pad = (value) => String(value).padStart(2, '0')

function addDays(isoDate, days) {
  const date = new Date(`${isoDate}T00:00:00`)
  date.setDate(date.getDate() + days)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function toneAt(index) {
  return AVATAR_TONES[index % AVATAR_TONES.length]
}

/** AirPods Max 的评价为手工撰写，用于展示完整的长评价与配图。 */
export const airpodsReviews = [
  {
    id: 'airpods-max-r1',
    author: '林知夏',
    tone: 'rose',
    rating: 5,
    date: '2026-10-18',
    title: '降噪一开，世界真的安静了',
    content:
      '每天要坐一小时地铁，以前戴入耳式总觉得降噪差一口气。AirPods Max 戴上的一瞬间，车厢的轰鸣像被人关掉了，只剩很轻的底噪。\n\n音质比我预期的更耐听，人声不刺、低频有量但不轰。头梁的网面比想象中透气，戴两小时也没有压头的感觉。',
    variant: '珊瑚色',
    verified: true,
    helpful: 68,
    tags: ['降噪', '通勤'],
    photos: ['/images/airpods-max.jpg']
  },
  {
    id: 'airpods-max-r2',
    author: '周予安',
    tone: 'slate',
    rating: 5,
    date: '2026-10-06',
    title: '戴眼镜也能戴一整天',
    content:
      '戴眼镜的人真的可以放心入。耳罩的软垫把镜腿包住，压力被分散到耳周，连续戴一下午写代码也不会太阳穴疼。\n\n重量 385g 看数字不轻，但头梁分担得不错，比某些 280g 的耳机更舒服。',
    variant: '黑色',
    verified: true,
    helpful: 45,
    tags: ['佩戴', '舒适'],
    photos: []
  },
  {
    id: 'airpods-max-r3',
    author: '苏禾',
    tone: 'amber',
    rating: 4,
    date: '2026-09-27',
    title: '音质没得挑，收纳包太占地方',
    content:
      '音质在这个价位属于第一梯队，听女声和弦乐很细腻。空间音频在 Apple Music 里效果明显，转头时声场会跟着移动。\n\n扣一星是因为随附的收纳包又大又硬，通勤包里基本塞不下，出门只能直接挂脖子上。',
    variant: '银色',
    verified: true,
    helpful: 37,
    tags: ['音质', '收纳'],
    photos: []
  },
  {
    id: 'airpods-max-r4',
    author: '陈墨',
    tone: 'sky',
    rating: 5,
    date: '2026-09-15',
    title: '空间音频看电影是另一种体验',
    content:
      '用 iPad 看《沙丘》的时候开了空间音频，声音真的像从四周包过来，低音下潜的时候能感觉到耳罩在轻轻震。\n\n续航实测大概 19 小时，每天用三四个小时，一周充一次就够了。',
    variant: '蓝色',
    verified: true,
    helpful: 52,
    tags: ['空间音频', '影音'],
    photos: []
  },
  {
    id: 'airpods-max-r5',
    author: '顾南乔',
    tone: 'emerald',
    rating: 5,
    date: '2026-09-02',
    title: '从 Sony 换过来，没有后悔',
    content:
      '之前用的是 Sony 1000XM4，换过来最大的感受是通透模式自然很多，戴着和人说话不用摘耳机。\n\n降噪两者差距不大，但 AirPods Max 的做工和按键手感明显更好，旋钮调音量的阻尼很舒服。',
    variant: '绿色',
    verified: true,
    helpful: 41,
    tags: ['对比', '降噪'],
    photos: []
  },
  {
    id: 'airpods-max-r6',
    author: '沈屿',
    tone: 'slate',
    rating: 3,
    date: '2026-08-21',
    title: '音质很好，但夏天确实有点闷',
    content:
      '音质没什么可挑的，降噪也是顶级。但夏天在没空调的房间里戴，耳朵会明显出汗，耳罩闷热感比较强。\n\n另外 385g 的重量，戴久了脖子还是会累。南方夏天建议先去店里试戴再决定。',
    variant: '黑色',
    verified: true,
    helpful: 29,
    tags: ['夏天', '重量'],
    photos: []
  },
  {
    id: 'airpods-max-r7',
    author: '许星野',
    tone: 'rose',
    rating: 5,
    date: '2026-08-09',
    title: '长途飞行终于能睡个好觉',
    content:
      '飞机上戴过一次，发动机的嗡嗡声几乎完全消失，落地之后耳朵也没有坐飞机那种闷胀感。\n\n电池很耐用，北京飞深圳两个小时，落地还剩 80% 多。',
    variant: '珊瑚色',
    verified: true,
    helpful: 33,
    tags: ['通勤', '续航'],
    photos: []
  },
  {
    id: 'airpods-max-r8',
    author: '唐可',
    tone: 'violet',
    rating: 5,
    date: '2026-07-30',
    title: '银色实物比官网图更高级',
    content:
      '银色实物比官网图更高级，铝金属的磨砂质感在光下有一点点细腻的反光。\n\n耳罩的网布和头梁的编织很整齐，拿在手里就是一件做工很好的产品。唯一要注意的是浅色耳罩容易沾粉底。',
    variant: '银色',
    verified: true,
    helpful: 22,
    tags: ['颜值', '质感'],
    photos: ['/images/airpods-max.jpg']
  },
  {
    id: 'airpods-max-r9',
    author: '江晚',
    tone: 'sky',
    rating: 5,
    date: '2026-07-18',
    title: '买来送人，拆开的时候他愣住了',
    content:
      '买来送男朋友的生日礼物，拆开的时候他愣了几秒。包装很苹果，配件只有一根线和一个包，但仪式感足够。\n\n他平时打游戏、听摇滚都戴，说定位很清楚，脚步声能听出方向。',
    variant: '蓝色',
    verified: true,
    helpful: 18,
    tags: ['送礼', '包装'],
    photos: []
  },
  {
    id: 'airpods-max-r10',
    author: '陆一鸣',
    tone: 'slate',
    rating: 5,
    date: '2026-07-03',
    title: '和 iPhone、Mac 切换几乎无感',
    content:
      '和 iPhone、Mac 之间切换几乎是无感的，在电脑上暂停，戴上耳机接电话会自动切过去。\n\n开视频会议时对方说收音很清楚，麦克风比笔记本自带的好太多。',
    variant: '黑色',
    verified: true,
    helpful: 26,
    tags: ['生态', '连接'],
    photos: []
  },
  {
    id: 'airpods-max-r11',
    author: '何若',
    tone: 'emerald',
    rating: 5,
    date: '2026-06-22',
    title: '通透模式接近没戴耳机',
    content:
      '通透模式是我用过最接近「没戴耳机」的，办公室同事叫我能直接回应。\n\n降噪开启时耳压感很轻，不像有些耳机戴久了会头晕。',
    variant: '绿色',
    verified: true,
    helpful: 15,
    tags: ['通透模式'],
    photos: []
  },
  {
    id: 'airpods-max-r12',
    author: '温言',
    tone: 'rose',
    rating: 5,
    date: '2026-06-10',
    title: '图书馆学习必备',
    content:
      '考研党在图书馆用了一个月，翻书、咳嗽、椅子挪动的声音都被压得很低，终于能坐得住了。\n\n无线的好处是不用再被线绊到，去接水回来戴上就自动播放。',
    variant: '珊瑚色',
    verified: true,
    helpful: 21,
    tags: ['学习', '图书馆'],
    photos: []
  },
  {
    id: 'airpods-max-r13',
    author: '程屿川',
    tone: 'slate',
    rating: 5,
    date: '2026-05-28',
    title: '做工是苹果一贯的水准',
    content:
      '铝合金耳罩、不锈钢伸缩杆、数码旋钮，每个细节都经得起看。旋钮转起来有清晰的段落感，盲操作也不会误触。\n\n侧面的按钮按下去很干脆，比触控靠谱多了。',
    variant: '黑色',
    verified: true,
    helpful: 19,
    tags: ['做工', '按键'],
    photos: []
  },
  {
    id: 'airpods-max-r14',
    author: '白露',
    tone: 'slate',
    rating: 5,
    date: '2026-05-16',
    title: '第一次用头戴式，回不去了',
    content:
      '第一次买头戴式耳机，本来担心夹头，结果戴上去很稳但不勒。\n\n耳罩把耳朵整个包住，不会压到耳钉，对戴耳饰的人很友好。',
    variant: '银色',
    verified: true,
    helpful: 12,
    tags: ['初体验'],
    photos: []
  },
  {
    id: 'airpods-max-r15',
    author: '孟川',
    tone: 'sky',
    rating: 4,
    date: '2026-04-30',
    title: '体验完整，但价格不算便宜',
    content:
      '体验是完整的，但价格确实不算低，同价位能买到音质更「发烧」的有线组合。\n\n值不值取决于你是不是深度用苹果生态：无缝切换、空间音频、通话质量，这些加起来才是它的价值。',
    variant: '蓝色',
    verified: true,
    helpful: 9,
    tags: ['价格'],
    photos: []
  },
  {
    id: 'airpods-max-r16',
    author: '夏栀',
    tone: 'emerald',
    rating: 5,
    date: '2026-04-12',
    title: '客服和物流都很省心',
    content:
      '下单第二天就到了，外包装完好，耳机是全新未拆封的。\n\n客服回复很快，问颜色差异的时候还发了实拍对比，体验很好。',
    variant: '绿色',
    verified: true,
    helpful: 7,
    tags: ['服务', '物流'],
    photos: []
  }
]

const GENERIC_AUTHORS = ['顾青', '罗一', '许沐', '陈舟', '沈晚', '周野', '林澈', '苏黎']

const GENERIC_TEMPLATES = [
  {
    rating: 5,
    title: '实物比图片更有质感',
    tags: ['做工', '质感'],
    body: (product) =>
      `收到之后第一时间拆开检查，${product.name}的做工比预期更细致，边角和接缝处理得很干净。\n\n${product.description}，实际用下来和描述一致，日常使用没有出现任何问题。`
  },
  {
    rating: 5,
    title: '物流很快，包装也很稳',
    tags: ['物流', '包装'],
    body: (product) =>
      `下单第二天就收到了，外包装没有磕碰，${product.name}被固定得很好。\n\n拆开后配件齐全，是全新未拆封的，第一次在这家店买，体验比想象中省心。`
  },
  {
    rating: 4,
    title: '整体满意，细节还能更好',
    tags: ['性价比'],
    body: (product) =>
      `用了两周，${product.name}基本满足我的需求，${product.description}。\n\n扣一星是因为细节还可以再打磨一下，不过这个价位已经算很有诚意了，会推荐给朋友。`
  },
  {
    rating: 5,
    title: '颜色和页面展示一致',
    tags: ['颜色', '实物'],
    body: (product) =>
      `之前最担心色差，收到实物发现和详情页几乎一样，光线好的时候质感会更明显。\n\n${product.name}摆在桌上很好看，朋友来家里还问我在哪里买的。`
  },
  {
    rating: 5,
    title: '用了一周，来交个作业',
    tags: ['使用体验'],
    body: (product) =>
      `连续用了一周才来评价。${product.name}上手很快，不需要研究太久，日常使用很顺手。\n\n${product.description}，对我来说刚刚好，暂时没发现什么槽点。`
  },
  {
    rating: 4,
    title: '送人的，对方很喜欢',
    tags: ['送礼'],
    body: (product) =>
      `买来送朋友的，包装干净利落，${product.name}拿出来也很有面子。\n\n朋友说用起来不错，就是说明书写得比较简单，第一次上手要看一会儿。`
  },
  {
    rating: 5,
    title: '会回购的店铺',
    tags: ['服务', '回购'],
    body: (product) =>
      `客服回复很及时，问的问题都耐心解答了，发货也快。\n\n${product.name}收到后和描述一致，${product.description}，下次还会再来。`
  },
  {
    rating: 5,
    title: '日常使用完全够用',
    tags: ['日常', '推荐'],
    body: (product) =>
      `不是重度用户，平时就是正常使用，${product.name}的表现比我预期好。\n\n${product.description}，这一点在实际场景里很有用，推荐给和我需求差不多的人。`
  }
]

const genericCache = new Map()

function buildGenericReviews(product) {
  if (genericCache.has(product.id)) return genericCache.get(product.id)

  const reviews = GENERIC_TEMPLATES.map((template, index) => ({
    id: `${product.id}-review-${index + 1}`,
    author: GENERIC_AUTHORS[index % GENERIC_AUTHORS.length],
    tone: toneAt(index + 1),
    rating: template.rating,
    date: addDays('2026-09-25', -index * 9),
    title: template.title,
    content: template.body(product),
    variant: '标准款',
    verified: true,
    helpful: 24 - index * 2,
    tags: template.tags,
    photos: []
  }))

  genericCache.set(product.id, reviews)
  return reviews
}

/** 返回指定商品的评价列表；AirPods Max 使用手工撰写的评价。 */
export function getProductReviews(product) {
  if (!product) return []
  if (product.id === 'airpods-max') return airpodsReviews
  return buildGenericReviews(product)
}

/** 根据评价列表汇总评分、星级分布与推荐率。 */
export function getReviewStats(reviews = []) {
  const total = reviews.length
  const average = total
    ? reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / total
    : 0

  const distribution = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((review) => Math.round(review.rating) === star).length
    return {
      star,
      count,
      percent: total ? Math.round((count / total) * 100) : 0
    }
  })

  const recommend = total
    ? Math.round(
        (reviews.filter((review) => Number(review.rating) >= 4).length / total) * 100
      )
    : 0

  return {
    total,
    average,
    distribution,
    recommend,
    withPhotos: reviews.filter((review) => review.photos?.length).length
  }
}

/** 将 ISO 日期格式化为中文日期，兼容 Safari。 */
export function formatReviewDate(value) {
  if (!value) return ''
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return value
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
}
