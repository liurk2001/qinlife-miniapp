import { api } from "../../services/api";

Page({
  data: {
    article: null as any
  },
  async onLoad(options) {
    this.setData({ article: await api.getArticle(Number(options.id || 1)) });
  },
  goCourse() {
    wx.switchTab({ url: "/pages/courses/index" });
  }
});
