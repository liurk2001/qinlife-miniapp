import { api } from "../../services/api";

Page({
  data: {
    course: null as any
  },
  async onLoad(options) {
    this.setData({ course: await api.getCourse(Number(options.id || 1)) });
  },
  consult() {
    wx.navigateTo({ url: `/pages/orders/confirm?productType=course&productId=${this.data.course.id}` });
  }
});
