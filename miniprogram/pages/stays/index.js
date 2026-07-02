const { getContentAsync } = require("../../services/content");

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
    stays: [],
    section: {},
    titleImage: ""
  },
  async onShow() {
    const content = await getContentAsync();
    const section = content.sections.stays;
    const titleImage = section.title === "文人民宿" ? "/assets/titles/stays-white.png" : "";
    this.setData({
      stays: content.stays.map((item) => withCardView(item, cardMode(content.displaySettings, "stays"))),
      section,
      titleImage
    });
  },
  goRoom(event) {
    wx.navigateTo({ url: `/pages/stays/room-detail?id=${event.currentTarget.dataset.id}` });
  }
});
