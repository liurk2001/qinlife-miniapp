const { getItemAsync } = require("../../services/content");

Page({
  data: {
    route: null,
    metaText: ""
  },
  async onLoad(options) {
    const route = await getItemAsync("travel", Number(options.id || 1));
    const metaText = route ? `${route.region} · ${route.days} 日 · 定金 ¥${route.depositPrice}` : "";
    this.setData({ route, metaText });
  },
  apply() {
    wx.navigateTo({ url: `/pages/orders/confirm?productType=travel&productId=${this.data.route.id}` });
  },
  custom() {
    wx.navigateTo({ url: "/pages/travel/custom" });
  }
});
