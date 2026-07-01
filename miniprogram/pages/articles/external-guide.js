const { getItemAsync } = require("../../services/content");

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
  openOriginal() {
    if (!this.data.externalUrl) {
      wx.showToast({ title: "暂未填写链接", icon: "none" });
      return;
    }
    wx.setClipboardData({
      data: this.data.externalUrl,
      success() {
        wx.showModal({
          title: "链接已复制",
          content: "公众号原文受微信 web-view 域名限制，已复制链接。请在微信聊天或浏览器中打开。",
          showCancel: false
        });
      }
    });
  },
  onShareAppMessage() {
    return {
      title: this.data.title || "文章导读",
      path: `/pages/articles/external-guide?id=${this.data.article ? this.data.article.id : ""}`,
      imageUrl: this.data.images[0] || ""
    };
  },
  goTravel() {
    wx.switchTab({ url: "/pages/travel/index" });
  }
});
