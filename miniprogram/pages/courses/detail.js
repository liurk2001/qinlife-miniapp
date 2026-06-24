const { getItemAsync } = require("../../services/content");

Page({
  data: {
    course: null,
    depositText: ""
  },
  async onLoad(options) {
    const course = await getItemAsync("courses", Number(options.id || 1));
    const depositText = course && course.depositPrice ? `定金：${course.depositPrice} · ${course.signupCount} 人已报名` : `定金：到店沟通 · ${course ? course.signupCount : 0} 人已报名`;
    this.setData({ course, depositText });
  },
  consult() {
    wx.navigateTo({ url: `/pages/orders/confirm?productType=course&productId=${this.data.course.id}` });
  }
});
