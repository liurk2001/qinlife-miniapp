import { api } from "../../services/api";

Page({
  data: {
    article: null as any
  },
  async onLoad(options) {
    this.setData({ article: await api.getArticle(Number(options.id || 1)) });
  },
  copyLink() {
    wx.setClipboardData({ data: this.data.article.externalUrl || "" });
  },
  goTravel() {
    wx.switchTab({ url: "/pages/travel/index" });
  }
});
