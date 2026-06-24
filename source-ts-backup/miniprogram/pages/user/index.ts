Page({
  data: {
    user: {
      nickname: "琴馆访客",
      phone: "未授权"
    }
  },
  orders() {
    wx.navigateTo({ url: "/pages/orders/list" });
  },
  custom() {
    wx.navigateTo({ url: "/pages/travel/custom" });
  }
});
