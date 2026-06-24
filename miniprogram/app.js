App({
  globalData: {
    adminPhone: "",
    apiBaseUrl: "",
    token: "",
    useMock: true,
    requestTimeout: 1500
  },
  onLaunch() {
    wx.removeStorageSync("adminPhone");
    const apiBaseUrl = wx.getStorageSync("qinlifeApiBaseUrl") || "";
    const apiEnabled = wx.getStorageSync("qinlifeApiEnabled") === true;
    if (apiEnabled && apiBaseUrl) {
      this.globalData.apiBaseUrl = apiBaseUrl;
      this.globalData.useMock = false;
    }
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
