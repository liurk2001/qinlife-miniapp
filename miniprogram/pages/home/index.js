const { getContentAsync } = require("../../services/content");

function asThumbs(images) {
  return (images || []).map((src) => ({ src }));
}

function bannerId(item, index) {
  const raw = String(item.id || item.imageUrl || index + 1);
  let hash = 0;
  for (let i = 0; i < raw.length; i += 1) {
    hash = ((hash << 5) - hash + raw.charCodeAt(i)) | 0;
  }
  return `banner-${index + 1}-${Math.abs(hash)}`;
}

function asBanners(content) {
  const banners = (content.homeBanners || []).filter((item) => item && item.imageUrl);
  const gallery = (content.homeGallery || []).filter(Boolean);
  const bannerImages = banners.map((item) => item.imageUrl).filter(Boolean);
  const count = Math.max(gallery.length, bannerImages.length);
  const sourceImages = Array.from({ length: count }, (_, index) => gallery[index] || bannerImages[index]).filter(Boolean);
  if (sourceImages.length) {
    return sourceImages.slice(0, 9).map((imageUrl, index) => {
      const banner = banners[index] || {};
      return Object.assign({}, banner, {
        id: banner.id || index + 1,
        title: banner.title !== undefined ? banner.title : "在琴声里生活",
        subtitle: banner.subtitle !== undefined ? banner.subtitle : "在和合琴馆，听琴、读书、会友，也把生活慢慢安放下来。",
        imageUrl: banner.imageUrl || imageUrl,
        _carouselId: bannerId(Object.assign({}, banner, { imageUrl: banner.imageUrl || imageUrl }), index)
      });
    });
  }
  return banners.slice(0, 9).map((item, index) => Object.assign({}, item, {
      _carouselId: bannerId(item, index)
  }));
}

function withCourseView(item) {
  return Object.assign({}, item, {
    priceText: `¥${item.price || 0}起`
  });
}

function withStayView(item) {
  return Object.assign({}, item, {
    priceText: `¥${item.startPrice || 0}起`
  });
}

function withTravelView(item) {
  const meta = [item.region, item.days ? `${item.days}日` : "", item.summary].filter(Boolean).join(" · ");
  return Object.assign({}, item, {
    metaText: meta,
    priceText: `¥${item.price || 0}起`
  });
}

function firstOrAll(list, expanded) {
  return expanded ? list : list.slice(0, 1);
}

function cardMode(settings, key, fallback = "compact-image") {
  const mode = settings && settings[key] && settings[key].cardMode;
  return ["text-only", "compact-image", "cover-image"].includes(mode) ? mode : fallback;
}

function moduleSetting(settings, key, fallbackSort) {
  const raw = (settings && settings[key]) || {};
  const status = String(raw.status || "active");
  return Object.assign({
    scopeKey: key,
    sortOrder: fallbackSort,
    status: "active",
    showHero: true,
    showItems: true
  }, raw, {
    isVisible: status !== "hidden" && status !== "inactive",
    showHero: raw.showHero !== false,
    showItems: raw.showItems !== false,
    sortOrder: Number(raw.sortOrder ?? fallbackSort)
  });
}

function withCardView(item, mode) {
  const coverImage = item.coverImage || item.imageUrl || (item.images && item.images[0]) || "";
  const safeMode = coverImage ? mode : "text-only";
  return Object.assign({}, item, {
    coverImage,
    cardMode: safeMode,
    cardClass: `content-card ${safeMode}`
  });
}

function withArticleView(item, mode) {
  return withCardView(Object.assign({}, item, {
    title: item.title,
    summary: [item.sourceName, item.summary].filter(Boolean).join(" · "),
    priceText: ""
  }), mode);
}

function linkForItem(item, content) {
  const type = String(item.linkType || "none");
  const id = item.linkId || "";
  if (type === "course" && id) return `/pages/courses/detail?id=${id}`;
  if (type === "stay" && id) return `/pages/stays/room-detail?id=${id}`;
  if (type === "travel" && id) return `/pages/travel/detail?id=${id}`;
  if (type === "article" && id) {
    const article = (content.articles || []).find((item) => Number(item.id) === Number(id));
    return `/pages/articles/${article && article.articleType === "original" ? "detail" : "external-guide"}?id=${id}`;
  }
  if (type === "external" && item.linkUrl) {
    const title = encodeURIComponent(item.title || "外部内容导读");
    const guide = encodeURIComponent(item.subtitle || item.bodyText || "");
    const url = encodeURIComponent(item.linkUrl);
    const image = encodeURIComponent(item.imageUrl || "");
    return `/pages/articles/external-guide?custom=1&title=${title}&guide=${guide}&url=${url}&image=${image}`;
  }
  return "";
}

