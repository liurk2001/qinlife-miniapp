import { api } from "../../services/api";

Page({
  data: {
    routes: [] as any[]
  },
  async onLoad() {
    this.setData({ routes: await api.getTravelRoutes() });
  },
  custom() {
    wx.navigateTo({ url: "/pages/travel/custom" });
  },
  order(event: WechatMiniprogram.TouchEvent) {
    wx.navigateTo({ url: `/pages/orders/confirm?productType=travel&productId=${event.currentTarget.dataset.id}` });
  }
});
