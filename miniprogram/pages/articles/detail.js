const { getItem } = require("../../services/content");

Page({
  data: {
    article: null,
    title: "",
    meta: "",
    content: "",
    images: [],
    hasImages: false
  },
  onLoad(options) {
    const article = getItem("articles", Number(options.id || 1));
    if (!article) {
      wx.showToast({ title: "文章不存在", icon: "none" });
      return;
    }
    const images = article.images || [];
    this.setData({
      article,
      title: article.title,
      meta: `${article.sourceName} · ${article.publishedAt || ""}`,
      content: article.content || article.description || "",
      images,
      hasImages: images.length > 0
    });
  },
  goCourse() {
    wx.switchTab({ url: "/pages/courses/index" });
  }
});
