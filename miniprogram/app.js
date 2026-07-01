const DEFAULT_API_BASE_URL = "https://api.dlhhqg.cn/api/v1";

App({
  globalData: {
    adminPhone: "",
    apiBaseUrl: DEFAULT_API_BASE_URL,
    token: "",
    useMock: false,
    requestTimeout: 1800
  },
  onLaunch() {
    wx.removeStorageSync("adminPhone");
    let apiBaseUrl = wx.getStorageSync("qinlifeApiBaseUrl") || DEFAULT_API_BASE_URL;
    if (apiBaseUrl !== DEFAULT_API_BASE_URL) {
      apiBaseUrl = DEFAULT_API_BASE_URL;
      wx.setStorageSync("qinlifeApiBaseUrl", apiBaseUrl);
    }
    const apiEnabled = wx.getStorageSync("qinlifeApiEnabled") === true;
    const apiDisabled = wx.getStorageSync("qinlifeApiDisabled") === true;
    this.globalData.apiBaseUrl = apiBaseUrl;
    this.globalData.useMock = apiDisabled || (!apiEnabled && !apiBaseUrl);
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