function customModules(content) {
  const items = content.homeModuleItems || [];
  return (content.homeModules || [])
    .filter((module) => ["active", "published"].includes(String(module.status || "active")))
    .map((module, index) => {
      const moduleKey = String(module.moduleKey || `custom-${module.id || index + 1}`);
      const setting = moduleSetting({ [moduleKey]: module }, moduleKey, Number(module.sortOrder ?? 100 + index));
      const mode = cardMode({ [moduleKey]: module }, moduleKey, module.cardMode || "cover-image");
      const moduleItems = items
        .filter((item) => String(item.moduleKey || "") === moduleKey)
        .filter((item) => ["active", "published"].includes(String(item.status || "active")))
        .sort((a, b) => Number(a.sortOrder ?? a.id ?? 0) - Number(b.sortOrder ?? b.id ?? 0))
        .map((item) => withCardView(Object.assign({}, item, {
          summary: item.subtitle || item.bodyText || "",
          priceText: "",
          _url: linkForItem(item, content)
        }), mode));
      return {
        type: "custom",
        _key: `custom-${moduleKey}`,
        moduleKey,
        section: module,
        setting,
        items: moduleItems
      };
    });
}

function titleImage(title, type) {
  const map = {
    "和合琴馆": "/assets/titles/qinguan-dark.png",
    "古琴课程": "/assets/titles/courses-dark.png",
    "文人民宿": "/assets/titles/stays-dark.png",
    "游学旅行": "/assets/titles/travel-dark.png",
    "文库文章": "/assets/titles/articles-dark.png"
  };
  return map[title || type] || "";
}

function bannerCopy(banner) {
  return {
    bannerTitle: banner && banner.title !== undefined ? banner.title : "在琴声里生活",
    bannerSubtitle: banner && banner.subtitle !== undefined ? banner.subtitle : "在和合琴馆，听琴、读书、会友，也把生活慢慢安放下来。"
  };
}

