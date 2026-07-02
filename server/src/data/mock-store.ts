import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "fs";
import { dirname, resolve } from "path";

export type ResourceName =
  | "users"
  | "hosts"
  | "courses"
  | "stays"
  | "rooms"
  | "travel-routes"
  | "articles"
  | "content-sources"
  | "inquiries"
  | "orders"
  | "home-banners"
  | "home-modules"
  | "home-module-items"
  | "site-settings"
  | "display-settings"
  | "content-sections"
  | "qinguan-media"
  | "website-pages"
  | "website-media"
  | "website-contacts";

type StoreData = Record<ResourceName, Record<string, unknown>[]>;

export const defaultStore: StoreData = {
  users: [] as Record<string, unknown>[],
  hosts: [
    { id: 1, hostType: "male", name: "男主人", title: "哲学家 · 诗人 · 旅行者", tags: ["哲学家", "诗人", "旅行者", "路线规划"], intro: "游历世界50+国家，熟悉中国西部路线，以文字记录思考与行走。", detail: "把山河、诗文与哲思放在一条慢慢行走的路上。", status: "published" },
    { id: 2, hostType: "female", name: "女主人", title: "古琴家 · 诗人 · 教育者", tags: ["古琴家", "诗人", "教育者", "古琴课程"], intro: "以琴修身，以诗抒怀，以教育育人。", detail: "让琴课不只是技巧训练，也是审美、秩序与自我照见。", status: "published" }
  ],
  courses: [
    { id: 1, title: "古琴体验课", courseType: "experience", price: 380, depositPrice: 0, summary: "零基础入门，感受古琴之美。", description: "适合第一次接触古琴的朋友。", signupCount: 12, tags: ["体验", "零基础"], status: "published" },
    { id: 2, title: "古琴考级培训 1-3级", courseType: "exam", level: "1-3", price: 1280, depositPrice: 500, summary: "社会艺术水平考级基础阶段。", description: "建立基础指法、节奏、谱面阅读和曲目表达。", signupCount: 56, tags: ["考级", "基础"], status: "published" },
    { id: 3, title: "古琴考级培训 4-6级", courseType: "exam", level: "4-6", price: 1980, depositPrice: 800, summary: "考级进阶阶段。", description: "强化左右手配合、曲目完整性与舞台表达。", signupCount: 38, tags: ["考级", "进阶"], status: "published" },
    { id: 4, title: "古琴考级培训 7-10级", courseType: "exam", level: "7-10", price: 2680, depositPrice: 1000, summary: "高级阶段系统训练。", description: "面向高阶曲目、综合表现与长期练习方案。", signupCount: 26, tags: ["考级", "高级"], status: "published" },
    { id: 5, title: "中国音乐学院相关教师资格初级培训", courseType: "teacher_training", level: "junior", price: 3980, depositPrice: 1000, summary: "古琴教师能力与考前辅导。", description: "围绕教学表达、曲目准备和考前节奏进行辅导。", signupCount: 32, tags: ["教资", "初级"], status: "published" }
  ],
  stays: [
    { id: 1, name: "高端文人侘寂风民宿", propertyType: "wabi_sabi_house", areaText: "350平 · 5间客房", summary: "万册书墙、全实木家具、古琴与书画空间。", description: "可以居住的文人书房。", startPrice: 1660, highlights: ["万册书墙", "全实木家具", "古琴书画"], status: "published" },
    { id: 2, name: "田园风小院", propertyType: "garden_courtyard", areaText: "90平", summary: "草坪花鸟、小木屋、池塘与四时花木。", description: "可以慢下来，听见植物和琴声的小院。", startPrice: 880, highlights: ["草坪", "小木屋", "池塘"], status: "published" }
  ],
  rooms: [
    { id: 1, propertyId: 1, name: "听松居 · 大床房", areaText: "35㎡", bedType: "大床", maxGuests: 2, breakfastIncluded: true, price: 1680, depositPrice: 504, summary: "侘寂风设计，全实木家具，配有古琴、山水画与书法作品。", description: "适合希望在书房气质中安住一晚的客人。", facilities: ["古琴", "山水画", "书籍", "早餐"], status: "published" },
    { id: 2, propertyId: 2, name: "田园小院整院", areaText: "90㎡", bedType: "整院", maxGuests: 4, breakfastIncluded: false, price: 880, depositPrice: 300, summary: "草木花鸟与小木屋，适合小住、读书、抚琴。", description: "适合家庭或小型雅集包场。", facilities: ["草坪", "小木屋", "池塘", "茶席"], status: "published" }
  ],
  "travel-routes": [
    { id: 1, title: "西藏古琴游学 · 10日", routeType: "guqin_study", region: "西藏", days: 10, price: 9800, depositPrice: 1000, summary: "琴声、寺院、雪山与心灵探索。", highlights: ["古琴学习", "寺院文化", "山水行走"], signupCount: 23, status: "published" },
    { id: 2, title: "川西秘境古琴游学 · 8日", routeType: "guqin_study", region: "四川", days: 8, price: 7800, depositPrice: 1000, summary: "古琴隐泉，山水人文，深度体验。", highlights: ["高原村落", "诗文讲解", "书房雅集"], signupCount: 18, status: "published" },
    { id: 3, title: "甘南古琴游学 · 7日", routeType: "guqin_study", region: "甘肃", days: 7, price: 6800, depositPrice: 1000, summary: "寺院祈福，草原湖泊，人文之旅。", highlights: ["草原", "寺院", "慢旅行"], signupCount: 12, status: "published" }
  ],
  "content-sources": [
    { id: 1, name: "冷月哲思录", sourceType: "wechat_mp", description: "男主人哲思、诗文、旅行与思想记录。", status: "active" },
    { id: 2, name: "大理和合琴馆", sourceType: "wechat_mp", description: "女主人古琴教学、琴论、课程与雅集内容。", status: "active" }
  ],
  articles: [
    { id: 1, title: "一张古琴，一生修行", articleType: "original", sourceName: "原创", category: "guqin", summary: "从一张琴开始，重新理解身体、秩序与安静。", content: "古琴不是远处的古物，它是一种把生活慢慢调回来的方法。", publishedAt: "2026-06-16", status: "published" },
    { id: 2, title: "在西藏，听见内心的回声", articleType: "external", sourceName: "冷月哲思录", category: "travel_notes", summary: "关于西部行走、诗与哲思的导读。", guideText: "适合在了解西部游学前阅读。", externalUrl: "https://mp.weixin.qq.com/", publishedAt: "2026-06-16", status: "published" },
    { id: 3, title: "古琴入门：从减字谱开始", articleType: "external", sourceName: "大理和合琴馆", category: "guqin", summary: "古琴初学者如何理解谱面与指法。", guideText: "如果你正在考虑体验课，这篇导读可以帮你建立基础认识。", externalUrl: "https://mp.weixin.qq.com/", publishedAt: "2026-06-16", status: "published" }
  ],
  inquiries: [] as Record<string, unknown>[],
  orders: [] as Record<string, unknown>[],
  "home-banners": [
    { id: 1, title: "在琴声里生活", subtitle: "在山水间行走，在书房中修心", imageUrl: "/assets/gallery/qinguan-01.jpg", status: "active" }
  ],
  "home-modules": [] as Record<string, unknown>[],
  "home-module-items": [] as Record<string, unknown>[],
  "site-settings": [
    {
      id: 1,
      key: "home",
      qinguanIntro: "和合琴馆是一处以古琴为核心的东方文人生活空间。这里既有琴课、雅集与诗文，也有书房、庭院、民宿与山水行走，让学习古琴回到安静、审美与日常生活之中。",
      hostIntro: "琴馆由哲学家、诗人、旅行者与古琴家、诗人、教育者共同经营。一位以思想、诗文和山河路线打开远方，一位以古琴教学、考级辅导和琴学美育照亮近处。",
      galleryImages: [
        "/assets/gallery/qinguan-01.jpg",
        "/assets/gallery/qinguan-02.jpg",
        "/assets/gallery/qinguan-03.jpg",
        "/assets/gallery/qinguan-04.jpg",
        "/assets/gallery/qinguan-05.jpg",
        "/assets/gallery/qinguan-06.jpg",
        "/assets/gallery/qinguan-07.jpg",
        "/assets/gallery/qinguan-08.jpg",
        "/assets/gallery/qinguan-09.jpg"
      ],
      status: "active"
    }
  ],
  "display-settings": [
    { id: 1, scopeKey: "home-courses", title: "首页古琴课程", cardMode: "compact-image", showHero: true, showItems: true, status: "active", sortOrder: 10 },
    { id: 2, scopeKey: "home-stays", title: "首页文人民宿", cardMode: "compact-image", showHero: true, showItems: true, status: "active", sortOrder: 20 },
    { id: 3, scopeKey: "home-travel", title: "首页游学旅行", cardMode: "compact-image", showHero: true, showItems: true, status: "active", sortOrder: 30 },
    { id: 7, scopeKey: "home-articles", title: "首页文库文章", cardMode: "cover-image", showHero: true, showItems: true, status: "active", sortOrder: 40 },
    { id: 4, scopeKey: "courses", title: "课程列表", cardMode: "compact-image", status: "active", sortOrder: 40 },
    { id: 5, scopeKey: "stays", title: "民宿列表", cardMode: "cover-image", status: "active", sortOrder: 50 },
    { id: 6, scopeKey: "travel", title: "游学列表", cardMode: "cover-image", status: "active", sortOrder: 60 }
  ],
  "content-sections": [
    {
      id: 1,
      sectionKey: "courses",
      title: "古琴课程",
      subtitle: "从体验课到考级、教资与私教，先理解琴，再进入长期练习。",
      heroImage: "/assets/courses/course-01.jpg",
      status: "active"
    },
    {
      id: 2,
      sectionKey: "stays",
      title: "文人民宿",
      subtitle: "可以居住的文人书房，也有可以慢下来的田园小院。",
      heroImage: "/assets/stays/stay-hero.jpg",
      status: "active"
    },
    {
      id: 3,
      sectionKey: "travel",
      title: "游学旅行",
      subtitle: "古琴学习、诗文讲解、山水行走与私人路线定制。",
      heroImage: "/assets/travel/travel-hero.jpg",
      status: "active"
    },
    {
      id: 4,
      sectionKey: "qinguan",
      title: "琴馆介绍",
      subtitle: "看见和合琴馆的大厅、琴房、庭院、客房与真实光影。",
      heroImage: "/assets/gallery/qinguan-01.jpg",
      status: "active"
    },
    {
      id: 5,
      sectionKey: "hosts",
      title: "主人介绍",
      subtitle: "两位主人共同经营的书房、琴房与山水入口。",
      heroImage: "/assets/gallery/qinguan-02.jpg",
      status: "active"
    },
    {
      id: 6,
      sectionKey: "articles",
      title: "文库文章",
      subtitle: "古琴、诗文、旅行与主人文字，先从一篇导读进入。",
      heroImage: "/assets/courses/course-02.jpg",
      status: "active"
    }
  ],
  "qinguan-media": [
    { id: 1, mediaType: "image", title: "琴馆大厅", imageUrl: "/assets/gallery/qinguan-01.jpg", sortOrder: 10, status: "active" },
    { id: 2, mediaType: "image", title: "琴房", imageUrl: "/assets/gallery/qinguan-02.jpg", sortOrder: 20, status: "active" },
    { id: 3, mediaType: "image", title: "庭院", imageUrl: "/assets/gallery/qinguan-03.jpg", sortOrder: 30, status: "active" },
    { id: 4, mediaType: "video", title: "琴馆环拍", posterImage: "/assets/gallery/qinguan-01.jpg", videoUrl: "", sortOrder: 40, status: "active" }
  ],
  "website-pages": [
    {
      id: 1,
      pageKey: "top",
      title: "和合琴馆",
      kicker: "大理 · 苍山洱海之间",
      subtitle: "在大理的一方庭院里，看见琴馆、院子、客房、藏书与一段真实的空间光影。",
      bodyText: "宣传网站以展示为主，咨询、订阅与预约后续由小程序承接。",
      titleFontFamily: "lishu",
      bodyFontFamily: "sans",
      heroImage: "assets/images/hero-erhai.webp",
      sortOrder: 10,
      status: "active"
    },
    {
      id: 2,
      pageKey: "spaces",
      title: "一院一琴堂，也有大理天光。",
      kicker: "看见和合",
      subtitle: "手机端只保留必要展示：空间、视频、联系方式。",
      bodyText: "大厅、琴房、院子、客房、藏书与大理天光先呈现在眼前。",
      titleFontFamily: "lishu",
      bodyFontFamily: "sans",
      heroImage: "assets/images/qin-hall-wide.webp",
      sortOrder: 20,
      status: "active"
    },
    {
      id: 3,
      pageKey: "video",
      title: "镜头转一圈，清静便有了形状。",
      kicker: "琴馆环拍",
      subtitle: "这些视频只为看见真实空间，不做咨询表单。",
      bodyText: "让抵达之前先有一眼，看见大厅、庭院、房间与书墙。",
      titleFontFamily: "lishu",
      bodyFontFamily: "sans",
      heroImage: "assets/images/courtyard-wide.webp",
      sortOrder: 30,
      status: "active"
    },
    {
      id: 4,
      pageKey: "offers",
      title: "弦上习琴，书中夜宿。",
      kicker: "琴学 · 琴宿 · 藏书",
      subtitle: "课程、房间、游学与文章，后续可在小程序里深入查看；网站只保留气息与轮廓。",
      bodyText: "宣传网站不重复小程序里的咨询订阅流程，只呈现和合琴馆的主要内容。",
      titleFontFamily: "lishu",
      bodyFontFamily: "sans",
      heroImage: "assets/images/qin-study-0301.webp",
      sortOrder: 40,
      status: "active"
    },
    {
      id: 5,
      pageKey: "contact",
      title: "若有相见之意，再与琴馆联系。",
      kicker: "联系琴馆",
      subtitle: "小程序咨询与订阅后续再做；这里先留下电话、联系人与微信二维码。",
      bodyText: "电话、联系人与二维码集中放在最后一页。",
      titleFontFamily: "lishu",
      bodyFontFamily: "sans",
      heroImage: "assets/images/orchid-light.webp",
      sortOrder: 50,
      status: "active"
    }
  ],
  "website-media": [
    {
      id: 1,
      sectionKey: "spaces",
      mediaType: "image",
      title: "琴馆大厅",
      imageUrl: "assets/images/qin-hall-wide.webp",
      sortOrder: 10,
      status: "active"
    },
    {
      id: 2,
      sectionKey: "spaces",
      mediaType: "image",
      title: "庭院草木",
      imageUrl: "assets/images/courtyard-v2.webp",
      sortOrder: 20,
      status: "active"
    },
    {
      id: 3,
      sectionKey: "spaces",
      mediaType: "image",
      title: "客房",
      imageUrl: "assets/images/guest-room-1657.webp",
      sortOrder: 30,
      status: "active"
    },
    {
      id: 4,
      sectionKey: "spaces",
      mediaType: "image",
      title: "万册书墙",
      imageUrl: "assets/images/library-wall.webp",
      sortOrder: 40,
      status: "active"
    },
    {
      id: 5,
      sectionKey: "video",
      mediaType: "video",
      title: "大厅与院落",
      posterImage: "assets/images/qin-pan-01-poster.png",
      videoUrl: "assets/videos/qin-pan-01.m4v",
      sortOrder: 50,
      status: "active"
    },
    {
      id: 6,
      sectionKey: "video",
      mediaType: "video",
      title: "庭院环视",
      posterImage: "assets/images/qin-pan-02-poster.png",
      videoUrl: "assets/videos/qin-pan-02.m4v",
      sortOrder: 60,
      status: "active"
    },
    {
      id: 7,
      sectionKey: "video",
      mediaType: "video",
      title: "琴书之间",
      posterImage: "assets/images/qin-pan-03-poster.png",
      videoUrl: "assets/videos/qin-pan-03.m4v",
      sortOrder: 70,
      status: "active"
    },
    {
      id: 8,
      sectionKey: "video",
      mediaType: "video",
      title: "琴房光影",
      posterImage: "assets/images/qin-pan-04-poster.png",
      videoUrl: "assets/videos/qin-pan-04.m4v",
      sortOrder: 80,
      status: "active"
    },
    {
      id: 9,
      sectionKey: "video",
      mediaType: "video",
      title: "客房与庭院",
      posterImage: "assets/images/qin-pan-05-poster.png",
      videoUrl: "assets/videos/qin-pan-05.m4v",
      sortOrder: 90,
      status: "active"
    }
  ],
  "website-contacts": [
    {
      id: 1,
      name: "阮月秋",
      role: "联系人",
      phone: "19728723235",
      address: "云南大理 洱海传奇 大理和合琴馆",
      wechatQr: "assets/images/wechat-ruanruan.jpg",
      qrLabel: "月秋",
      sortOrder: 10,
      status: "active"
    },
    {
      id: 2,
      name: "冷月",
      role: "联系人",
      phone: "18982339090",
      address: "云南大理 洱海传奇 大理和合琴馆",
      wechatQr: "assets/images/wechat-lengyue-qr.jpg",
      qrLabel: "冷月",
      sortOrder: 20,
      status: "active"
    }
  ]
};

