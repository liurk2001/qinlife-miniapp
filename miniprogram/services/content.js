const STORAGE_KEY = "qinlife_content_v1";
const app = getApp();
const CONTENT_CACHE_TTL = 60 * 1000;
const REMOTE_FAILURE_COOLDOWN = 30 * 1000;

let memoryContent = null;
let memoryFetchedAt = 0;
let remoteFailedAt = 0;
let pendingContentRequest = null;

const defaultContent = {
  homeGallery: [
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
  homeBanners: [],
  homeModules: [],
  homeModuleItems: [],
  displaySettings: {
    "home-courses": { cardMode: "compact-image" },
    "home-stays": { cardMode: "compact-image" },
    "home-travel": { cardMode: "compact-image" },
    "home-articles": { cardMode: "cover-image" },
    courses: { cardMode: "compact-image" },
    stays: { cardMode: "cover-image" },
    travel: { cardMode: "cover-image" }
  },
  home: {
    qinguanIntro: "和合琴馆是一处以古琴为核心的东方文人生活空间。这里既有琴课、雅集与诗文，也有书房、庭院、民宿与山水行走，让学习古琴回到安静、审美与日常生活之中。",
    hostIntro: "琴馆由哲学家、诗人、旅行者与古琴家、诗人、教育者共同经营。一位以思想、诗文和山河路线打开远方，一位以古琴教学、考级辅导和琴学美育照亮近处。"
  },
  sections: {
    qinguan: {
      title: "琴馆介绍",
      subtitle: "看见和合琴馆的大厅、琴房、庭院、客房与真实光影。",
      heroImage: "/assets/gallery/qinguan-01.jpg"
    },
    hosts: {
      title: "主人介绍",
      subtitle: "两位主人共同经营的书房、琴房与山水入口。",
      heroImage: "/assets/gallery/qinguan-02.jpg"
    },
    courses: {
      title: "古琴课程",
      subtitle: "从体验课到考级、教资与私教，先理解琴，再进入长期练习。",
      heroImage: "/assets/courses/course-01.jpg"
    },
    stays: {
      title: "文人民宿",
      subtitle: "可以居住的文人书房，也有可以慢下来的田园小院。",
      heroImage: "/assets/stays/stay-hero.jpg"
    },
    travel: {
      title: "游学旅行",
      subtitle: "古琴学习、诗文讲解、山水行走与私人路线定制。",
      heroImage: "/assets/travel/travel-hero.jpg"
    },
    articles: {
      title: "文库文章",
      subtitle: "古琴、诗文、旅行与主人文字，先从一篇导读进入。",
      heroImage: "/assets/courses/course-02.jpg"
    }
  },
  qinguanMedia: [
    { id: 1, mediaType: "image", title: "琴馆大厅", imageUrl: "/assets/gallery/qinguan-01.jpg", sortOrder: 10, status: "active" },
    { id: 2, mediaType: "image", title: "琴房", imageUrl: "/assets/gallery/qinguan-02.jpg", sortOrder: 20, status: "active" },
    { id: 3, mediaType: "image", title: "庭院", imageUrl: "/assets/gallery/qinguan-03.jpg", sortOrder: 30, status: "active" }
  ],
  courses: [
    { id: 1, title: "古琴体验课", courseType: "experience", price: 380, depositPrice: 0, summary: "零基础入门，感受古琴之美。", description: "从听琴、识琴、坐姿、触弦开始，进入古琴的声音与身体秩序。", signupCount: 12, tags: ["体验", "零基础"], images: ["/assets/courses/course-01.jpg", "/assets/courses/course-02.jpg"] },
    { id: 2, title: "古琴考级培训 1-3级", courseType: "exam", level: "1-3", price: 1280, depositPrice: 500, summary: "社会艺术水平考级基础阶段。", description: "建立基础指法、节奏、谱面阅读和曲目表达。", signupCount: 56, tags: ["考级", "基础"], images: ["/assets/courses/course-02.jpg"] },
    { id: 3, title: "古琴考级培训 4-6级", courseType: "exam", level: "4-6", price: 1980, depositPrice: 800, summary: "考级进阶阶段。", description: "强化左右手配合、曲目完整性与舞台表达。", signupCount: 38, tags: ["考级", "进阶"], images: ["/assets/courses/course-03.jpg"] }
  ],
  stays: [
    { id: 1, name: "高端文人侘寂风民宿", startPrice: 1660, areaText: "350平 · 5间客房", bedType: "大床 / 双床", maxGuests: 10, summary: "万册书墙、全实木家具、古琴与书画空间。", description: "可以居住的文人书房，适合静住、读书、抚琴与小型雅集。", highlights: ["万册书墙", "古琴书画", "全实木家具"], images: ["/assets/stays/stay-hero.jpg", "/assets/stays/stay-01.jpg", "/assets/stays/stay-04.jpg", "/assets/stays/stay-05.jpg"] },
    { id: 2, name: "田园风小院", startPrice: 880, areaText: "90平", bedType: "整院", maxGuests: 4, summary: "草坪花鸟、小木屋、池塘与四时花木。", description: "一个可以慢下来，听见植物和琴声的小院。", highlights: ["草坪", "小木屋", "池塘"], images: ["/assets/stays/stay-02.jpg", "/assets/stays/stay-03.jpg", "/assets/stays/stay-06.jpg"] }
  ],
  travel: [
    { id: 1, title: "西藏古琴游学 · 10日", region: "西藏", days: 10, price: 9800, depositPrice: 1000, summary: "琴声、寺院、雪山与心灵探索。", description: "在高原山河与寺院文化中，以古琴、诗文和行走重新理解内心。", highlights: ["古琴学习", "寺院文化", "山水行走"], images: ["/assets/travel/travel-01.jpg", "/assets/travel/travel-02.jpg", "/assets/travel/travel-03.jpg"] },
    { id: 2, title: "川西秘境古琴游学 · 8日", region: "四川", days: 8, price: 7800, depositPrice: 1000, summary: "古琴隐泉，山水人文，深度体验。", description: "以川西山水、人文村落和书房雅集为线索，安排古琴与诗文体验。", highlights: ["高原村落", "诗文讲解", "书房雅集"], images: ["/assets/travel/travel-02.jpg", "/assets/travel/travel-03.jpg"] }
  ],
  articles: [
    { id: 1, title: "琴为何能养心", articleType: "original", sourceName: "和合琴馆", category: "guqin", summary: "从声音、身体与心性谈古琴学习。", content: "古琴之难，不只在指法，也在心法。初学者常急于成曲，却忘了琴声先要经过身体，经过呼吸，经过一段愿意慢下来的时间。琴能养心，并非因为它神秘，而是它让人重新听见自己。", publishedAt: "2026-06-16", images: ["/assets/courses/course-01.jpg"] },
    { id: 2, title: "在西藏，听见内心的回声", articleType: "external", sourceName: "冷月哲思录", category: "travel_notes", summary: "一篇关于西部行走、诗与哲思的导读。", guideText: "这篇文章适合在了解西部游学前阅读，它呈现了主人看待旅行的方式。", externalUrl: "https://mp.weixin.qq.com/", publishedAt: "2026-06-16", images: ["/assets/travel/travel-01.jpg"] },
    { id: 3, title: "古琴入门：从减字谱开始", articleType: "external", sourceName: "大理和合琴馆", category: "guqin", summary: "古琴初学者如何理解谱面与指法。", guideText: "如果你正在考虑体验课，这篇导读可以帮你先建立基础认识。", externalUrl: "https://mp.weixin.qq.com/", publishedAt: "2026-06-16", images: ["/assets/courses/course-02.jpg"] }
  ]
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalize(content) {
  const merged = Object.assign({}, clone(defaultContent), content || {});
  merged.home = Object.assign({}, defaultContent.home, merged.home || {});
  merged.sections = Object.assign({}, defaultContent.sections, merged.sections || {});
  merged.sections.qinguan = Object.assign({}, defaultContent.sections.qinguan, merged.sections.qinguan || {});
  merged.sections.hosts = Object.assign({}, defaultContent.sections.hosts, merged.sections.hosts || {});
  merged.sections.courses = Object.assign({}, defaultContent.sections.courses, merged.sections.courses || {});
  merged.sections.stays = Object.assign({}, defaultContent.sections.stays, merged.sections.stays || {});
  merged.sections.travel = Object.assign({}, defaultContent.sections.travel, merged.sections.travel || {});
  merged.sections.articles = Object.assign({}, defaultContent.sections.articles, merged.sections.articles || {});
  merged.displaySettings = Object.assign({}, defaultContent.displaySettings, merged.displaySettings || {});
  merged.homeModules = Array.isArray(merged.homeModules) ? merged.homeModules : [];
  merged.homeModuleItems = Array.isArray(merged.homeModuleItems) ? merged.homeModuleItems : [];
  const rawBanners = Array.isArray(merged.homeBanners) ? merged.homeBanners : [];
  merged.homeBanners = rawBanners.map((item, index) => {
    const imageUrl = item.imageUrl || item.coverImage || item.image || merged.homeGallery[index] || "";
    return Object.assign({}, item, {
      id: item.id || index + 1,
      title: item.title !== undefined ? item.title : "在琴声里生活",
      subtitle: item.subtitle !== undefined ? item.subtitle : "在和合琴馆，听琴、读书、会友，也把生活慢慢安放下来。",
      imageUrl
    });
  }).filter((item) => item.imageUrl);
  ["courses", "stays", "travel", "articles"].forEach((type) => {
    merged[type] = (merged[type] || []).map((item) => {
      const images = (item.images || []).filter(Boolean);
      const longImages = (item.longImages || []).filter(Boolean);
      return Object.assign({}, item, {
        images,
        longImages,
        coverImage: item.coverImage || images[0] || "",
        hasCover: Boolean(item.coverImage || images[0])
      });
    });
  });
  merged.qinguanMedia = (merged.qinguanMedia || []).map((item, index) => Object.assign({
    id: index + 1,
    mediaType: "image",
    sortOrder: (index + 1) * 10,
    status: "active"
  }, item)).filter((item) => item.imageUrl || item.videoUrl);
  return merged;
}

function remoteEnabled() {
  return !app.globalData.useMock && !!app.globalData.apiBaseUrl;
}

function absoluteAssetUrl(src) {
  if (!src || typeof src !== "string") return src;
  if (src.indexOf("http://dlhhqg.cn/") === 0) {
    return src.replace("http://dlhhqg.cn/", "https://dlhhqg.cn/");
  }
  if (src.indexOf("http://api.dlhhqg.cn/") === 0) {
    return src.replace("http://api.dlhhqg.cn/", "https://api.dlhhqg.cn/");
  }
  if (src.indexOf("/api/v1/uploads/") === 0 && app.globalData.apiBaseUrl) {
    return app.globalData.apiBaseUrl.replace(/\/api\/v1$/, "") + src;
  }
  return src;
}

function normalizeRemoteImages(content) {
  const next = normalize(content);
  next.homeGallery = (next.homeGallery || []).map(absoluteAssetUrl);
  next.homeBanners = (next.homeBanners || []).map((item) => Object.assign({}, item, {
    imageUrl: absoluteAssetUrl(item.imageUrl)
  }));
  next.homeModules = (next.homeModules || []).map((item) => Object.assign({}, item, {
    heroImage: absoluteAssetUrl(item.heroImage)
  }));
  next.homeModuleItems = (next.homeModuleItems || []).map((item) => Object.assign({}, item, {
    imageUrl: absoluteAssetUrl(item.imageUrl)
  }));
  ["qinguan", "hosts", "courses", "stays", "travel", "articles"].forEach((key) => {
    next.sections[key] = Object.assign({}, next.sections[key], {
      heroImage: absoluteAssetUrl(next.sections[key].heroImage)
    });
  });
  next.qinguanMedia = (next.qinguanMedia || []).map((item) => Object.assign({}, item, {
    imageUrl: absoluteAssetUrl(item.imageUrl),
    posterImage: absoluteAssetUrl(item.posterImage),
    videoUrl: absoluteAssetUrl(item.videoUrl)
  }));
  ["courses", "stays", "travel", "articles"].forEach((type) => {
    next[type] = (next[type] || []).map((item) => {
      const images = (item.images || []).map(absoluteAssetUrl);
      const longImages = (item.longImages || []).map(absoluteAssetUrl);
      return Object.assign({}, item, {
        images,
        longImages,
        coverImage: absoluteAssetUrl(item.coverImage || images[0] || "")
      });
    });
  });
  return next;
}

function requestContent() {
  if (pendingContentRequest) return pendingContentRequest;
  if (Date.now() - remoteFailedAt < REMOTE_FAILURE_COOLDOWN) {
    return Promise.reject(new Error("remote content cooling down"));
  }
  pendingContentRequest = new Promise((resolve, reject) => {
    if (!remoteEnabled()) {
      reject(new Error("remote content disabled"));
      return;
    }
    wx.request({
      url: `${app.globalData.apiBaseUrl}/content`,
      timeout: Math.min(app.globalData.requestTimeout || 1500, 1800),
      success(res) {
        const body = res.data;
        if (body && body.code === 0) {
          const next = normalizeRemoteImages(body.data);
          memoryContent = next;
          memoryFetchedAt = Date.now();
          wx.setStorageSync(STORAGE_KEY, next);
          resolve(next);
          return;
        }
        reject(new Error((body && body.message) || "content request failed"));
      },
      fail: reject
    });
  }).catch((error) => {
    remoteFailedAt = Date.now();
    throw error;
  }).finally(() => {
    pendingContentRequest = null;
  });
  return pendingContentRequest;
}

function getContent() {
  if (memoryContent) return normalize(memoryContent);
  memoryContent = normalizeRemoteImages(wx.getStorageSync(STORAGE_KEY));
  return memoryContent;
}

async function getContentAsync() {
  if (!remoteEnabled()) {
    return getContent();
  }
  if (memoryContent && Date.now() - memoryFetchedAt < CONTENT_CACHE_TTL) {
    return memoryContent;
  }
  try {
    return await requestContent();
  } catch (error) {
    return getContent();
  }
}

function saveContent(content) {
  const next = normalize(content);
  wx.setStorageSync(STORAGE_KEY, next);
  return next;
}

function resetContent() {
  wx.removeStorageSync(STORAGE_KEY);
  return getContent();
}

function nextId(items) {
  return items.length ? Math.max.apply(null, items.map((item) => Number(item.id) || 0)) + 1 : 1;
}

function getList(type) {
  const content = getContent();
  return content[type] || [];
}

function getItem(type, id) {
  return getList(type).find((item) => Number(item.id) === Number(id));
}

async function getItemAsync(type, id) {
  const content = await getContentAsync();
  return (content[type] || []).find((item) => Number(item.id) === Number(id));
}

function saveSection(sectionKey, data) {
  const content = getContent();
  content.sections[sectionKey] = Object.assign({}, content.sections[sectionKey], data);
  return saveContent(content);
}

function saveHome(data) {
  const content = getContent();
  content.home = Object.assign({}, content.home, data);
  return saveContent(content);
}

function saveGallery(images) {
  const content = getContent();
  content.homeGallery = images.filter(Boolean).slice(0, 9);
  return saveContent(content);
}

function saveItem(type, item) {
  const content = getContent();
  const list = content[type] || [];
  const copy = Object.assign({}, item);
  if (!copy.id) copy.id = nextId(list);
  const index = list.findIndex((row) => Number(row.id) === Number(copy.id));
  if (index >= 0) list[index] = copy;
  else list.push(copy);
  content[type] = list;
  return saveContent(content);
}

function deleteItem(type, id) {
  const content = getContent();
  content[type] = (content[type] || []).filter((item) => Number(item.id) !== Number(id));
  return saveContent(content);
}

module.exports = {
  defaultContent,
  getContent,
  getContentAsync,
  saveContent,
  resetContent,
  getList,
  getItem,
  getItemAsync,
  saveHome,
  saveGallery,
  saveSection,
  saveItem,
  deleteItem
};
