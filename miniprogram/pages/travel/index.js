const { getContentAsync } = require("../../services/content");
const { ensureWechatLogin } = require("../../utils/auth");

Page({
  data: {
    routes: [],
    section: {},
    titleImage: ""
  },
  async onShow() {
    const content = await getContentAsync();
    const section = content.sections.travel;
    const titleImage = section.title === "游学旅行" ? "/assets/titles/travel-white.png" : "";
    this.setData({
      routes: content.travel,
      section,
      titleImage
    });
  },
  async custom() {
    try {
      await ensureWechatLogin({
        content: "登录后可提交私人定制需求，并在后台生成咨询记录。"
      });
    } catch (error) {
      return;
    }
    wx.navigateTo({ url: "/pages/travel/custom" });
  },
  detail(event) {
    wx.navigateTo({ url: `/pages/travel/detail?id=${event.currentTarget.dataset.id}` });
  }
});
