const ADMIN_PHONES = ["18982339090", "67792672", "19728723235"];
const app = getApp();

Page({
  data: {
    user: {
      nickname: "琴馆访客",
      phone: "未授权"
    },
    phoneInput: "",
    isAdmin: false
  },
  onShow() {
    wx.removeStorageSync("adminPhone");
    const phone = app.globalData.adminPhone || "";
    this.setData({
      phoneInput: phone,
      isAdmin: ADMIN_PHONES.includes(phone)
    });
  },
  inputPhone(event) {
    const phone = String(event.detail.value || "").trim();
    const isAdmin = ADMIN_PHONES.includes(phone);
    app.globalData.adminPhone = isAdmin ? phone : "";
    this.setData({ phoneInput: phone, isAdmin });
  },
  admin() {
    wx.navigateTo({ url: "/pages/admin/index" });
  },
  devSettings() {
    wx.navigateTo({ url: "/pages/dev-settings/index" });
  },
  orders() {
    wx.navigateTo({ url: "/pages/orders/list" });
  },
  custom() {
    wx.navigateTo({ url: "/pages/travel/custom" });
  }
});
