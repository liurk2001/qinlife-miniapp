const { getContentAsync } = require("../../services/content");

Page({
  data: {
    stays: [],
    section: {},
    titleImage: ""
  },
  async onShow() {
    const content = await getContentAsync();
    const section = content.sections.stays;
    const titleImage = section.title === "文人民宿" ? "/assets/titles/stays-white.png" : "";
    this.setData({
      stays: content.stays,
      section,
      titleImage
    });
  },
  goRoom(event) {
    wx.navigateTo({ url: `/pages/stays/room-detail?id=${event.currentTarget.dataset.id}` });
  }
});
