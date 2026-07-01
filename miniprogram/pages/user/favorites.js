const STORAGE_KEY = "qinlife_favorites_v1";

const pathByType = {
  course: "/pages/courses/detail",
  room: "/pages/stays/room-detail",
  travel: "/pages/travel/detail"
};

Page({
  data: {
    items: []
  },
  onShow() {
    const favorites = wx.getStorageSync(STORAGE_KEY) || {};
    const items = Object.keys(favorites)
      .map((key) => favorites[key])
      .sort((a, b) => String(b.savedAt || "").localeCompare(String(a.savedAt || "")));
    this.setData({ items });
  },
  open(event) {
    const item = event.currentTarget.dataset.item;
    const base = pathByType[item.type];
    if (!base) return;
    wx.navigateTo({ url: `${base}?id=${item.id}` });
  }
});