const storePath = resolve(process.cwd(), process.env.CONTENT_STORE_PATH || "data/content-store.json");
let cachedStore: StoreData | null = null;

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function normalizeStore(value: Partial<StoreData> | undefined): StoreData {
  const next = clone(defaultStore);
  const keys = Object.keys(defaultStore) as ResourceName[];
  keys.forEach((key) => {
    const rows = value?.[key];
    if (Array.isArray(rows)) {
      next[key] = rows;
    }
  });
  appendMissingRows(next, "content-sections", "sectionKey", defaultStore["content-sections"]);
  appendMissingRows(next, "display-settings", "scopeKey", defaultStore["display-settings"]);
  return next;
}

function appendMissingRows(store: StoreData, resource: ResourceName, uniqueKey: string, rows: Record<string, unknown>[]) {
  const existing = new Set(store[resource].map((item) => String(item[uniqueKey] || "")));
  rows.forEach((row) => {
    if (!existing.has(String(row[uniqueKey] || ""))) {
      store[resource].push(clone(row));
    }
  });
}

function readStore(): StoreData {
  if (cachedStore) return cachedStore;
  if (existsSync(storePath)) {
    const raw = readFileSync(storePath, "utf8");
    cachedStore = normalizeStore(JSON.parse(raw) as Partial<StoreData>);
    return cachedStore;
  }
  cachedStore = clone(defaultStore);
  persistStore(cachedStore);
  return cachedStore;
}