Page({
  data: {
    coverImage: "",
    galleryBanners: [],
    galleryImages: [],
    galleryThumbs: [],
    galleryIndex: 0,
    galleryCurrentId: "",
    galleryAutoplay: true,
    home: {},
    sections: {},
    qinguanCardTitle: "琴馆介绍",
    hostsCardTitle: "主人介绍",
    courses: [],
    coursesHome: [],
    coursesExpanded: false,
    coursesMoreText: "更多",
    coursesHasMore: false,
    stays: [],
    staysHome: [],
    staysExpanded: false,
    staysMoreText: "更多",
    staysHasMore: false,
    travel: [],
    travelHome: [],
    travelExpanded: false,
    travelMoreText: "更多",
    travelHasMore: false,
    articles: [],
    articlesHome: [],
    homeModules: [],
    bannerTitle: "在琴声里生活",
    bannerSubtitle: "在和合琴馆，听琴、读书、会友，也把生活慢慢安放下来。",
    lifeTitleImage: "/assets/titles/home-life-white.png",
    qinguanTitleImage: "/assets/titles/qinguan-dark.png",
    coursesTitleImage: "",
    staysTitleImage: "",
    travelTitleImage: "",
    articlesTitleImage: "/assets/titles/articles-dark.png",
    qinguanIntro: "",
    hostIntro: ""
  },
  onShow() {
    this.loadContent();
  },
  async loadContent() {
    const content = await getContentAsync();
    const galleryBanners = asBanners(content);
    const currentId = this.data.galleryCurrentId;
    const matchedIndex = currentId ? galleryBanners.findIndex((item) => item._carouselId === currentId) : -1;
    const nextIndex = matchedIndex >= 0 ? matchedIndex : Math.min(this.data.galleryIndex, Math.max(galleryBanners.length - 1, 0));
    const currentBanner = galleryBanners[nextIndex] || galleryBanners[0] || {};
    const galleryImages = galleryBanners.map((item) => item.imageUrl);
    const courses = (content.courses || []).map(withCourseView);
    const stays = (content.stays || []).map(withStayView);
    const travel = (content.travel || []).map(withTravelView);
    const courseMode = cardMode(content.displaySettings, "home-courses");
    const stayMode = cardMode(content.displaySettings, "home-stays");
    const travelMode = cardMode(content.displaySettings, "home-travel");
    const articleMode = cardMode(content.displaySettings, "home-articles", "cover-image");
    const modules = [
      { type: "courses", _key: "home-courses", setting: moduleSetting(content.displaySettings, "home-courses", 10) },
      { type: "stays", _key: "home-stays", setting: moduleSetting(content.displaySettings, "home-stays", 20) },
      { type: "travel", _key: "home-travel", setting: moduleSetting(content.displaySettings, "home-travel", 30) },
      { type: "articles", _key: "home-articles", setting: moduleSetting(content.displaySettings, "home-articles", 40) }
    ].concat(customModules(content)).filter((item) => item.setting.isVisible).sort((a, b) => a.setting.sortOrder - b.setting.sortOrder);
    const copy = bannerCopy(currentBanner);
    this.setData({
      coverImage: currentBanner.imageUrl || galleryImages[0] || "",
      galleryBanners,
      galleryImages,
      galleryThumbs: asThumbs(galleryImages),
      galleryIndex: nextIndex,
      galleryCurrentId: currentBanner._carouselId || "",
      bannerTitle: copy.bannerTitle,
      bannerSubtitle: copy.bannerSubtitle,
      home: content.home,
      sections: content.sections,
      qinguanCardTitle: (content.sections.qinguan && content.sections.qinguan.title) || "琴馆介绍",
      hostsCardTitle: (content.sections.hosts && content.sections.hosts.title) || "主人介绍",
      coursesTitleImage: titleImage(content.sections.courses.title),
      courses,
      coursesHome: firstOrAll(courses, this.data.coursesExpanded).map((item) => withCardView(item, courseMode)),
      coursesMoreText: this.data.coursesExpanded ? "收起" : "更多",
      coursesHasMore: courses.length > 1,
      staysTitleImage: titleImage(content.sections.stays.title),
      stays,
      staysHome: firstOrAll(stays, this.data.staysExpanded).map((item) => withCardView(item, stayMode)),
      staysMoreText: this.data.staysExpanded ? "收起" : "更多",
      staysHasMore: stays.length > 1,
      travelTitleImage: titleImage(content.sections.travel.title),
      travel,
      travelHome: firstOrAll(travel, this.data.travelExpanded).map((item) => withCardView(item, travelMode)),
      travelMoreText: this.data.travelExpanded ? "收起" : "更多",
      travelHasMore: travel.length > 1,
      articlesTitleImage: titleImage(content.sections.articles.title),
      articles: content.articles || [],
      articlesHome: (content.articles || []).slice(0, 3).map((item) => withArticleView(item, articleMode)),
      homeModules: modules,
      qinguanIntro: content.home.qinguanIntro,
      hostIntro: content.home.hostIntro
    });
  },
  galleryChange(event) {
    const currentItemId = event.detail.currentItemId || "";
    const index = currentItemId
      ? this.data.galleryBanners.findIndex((item) => item._carouselId === currentItemId)
      : Number(event.detail.current || 0);
    if (index < 0 || index === this.data.galleryIndex) return;
    const banner = this.data.galleryBanners[index] || {};
    const copy = bannerCopy(banner);
    this.setData({
      galleryIndex: index,
      galleryCurrentId: banner._carouselId || "",
      coverImage: banner.imageUrl || this.data.galleryImages[index],
      bannerTitle: copy.bannerTitle,
      bannerSubtitle: copy.bannerSubtitle
    });
  },
  previewAt(event) {
    const index = Number(event.currentTarget.dataset.index || 0);
    const banner = this.data.galleryBanners[index] || {};
    const copy = bannerCopy(banner);
    this.setData({
      galleryIndex: index,
      galleryCurrentId: banner._carouselId || "",
      coverImage: banner.imageUrl || this.data.galleryImages[index],
      bannerTitle: copy.bannerTitle,
      bannerSubtitle: copy.bannerSubtitle
    });
  },
  go(event) {
    const url = event.currentTarget.dataset.url;
    if (!url) return;
    wx.navigateTo({ url });
  },
  switchTab(event) {
    wx.switchTab({ url: event.currentTarget.dataset.url });
  },
  toggleMore(event) {
    const type = event.currentTarget.dataset.type;
    const key = `${type}Expanded`;
    this.setData({ [key]: !this.data[key] }, () => {
      void this.loadContent();
    });
  },
  openArticle(event) {
    const id = event.currentTarget.dataset.id;
    const type = event.currentTarget.dataset.type;
    const page = type === "original" ? "detail" : "external-guide";
    wx.navigateTo({ url: `/pages/articles/${page}?id=${id}` });
  }
});
