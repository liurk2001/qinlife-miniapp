const { getContentAsync } = require("../../services/content");

function asThumbs(images) {
  return (images || []).map((src) => ({ src }));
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

Page({
  data: {
    coverImage: "",
    galleryImages: [],
    galleryThumbs: [],
    galleryIndex: 0,
    home: {},
    sections: {},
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
    const galleryImages = content.homeGallery || [];
    const courses = (content.courses || []).map(withCourseView);
    const stays = (content.stays || []).map(withStayView);
    const travel = (content.travel || []).map(withTravelView);
    this.setData({
      coverImage: galleryImages[0] || "",
      galleryImages,
      galleryThumbs: asThumbs(galleryImages),
      galleryIndex: 0,
      home: content.home,
      sections: content.sections,
      coursesTitleImage: titleImage(content.sections.courses.title),
      courses,
      coursesHome: firstOrAll(courses, this.data.coursesExpanded),
      coursesMoreText: this.data.coursesExpanded ? "收起" : "更多",
      coursesHasMore: courses.length > 1,
      staysTitleImage: titleImage(content.sections.stays.title),
      stays,
      staysHome: firstOrAll(stays, this.data.staysExpanded),
      staysMoreText: this.data.staysExpanded ? "收起" : "更多",
      staysHasMore: stays.length > 1,
      travelTitleImage: titleImage(content.sections.travel.title),
      travel,
      travelHome: firstOrAll(travel, this.data.travelExpanded),
      travelMoreText: this.data.travelExpanded ? "收起" : "更多",
      travelHasMore: travel.length > 1,
      articles: (content.articles || []).slice(0, 3),
      qinguanIntro: content.home.qinguanIntro,
      hostIntro: content.home.hostIntro
    });
  },
  galleryChange(event) {
    const index = event.detail.current || 0;
    this.setData({
      galleryIndex: index,
      coverImage: this.data.galleryImages[index]
    });
  },
  previewAt(event) {
    const index = Number(event.currentTarget.dataset.index || 0);
    this.setData({
      galleryIndex: index,
      coverImage: this.data.galleryImages[index]
    });
  },
  go(event) {
    wx.navigateTo({ url: event.currentTarget.dataset.url });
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
