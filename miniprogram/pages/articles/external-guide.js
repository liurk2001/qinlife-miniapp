const { getItem } = require("../../services/content");

Page({
  data: {
    article: null,
    title: "",
    subtitle: "",
    guideText: "",
    externalUrl: "",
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
      subtitle: `${article.sourceName} · 外部文章导读`,
      guideText: article.guideText || article.summary || article.description || "",
      externalUrl: article.externalUrl || "",
      images,
      hasImages: images.length > 0
    });
  },
  copyLink() {
    if (!this.data.externalUrl) {
      wx.showToast({ title: "暂未填写链接", icon: "none" });
      return;
    }
    wx.setClipboardData({ data: this.data.externalUrl });
  },
  goTravel() {
    wx.switchTab({ url: "/pages/travel/index" });
  }
});
