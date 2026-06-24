const { getContent } = require("../../services/content");

Page({
  data: {
    routes: [],
    section: {},
    titleImage: ""
  },
  onShow() {
    const content = getContent();
    const section = content.sections.travel;
    const titleImage = section.title === "游学旅行" ? "/assets/titles/travel-white.png" : "";
    this.setData({
      routes: content.travel,
      section,
      titleImage
    });
  },
  custom() {
    wx.navigateTo({ url: "/pages/travel/custom" });
  },
  detail(event) {
    wx.navigateTo({ url: `/pages/travel/detail?id=${event.currentTarget.dataset.id}` });
  }
});
