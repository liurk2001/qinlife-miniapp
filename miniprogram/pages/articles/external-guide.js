const { getItemAsync } = require("../../services/content");

Page({
  data: {
    article: null,
    title: "",
    subtitle: "",
    guideText: "",
    externalUrl: "",
    images: [],
    hasImages: false,
    sharePath: ""
  },
  async onLoad(options) {
    if (options.custom) {
      const image = options.image ? decodeURIComponent(options.image) : "";
      const images = image ? [image] : [];
      this.setData({
        article: { id: "", title: decodeURIComponent(options.title || "外部内容导读") },
        title: decodeURIComponent(options.title || "外部内容导读"),
        subtitle: "外部链接导读",
        guideText: decodeURIComponent(options.guide || ""),
        externalUrl: decodeURIComponent(options.url || ""),
        images,
        hasImages: images.length > 0,
        sharePath: `/pages/articles/external-guide?custom=1&title=${encodeURIComponent(decodeURIComponent(options.title || "外部内容导读"))}&guide=${encodeURIComponent(decodeURIComponent(options.guide || ""))}&url=${encodeURIComponent(decodeURIComponent(options.url || ""))}&image=${encodeURIComponent(image)}`
      });
      return;
    }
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
      hasImages: images.length > 0,
      sharePath: `/pages/articles/external-guide?id=${article.id}`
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
      path: this.data.sharePath || `/pages/articles/external-guide?id=${this.data.article ? this.data.article.id : ""}`,
      imageUrl: this.data.images[0] || ""
    };
  },
  goTravel() {
    wx.switchTab({ url: "/pages/travel/index" });
  }
});
