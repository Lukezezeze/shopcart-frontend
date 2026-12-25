/**
 * 品牌馆数据
 * ------------------------------------------------------------------
 * 品牌展示页（/brands/:slug）的所有内容都由这里驱动：
 * - story / manifesto / chapters：品牌故事与品牌宣言
 * - collections：品牌商品分类（每个分类绑定若干商品 id）
 * - film / poster：品牌短片与首帧海报（public/videos、public/images/brands）
 *
 * 新增品牌时，只要补一条记录并放入 3 张商品图，就能复用整套页面。
 */

export const brandProfiles = [
  {
    slug: 'staples',
    name: 'Staples 史泰博',
    cn: '史泰博',
    en: 'STAPLES',
    mark: 'Staples',
    accent: '#c8402f',
    accentInk: '#f7f2e8',
    since: '1986',
    origin: '美国 · 波士顿',
    tagline: '让每一次落笔，都更接近答案。',
    taglineEn: 'Make it happen.',
    intro:
      '从 1986 年波士顿的一间办公用品小店，到今天覆盖全球的效率生活品牌，史泰博始终相信：好的工具不该抢走注意力，而应该让想法更快发生。',
    keywords: ['办公美学', '效率工具', '精选文具'],
    film: '/videos/brand-staples.mp4',
    poster: '/images/brands/staples.jpg',
    stats: [
      { value: 1200, suffix: '+', label: '全球门店', sub: '遍布 8 个国家' },
      { value: 40, suffix: '年', label: '选品经验', sub: '从 1986 至今' },
      { value: 8, suffix: '国', label: '服务市场', sub: '跨时区履约' }
    ],
    manifesto:
      '我们谈论效率，却很少谈论效率之外的东西——一张纸的触感、一支笔的重心、一盏灯落在桌面上的角度。史泰博用四十年时间，把这些微小的确定感，放进每一间办公室。',
    quote: {
      text: '办公用品不是消耗品，它是每个想法第一次被看见的地方。',
      source: 'Staples 品牌手册 · 2024'
    },
    chapters: [
      {
        no: '01',
        kicker: 'ORIGIN',
        title: '从一张更便宜的价目表开始',
        text: '1986 年，波士顿。创始人 Thomas Stemberg 因为一份打印价目表太贵，决定开一家让办公成本降下来的店。第一年，它只卖纸和笔，却让整条街的小公司记住了它的名字。',
        image: '/images/laptop-sleeve-green.jpg',
        caption: '第一间门店的选品逻辑：只留下每天都会用到的东西。'
      },
      {
        no: '02',
        kicker: 'TODAY',
        title: '把办公室变成灵感现场',
        text: '今天，史泰博把选品延伸到桌面之外：更安静的键盘、更柔和的灯、更顺手的收纳。我们与独立设计师共创，把「效率」重新翻译成「从容」。',
        image: '/images/macbook-pro-13.jpg',
        caption: '与设计师共创的桌面系列，重新定义工作时的光线与触感。'
      }
    ],
    collections: [
      {
        key: 'desk',
        name: '桌面效率',
        en: 'DESK ESSENTIALS',
        desc: '让屏幕、键盘与光线各就各位，把注意力留给真正重要的事。',
        productIds: ['macbook-pro-13', 'ipad-mini']
      },
      {
        key: 'carry',
        name: '通勤收纳',
        en: 'CARRY DAILY',
        desc: '从会议室到咖啡店，一只包恰好装下一天所需。',
        productIds: ['laptop-sleeve-green', 'flower-laptop-sleeve']
      },
      {
        key: 'focus',
        name: '专注配件',
        en: 'FOCUS & SOUND',
        desc: '隔绝噪音，把安静的注意力还给工作。',
        productIds: ['airpods-max', 'homepod-mini']
      }
    ],
    gallery: [
      { image: '/images/laptop-sleeve-green.jpg', no: '01', title: '有机棉内衬', note: '触感，是第一层效率' },
      { image: '/images/macbook-pro-13.jpg', no: '02', title: '桌面中枢', note: '一块屏幕的秩序' },
      { image: '/images/airpods-max.jpg', no: '03', title: '静音时刻', note: '把噪音关在门外' },
      { image: '/images/flower-laptop-sleeve.jpg', no: '04', title: '日常印花', note: '通勤也需要一点浪漫' }
    ]
  },
  {
    slug: 'sprouts',
    name: 'Sprouts 有机生鲜',
    cn: 'Sprouts',
    en: 'SPROUTS',
    mark: 'SPROUTS',
    accent: '#4f7f4f',
    accentInk: '#f7f2e8',
    since: '2002',
    origin: '美国 · 凤凰城',
    tagline: '从土壤到餐桌，只走最短的路。',
    taglineEn: 'Farm to table, honestly.',
    intro:
      '2002 年，亚利桑那凤凰城。一群农夫把自家种的菜摆进同一间小店，Sprouts 从此成为一个关于「新鲜」的承诺：看得见产地，也看得见季节。',
    keywords: ['有机农场', '当季食材', '可追溯'],
    film: '/videos/brand-sprouts.mp4',
    poster: '/images/brands/sprouts.jpg',
    stats: [
      { value: 400, suffix: '+', label: '社区门店', sub: '开在农场附近' },
      { value: 2000, suffix: '+', label: '合作农场', sub: '小批量直采' },
      { value: 100, suffix: '%', label: '产地可追溯', sub: '每批都有档案' }
    ],
    manifesto:
      '有机不是一枚贴在包装上的标签，而是一种更慢、更诚实的选择。我们相信食物会说话——它记得雨水、土壤和采摘那天的阳光，也记得你愿意为它多走的那几步路。',
    quote: {
      text: '我们卖的不是有机，是你可以放心的每一餐。',
      source: 'Sprouts 农夫合作计划'
    },
    chapters: [
      {
        no: '01',
        kicker: 'ORIGIN',
        title: '七个农夫与一间小店',
        text: '第一家门店只有七个供货农场。每天清晨，卡车把还带着露水的蔬菜送到门口，货架上的价签是手写的，上面写着农场主的名字。',
        image: '/images/flower-laptop-sleeve.jpg',
        caption: '手写价签保留了二十年，上面写着采摘日期与农场名。'
      },
      {
        no: '02',
        kicker: 'SEASONS',
        title: '把季节写进货架',
        text: '我们不再追求「全年都有」，而是让货架跟着季节走。春天是豌豆与草莓，夏天是番茄与桃子，秋天把南瓜堆成小山。',
        image: '/images/supreme-water-bottle.jpg',
        caption: '当季陈列：颜色来自土地，而不是滤镜。'
      }
    ],
    collections: [
      {
        key: 'fuel',
        name: '轻运动补给',
        en: 'DAILY FUEL',
        desc: '运动之后，给身体一份干净的补给。',
        productIds: ['supreme-water-bottle', 'airpods-max']
      },
      {
        key: 'morning',
        name: '晨间能量',
        en: 'MORNING RITUAL',
        desc: '从一杯水、一段音乐开始，把早晨还给自己。',
        productIds: ['homepod-mini', 'ipad-mini']
      },
      {
        key: 'home',
        name: '自然居家',
        en: 'NATURAL HOME',
        desc: '把户外的松弛感，带进家里的每个角落。',
        productIds: ['laptop-sleeve-green', 'flower-laptop-sleeve']
      }
    ],
    gallery: [
      { image: '/images/supreme-water-bottle.jpg', no: '01', title: '随身水源', note: '少一瓶塑料，多一次循环' },
      { image: '/images/flower-laptop-sleeve.jpg', no: '02', title: '植物印花', note: '把春天留在手边' },
      { image: '/images/homepod-mini.jpg', no: '03', title: '厨房声场', note: '做饭时也需要配乐' },
      { image: '/images/laptop-sleeve-green.jpg', no: '04', title: '棉麻质感', note: '来自土地的纤维' }
    ]
  },
  {
    slug: 'grocery-outlet',
    name: 'Grocery Outlet 超市',
    cn: 'Grocery Outlet',
    en: 'GROCERY OUTLET',
    mark: 'GROCERY',
    accent: '#b45a3c',
    accentInk: '#f7f2e8',
    since: '1946',
    origin: '美国 · 旧金山',
    tagline: '好东西，不必贵。',
    taglineEn: 'Bargains with integrity.',
    intro:
      '1946 年，旧金山。Grocery Outlet 用一间仓库改的卖场证明：便宜不等于将就。我们买下品牌多余的好货，把价格还给街坊。',
    keywords: ['临期好货', '社区价格', '反浪费'],
    film: '/videos/brand-grocery-outlet.mp4',
    poster: '/images/brands/grocery-outlet.jpg',
    stats: [
      { value: 470, suffix: '+', label: '社区门店', sub: '独立家庭经营' },
      { value: 1946, suffix: '', label: '创立年份', sub: '旧金山湾区' },
      { value: 30, suffix: '%', label: '平均省下', sub: '对比常规零售价' }
    ],
    manifesto:
      '每一件商品都有自己的最佳时机。我们做的，是在它最好的时候把它留下来，再用一个诚实的价钱交到你手上。省下的不是品质，是中间那些不必要的环节。',
    quote: {
      text: '便宜不是理由，好东西恰好便宜才是。',
      source: 'Grocery Outlet 采购守则'
    },
    chapters: [
      {
        no: '01',
        kicker: 'ORIGIN',
        title: '一间仓库改的卖场',
        text: '战争结束后的旧金山，物资并不充裕。创始人在码头附近租下仓库，把品牌商多余的库存直接卖给邻居，价格只有市面的一半。',
        image: '/images/supreme-water-bottle.jpg',
        caption: '仓库式陈列沿用至今：简单、直接、不修饰。'
      },
      {
        no: '02',
        kicker: 'TODAY',
        title: '把「临期」变成「恰好」',
        text: '我们与 2000 多个品牌建立库存合作，用数据判断每一批货的最佳赏味期，让「快过期」不再是浪费的理由，而是划算的理由。',
        image: '/images/homepod-mini.jpg',
        caption: '每一批货都有独立的赏味期档案。'
      }
    ],
    collections: [
      {
        key: 'kitchen',
        name: '厨房日常',
        en: 'KITCHEN DAILY',
        desc: '一日三餐的器物，好用比好看更重要。',
        productIds: ['homepod-mini', 'supreme-water-bottle']
      },
      {
        key: 'weekend',
        name: '周末采购',
        en: 'WEEKEND HAUL',
        desc: '一次买齐，把周末留给家人。',
        productIds: ['laptop-sleeve-terracotta', 'flower-laptop-sleeve']
      },
      {
        key: 'family',
        name: '家庭共享',
        en: 'FOR THE FAMILY',
        desc: '一家人围坐时，声音和画面都值得更好。',
        productIds: ['ipad-mini', 'airpods-max']
      }
    ],
    gallery: [
      { image: '/images/homepod-mini.jpg', no: '01', title: '厨房之声', note: '做饭、聊天、听一张老唱片' },
      { image: '/images/supreme-water-bottle.jpg', no: '02', title: '随手一瓶', note: '出门前记得带上' },
      { image: '/images/laptop-sleeve-terracotta.jpg', no: '03', title: '周末行囊', note: '装下临时起意的出发' },
      { image: '/images/flower-laptop-sleeve.jpg', no: '04', title: '花的颜色', note: '菜市场也卖浪漫' }
    ]
  },
  {
    slug: 'mollie-stones',
    name: 'Mollie Stones 严选',
    cn: 'Mollie Stones',
    en: 'MOLLIE STONES',
    mark: 'MOLLIE',
    accent: '#a98545',
    accentInk: '#0b1410',
    since: '1986',
    origin: '美国 · 旧金山湾区',
    tagline: '像为家人挑食材一样挑剔。',
    taglineEn: 'A market, not a supermarket.',
    intro:
      '1986 年，旧金山湾区。Mollie Stone\'s 从一间社区市场开始，坚持小批量采购、手工柜台与看得见的产地标签。',
    keywords: ['社区市场', '手工柜台', '本地供应'],
    film: '/videos/brand-mollie-stones.mp4',
    poster: '/images/brands/mollie-stones.jpg',
    stats: [
      { value: 9, suffix: '家', label: '社区门店', sub: '全部独立运营' },
      { value: 1986, suffix: '', label: '创立年份', sub: '湾区本土品牌' },
      { value: 300, suffix: '+', label: '本地供应商', sub: '车程两小时以内' }
    ],
    manifesto:
      '我们记得每位常客的名字，也记得他们孩子的过敏源。选品从来不是一道算术题——它是无数次「这个够不够好」的追问。',
    quote: {
      text: '一间好的市场，应该记得你上次买的那块奶酪。',
      source: 'Mollie Stone\'s 门店手记'
    },
    chapters: [
      {
        no: '01',
        kicker: 'ORIGIN',
        title: '社区市场的手写价签',
        text: '第一家店开在街角，只有六个货架。创始人 Mollie 每天站在柜台后面，记住每位客人的口味，也记住他们不买什么。',
        image: '/images/laptop-sleeve-terracotta.jpg',
        caption: '柜台后的手写便条，是这家店最早的「会员系统」。'
      },
      {
        no: '02',
        kicker: 'CRAFT',
        title: '把柜台交给懂行的人',
        text: '奶酪师、肉铺师傅、花艺师——我们把柜台交给真正懂行的人。他们愿意花十分钟，只为帮你找到今晚那瓶合适的酒。',
        image: '/images/flower-laptop-sleeve.jpg',
        caption: '每一块手工奶酪都附一张产地卡片。'
      }
    ],
    collections: [
      {
        key: 'craft',
        name: '手作质感',
        en: 'MADE BY HAND',
        desc: '保留手工痕迹的日常器物，越用越有温度。',
        productIds: ['laptop-sleeve-terracotta', 'flower-laptop-sleeve']
      },
      {
        key: 'slow',
        name: '慢生活',
        en: 'SLOW LIVING',
        desc: '把速度降下来，给生活留一点空白。',
        productIds: ['homepod-mini', 'laptop-sleeve-green']
      },
      {
        key: 'gift',
        name: '礼赠精选',
        en: 'GIFT EDIT',
        desc: '像为家人挑选一样，认真准备一份礼物。',
        productIds: ['ipad-mini', 'airpods-max']
      }
    ],
    gallery: [
      { image: '/images/laptop-sleeve-terracotta.jpg', no: '01', title: '植鞣皮革', note: '时间会把它磨得更好看' },
      { image: '/images/flower-laptop-sleeve.jpg', no: '02', title: '花艺柜台', note: '每周三清晨到货' },
      { image: '/images/homepod-mini.jpg', no: '03', title: '店内声场', note: '黑胶唱机常年开着' },
      { image: '/images/laptop-sleeve-green.jpg', no: '04', title: '棉麻包装', note: '能重复使用的包装' }
    ]
  },
  {
    slug: 'sports-basement',
    name: 'Sports Basement 户外',
    cn: 'Sports Basement',
    en: 'SPORTS BASEMENT',
    mark: 'SPORTS',
    accent: '#5b8c5a',
    accentInk: '#0b1410',
    since: '1998',
    origin: '美国 · 旧金山',
    tagline: '把户外，变成日常。',
    taglineEn: 'Gear for the long way home.',
    intro:
      '1998 年，旧金山。Sports Basement 由一群越野跑者创办，把仓库改成卖场，用专业与低价把更多人送上山。',
    keywords: ['户外装备', '越野跑', '专业选品'],
    film: '/videos/brand-sports-basement.mp4',
    poster: '/images/brands/sports-basement.jpg',
    stats: [
      { value: 11, suffix: '家', label: '仓储门店', sub: '全部位于湾区' },
      { value: 1998, suffix: '', label: '创立年份', sub: '跑者创办' },
      { value: 500, suffix: '+', label: '合作品牌', sub: '专业户外线' }
    ],
    manifesto:
      '装备的意义，不在于参数，而在于它陪你走了多远。我们把每一件商品交给真正使用它的人测试——跑者、攀岩者、周末露营的父母。',
    quote: {
      text: '最好的装备，是那件你愿意一直带着的。',
      source: 'Sports Basement 测试小组'
    },
    chapters: [
      {
        no: '01',
        kicker: 'ORIGIN',
        title: '跑者开的仓库店',
        text: '创始团队在越野赛终点相识。他们厌倦了为一件冲锋衣付溢价，于是租下仓库，把省下的租金变成更低的售价。',
        image: '/images/supreme-water-bottle.jpg',
        caption: '仓库店的第一条规则：先自己用，再卖给别人。'
      },
      {
        no: '02',
        kicker: 'TESTED',
        title: '先测试，再上架',
        text: '每件新品都要经过 90 天实地测试：雨天徒步、海岸线骑行、清晨跑。测试报告就挂在货架旁边，不好用就下架。',
        image: '/images/airpods-max.jpg',
        caption: '测试报告与商品并排陈列，是这家店的传统。'
      }
    ],
    collections: [
      {
        key: 'trail',
        name: '户外随身',
        en: 'TRAIL CARRY',
        desc: '轻一点，再轻一点，把体力留给风景。',
        productIds: ['supreme-water-bottle', 'laptop-sleeve-terracotta']
      },
      {
        key: 'train',
        name: '训练聆听',
        en: 'TRAIN & SOUND',
        desc: '找到属于自己的节奏，跑得更远一点。',
        productIds: ['airpods-max', 'homepod-mini']
      },
      {
        key: 'light',
        name: '轻装出行',
        en: 'PACK LIGHT',
        desc: '一个周末，一只包，一条没走过的路。',
        productIds: ['laptop-sleeve-green', 'ipad-mini']
      }
    ],
    gallery: [
      { image: '/images/supreme-water-bottle.jpg', no: '01', title: '补给站', note: '每一次停下都为了继续' },
      { image: '/images/airpods-max.jpg', no: '02', title: '降噪模式', note: '山里也需要安静' },
      { image: '/images/laptop-sleeve-terracotta.jpg', no: '03', title: '出发之前', note: '把装备摊开检查一遍' },
      { image: '/images/laptop-sleeve-green.jpg', no: '04', title: '轻量收纳', note: '少带一点，走远一点' }
    ]
  },
  {
    slug: 'container-store',
    name: 'Container Store 收纳',
    cn: 'The Container Store',
    en: 'CONTAINER STORE',
    mark: 'STORE',
    accent: '#4b7397',
    accentInk: '#f7f2e8',
    since: '1978',
    origin: '美国 · 达拉斯',
    tagline: '秩序，让空间呼吸。',
    taglineEn: 'Organize your life.',
    intro:
      '1978 年，达拉斯。The Container Store 只做一件事：用恰到好处的容器，把混乱收进秩序里。',
    keywords: ['收纳系统', '空间规划', '桌面秩序'],
    film: '/videos/brand-container-store.mp4',
    poster: '/images/brands/container-store.jpg',
    stats: [
      { value: 100, suffix: '+', label: '门店', sub: '北美主要城市' },
      { value: 1978, suffix: '', label: '创立年份', sub: '达拉斯首店' },
      { value: 10000, suffix: '+', label: '收纳单品', sub: '按厘米设计' }
    ],
    manifesto:
      '收纳不是把东西藏起来，而是让每一件物品都有被找到的理由。我们测量抽屉的深度，也测量你每天早上找钥匙的时间。',
    quote: {
      text: '秩序不是限制，是让空间重新呼吸的方式。',
      source: 'The Container Store 空间手册'
    },
    chapters: [
      {
        no: '01',
        kicker: 'ORIGIN',
        title: '只卖「容器」的店',
        text: '1978 年，达拉斯一间 1600 平方英尺的小店，货架上只有盒子、篮子和架子。没人相信只卖收纳能活下去，但第一年就开了第二家。',
        image: '/images/laptop-sleeve-green.jpg',
        caption: '最早的货架按尺寸排列，像一座关于秩序的图书馆。'
      },
      {
        no: '02',
        kicker: 'SYSTEM',
        title: '从抽屉到人生',
        text: '我们把收纳拆成可复用的系统：测量、分区、留白。你买走的不是一个盒子，而是一套让生活变轻的方法。',
        image: '/images/macbook-pro-13.jpg',
        caption: '系统化陈列：每个区域都标注了尺寸与适配场景。'
      }
    ],
    collections: [
      {
        key: 'system',
        name: '收纳系统',
        en: 'STORAGE SYSTEM',
        desc: '从通勤包到桌面，建立一套可复用的秩序。',
        productIds: ['laptop-sleeve-green', 'laptop-sleeve-terracotta']
      },
      {
        key: 'desk',
        name: '桌面秩序',
        en: 'DESK ORDER',
        desc: '让屏幕、线材与文件各归其位。',
        productIds: ['macbook-pro-13', 'ipad-mini']
      },
      {
        key: 'space',
        name: '空间美学',
        en: 'SPACE & FORM',
        desc: '留白也是收纳的一部分。',
        productIds: ['homepod-mini', 'flower-laptop-sleeve']
      }
    ],
    gallery: [
      { image: '/images/laptop-sleeve-green.jpg', no: '01', title: '分区收纳', note: '每件东西都有自己的位置' },
      { image: '/images/laptop-sleeve-terracotta.jpg', no: '02', title: '抽屉之内', note: '看不见的地方也要整齐' },
      { image: '/images/macbook-pro-13.jpg', no: '03', title: '桌面留白', note: '空出来的地方才属于你' },
      { image: '/images/homepod-mini.jpg', no: '04', title: '声音的位置', note: '一台音箱也需要被安放' }
    ]
  },
  {
    slug: 'target',
    name: 'Target 塔吉特百货',
    cn: 'Target',
    en: 'TARGET',
    mark: 'TARGET',
    accent: '#c0392b',
    accentInk: '#f7f2e8',
    since: '1962',
    origin: '美国 · 明尼阿波利斯',
    tagline: '好设计，属于每一个人。',
    taglineEn: 'Expect more. Pay less.',
    intro:
      '1962 年，明尼阿波利斯。Target 用「折扣店的价格、设计店的审美」改写了美国人的日常购物。',
    keywords: ['平价设计', '设计师联名', '家庭日常'],
    film: '/videos/brand-target.mp4',
    poster: '/images/brands/target.jpg',
    stats: [
      { value: 1900, suffix: '+', label: '全球门店', sub: '覆盖美国各州' },
      { value: 1962, suffix: '', label: '创立年份', sub: '明尼阿波利斯' },
      { value: 75, suffix: '+', label: '设计联名', sub: '持续更新中' }
    ],
    manifesto:
      '我们相信设计不该有门槛。与 Michael Graves、Philippe Starck 的合作，让一只水壶、一盏灯也能成为生活里的惊喜。',
    quote: {
      text: '好设计不是奢侈品，它应该出现在每个人的购物车里。',
      source: 'Target 设计合作宣言'
    },
    chapters: [
      {
        no: '01',
        kicker: 'ORIGIN',
        title: '折扣店里的设计革命',
        text: '1999 年，Target 与建筑师 Michael Graves 推出联名系列，一只 20 美元的水壶让「设计」第一次走进折扣店。',
        image: '/images/flower-laptop-sleeve.jpg',
        caption: '联名系列上架当天，货架在几小时内被清空。'
      },
      {
        no: '02',
        kicker: 'TODAY',
        title: '把美术馆搬进超市',
        text: '今天，Target 的设计合作名单超过 75 个名字。我们不追逐昂贵的限量，而是让好看的东西保持在可负担的价格。',
        image: '/images/airpods-max.jpg',
        caption: '每一季的联名陈列，都像一场小型展览。'
      }
    ],
    collections: [
      {
        key: 'daily',
        name: '日常设计',
        en: 'EVERYDAY DESIGN',
        desc: '每天都会用到的东西，也值得被认真设计。',
        productIds: ['flower-laptop-sleeve', 'supreme-water-bottle']
      },
      {
        key: 'digital',
        name: '数码生活',
        en: 'DIGITAL LIFE',
        desc: '把科技产品，变成家里好看的一部分。',
        productIds: ['airpods-max', 'ipad-mini']
      },
      {
        key: 'home',
        name: '家庭灵感',
        en: 'HOME INSPIRATION',
        desc: '让家和声音一起，变得更松弛。',
        productIds: ['homepod-mini', 'macbook-pro-13']
      }
    ],
    gallery: [
      { image: '/images/flower-laptop-sleeve.jpg', no: '01', title: '印花日常', note: '一朵花的价格也可以很轻' },
      { image: '/images/airpods-max.jpg', no: '02', title: '极简声场', note: '设计感与功能不必二选一' },
      { image: '/images/homepod-mini.jpg', no: '03', title: '客厅主角', note: '小体积也能填满房间' },
      { image: '/images/ipad-mini.jpg', no: '04', title: '灵感随手', note: '想到就画下来' }
    ]
  },
  {
    slug: 'bevmo',
    name: 'Bevmo! 佳酿酒选',
    cn: 'BevMo!',
    en: 'BEVMO!',
    mark: 'BevMo!',
    accent: '#8d3b4a',
    accentInk: '#f7f2e8',
    since: '1994',
    origin: '美国 · 康科德',
    tagline: '为每一个值得庆祝的瞬间。',
    taglineEn: 'Cheers to that.',
    intro:
      '1994 年，加州康科德。BevMo! 以「beverage more」为名，把酒饮、器皿与佐餐灵感放进同一间店。',
    keywords: ['酒饮选品', '餐桌美学', '庆祝时刻'],
    film: '/videos/brand-bevmo.mp4',
    poster: '/images/brands/bevmo.jpg',
    stats: [
      { value: 160, suffix: '+', label: '门店', sub: '加州与亚利桑那' },
      { value: 1994, suffix: '', label: '创立年份', sub: '康科德首店' },
      { value: 5000, suffix: '+', label: '在售酒款', sub: '每周更新' }
    ],
    manifesto:
      '庆祝不一定需要理由。一瓶酒、一只杯子、一段恰好响起的音乐，就足以让普通的一天有了仪式感。',
    quote: {
      text: '把今天过得好一点，就值得开一瓶。',
      source: 'BevMo! 选酒笔记'
    },
    chapters: [
      {
        no: '01',
        kicker: 'ORIGIN',
        title: '一间叫「再来一杯」的店',
        text: '创始人把 beverage 和 more 拼成 BevMo!，意思是：永远可以再来一杯。第一家店开在康科德，货架上只有 300 款酒。',
        image: '/images/homepod-mini.jpg',
        caption: '木质货架与暖光，是 BevMo! 最早的店铺语言。'
      },
      {
        no: '02',
        kicker: 'TABLE',
        title: '佐餐的仪式感',
        text: '我们请侍酒师为每款酒写下搭配建议，也挑选合适的杯具与音乐。买酒不再是货架前的犹豫，而是一顿晚餐的开始。',
        image: '/images/flower-laptop-sleeve.jpg',
        caption: '每张酒标旁都有一张手写配餐卡。'
      }
    ],
    collections: [
      {
        key: 'toast',
        name: '举杯时刻',
        en: 'TOAST & SOUND',
        desc: '开瓶之前，先把气氛准备好。',
        productIds: ['homepod-mini', 'supreme-water-bottle']
      },
      {
        key: 'table',
        name: '餐桌美学',
        en: 'TABLE EDIT',
        desc: '桌布、花与器皿，一顿饭的开场白。',
        productIds: ['flower-laptop-sleeve', 'laptop-sleeve-terracotta']
      },
      {
        key: 'gift',
        name: '微醺礼物',
        en: 'GIFT & CHEER',
        desc: '把庆祝打包，送给值得的人。',
        productIds: ['airpods-max', 'ipad-mini']
      }
    ],
    gallery: [
      { image: '/images/homepod-mini.jpg', no: '01', title: '开场音乐', note: '第一杯之前，先放一首歌' },
      { image: '/images/flower-laptop-sleeve.jpg', no: '02', title: '餐桌花事', note: '一小束花就够了' },
      { image: '/images/supreme-water-bottle.jpg', no: '03', title: '清冽之间', note: '不喝酒的人也该被照顾' },
      { image: '/images/airpods-max.jpg', no: '04', title: '微醺声场', note: '把世界调成静音' }
    ]
  }
]

export const brandCount = brandProfiles.length

export function getBrandBySlug(slug) {
  return brandProfiles.find((brand) => brand.slug === slug) || null
}

export function getBrandIndex(slug) {
  return brandProfiles.findIndex((brand) => brand.slug === slug)
}

export function getNextBrand(slug) {
  const index = getBrandIndex(slug)
  if (index < 0) return brandProfiles[0]
  return brandProfiles[(index + 1) % brandProfiles.length]
}

/** 品牌页顶部的分类导航 */
export function getBrandSections(brand) {
  return [
    { id: 'brand-story', label: '品牌故事' },
    { id: 'brand-chronicle', label: '品牌历程' },
    { id: 'brand-detail', label: '工艺细节' },
    ...brand.collections.map((collection) => ({
      id: `collection-${collection.key}`,
      label: collection.name
    }))
  ]
}
