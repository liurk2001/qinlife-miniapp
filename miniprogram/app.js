App({
  globalData: {
    adminPhone: "",
    token: "",
    useMock: true
  },
  onLaunch() {
    wx.removeStorageSync("adminPhone");
    const token = wx.getStorageSync("token");
    if (token) {
      this.globalData.token = token;
    }
  },
  onHide() {
    this.globalData.adminPhone = "";
    wx.removeStorageSync("adminPhone");
  }
});
