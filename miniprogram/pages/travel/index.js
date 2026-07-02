const { getContentAsync } = require("../../services/content");
const { ensureWechatLogin } = require("../../utils/auth");

function cardMode(settings, key, fallback = "cover-image") {
  const mode = settings && settings[key] && settings[key].cardMode;
  return ["text-only", "compact-image", "cover-image"].includes(mode) ? mode : fallback;
}

function withCardView(item, mode) {
  const coverImage = item.coverImage || (item.images && item.images[0]) || "";
  const safeMode = coverImage ? mode : "text-only";
  return Object.assign({}, item, {
    coverImage,
    cardMode: safeMode,
    cardClass: `content-card ${safeMode}`
  });
}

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
      routes: content.travel.map((item) => withCardView(item, cardMode(content.displaySettings, "travel"))),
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
