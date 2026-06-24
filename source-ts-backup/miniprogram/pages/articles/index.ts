import { api } from "../../services/api";

Page({
  data: {
    articles: [] as any[]
  },
  async onLoad() {
    this.setData({ articles: await api.getArticles() });
  },
  open(event: WechatMiniprogram.TouchEvent) {
    const item = event.currentTarget.dataset.item;
    const page = item.articleType === "original" ? "detail" : "external-guide";
    wx.navigateTo({ url: `/pages/articles/${page}?id=${item.id}` });
  }
});
