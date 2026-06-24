const { getItemAsync } = require("../../services/content");

Page({
  data: {
    article: null,
    title: "",
    meta: "",
    content: "",
    images: [],
    hasImages: false
  },
  async onLoad(options) {
    const article = await getItemAsync("articles", Number(options.id || 1));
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