function persistStore(data: StoreData) {
  mkdirSync(dirname(storePath), { recursive: true });
  const tmpPath = `${storePath}.tmp`;
  writeFileSync(tmpPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  renameSync(tmpPath, storePath);
}

export function list(resource: ResourceName) {
  return readStore()[resource];
}

export function exportStore() {
  return clone(readStore());
}

export function normalizeImport(value: unknown) {
  const raw = value && typeof value === "object" && "data" in value ? (value as { data?: unknown }).data : value;
  return normalizeStore(raw as Partial<StoreData>);
}

export function replaceStore(value: unknown) {
  const next = normalizeImport(value);
  cachedStore = next;
  persistStore(cachedStore);
  return clone(cachedStore);
}

export function find(resource: ResourceName, id: number) {
  return readStore()[resource].find((item) => Number(item.id) === id);
}

export function create(resource: ResourceName, payload: Record<string, unknown>) {
  const store = readStore();
  const rows = store[resource];
  const id = rows.length ? Math.max(...rows.map((item) => Number(item.id))) + 1 : 1;
  const sortOrder = payload.sortOrder ?? (rows.length ? Math.max(...rows.map((item) => Number(item.sortOrder ?? item.id ?? 0))) + 10 : 10);
  const row = { id, sortOrder, status: payload.status || "published", createdAt: new Date().toISOString(), ...payload };
  rows.unshift(row);
  persistStore(store);
  return row;
}

export function update(resource: ResourceName, id: number, payload: Record<string, unknown>) {
  const store = readStore();
  const rows = store[resource];
  const index = rows.findIndex((item) => Number(item.id) === id);
  if (index < 0) return undefined;
  rows[index] = { ...rows[index], ...payload, updatedAt: new Date().toISOString() };
  persistStore(store);
  return rows[index];
}

export function remove(resource: ResourceName, id: number) {
  const store = readStore();
  const rows = store[resource];
  const index = rows.findIndex((item) => Number(item.id) === id);
  if (index < 0) return undefined;
  const [row] = rows.splice(index, 1);
  persistStore(store);
  return row;
}

export function upsertUserByOpenid(openid: string, payload: Record<string, unknown>) {
  const store = readStore();
  const rows = store.users;
  const now = new Date().toISOString();
  const index = rows.findIndex((item) => String(item.openid || "") === openid);
  if (index >= 0) {
    rows[index] = { ...rows[index], ...payload, openid, updatedAt: now };
    persistStore(store);
    return rows[index];
  }
  const id = rows.length ? Math.max(...rows.map((item) => Number(item.id))) + 1 : 1;
  const row = { id, openid, nickname: "琴馆访客", status: "active", createdAt: now, ...payload };
  rows.unshift(row);
  persistStore(store);
  return row;
}
