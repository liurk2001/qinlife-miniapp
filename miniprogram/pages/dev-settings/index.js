const ADMIN_PHONES = ["18982339090", "67792672", "19728723235"];
const CLOUDBASE_API_BASE_URL = "https://api.dlhhqg.cn/api/v1";
const app = getApp();

function cleanBaseUrl(value) {
  return String(value || "").trim().replace(/\/+$/, "");
}

Page({
  data: {
    isAdmin: false,
    apiEnabled: false,
    apiBaseUrl: "",
    statusText: "未连接后端，当前使用小程序本地内容。",
    testing: false
  },
  onShow() {
    const isAdmin = ADMIN_PHONES.includes(app.globalData.adminPhone || "");
    if (!isAdmin) {
      this.setData({ isAdmin: false });
      wx.showToast({ title: "无管理权限", icon: "none" });
      setTimeout(() => wx.navigateBack(), 500);
      return;
    }

    const apiBaseUrl = wx.getStorageSync("qinlifeApiBaseUrl") || CLOUDBASE_API_BASE_URL;
    const apiEnabled = wx.getStorageSync("qinlifeApiDisabled") !== true;
    this.setData({
      isAdmin: true,
      apiBaseUrl,
      apiEnabled,
      statusText: apiEnabled && apiBaseUrl ? "已开启后端模式。" : "未连接后端，当前使用小程序本地内容。"
    });
  },
  inputBaseUrl(event) {
    this.setData({ apiBaseUrl: event.detail.value });
  },
  toggleApi(event) {
    this.setData({ apiEnabled: !!event.detail.value });
  },
  useLocalhost() {
    this.setData({ apiBaseUrl: CLOUDBASE_API_BASE_URL });
  },
  useCloudBase() {
    this.setData({ apiBaseUrl: CLOUDBASE_API_BASE_URL, apiEnabled: true });
  },
  save() {
    const apiBaseUrl = cleanBaseUrl(this.data.apiBaseUrl);
    const apiEnabled = !!this.data.apiEnabled && !!apiBaseUrl;

    if (apiEnabled) {
      wx.setStorageSync("qinlifeApiEnabled", true);
      wx.removeStorageSync("qinlifeApiDisabled");
      wx.setStorageSync("qinlifeApiBaseUrl", apiBaseUrl);
      app.globalData.apiBaseUrl = apiBaseUrl;
      app.globalData.useMock = false;
    } else {
      wx.removeStorageSync("qinlifeApiEnabled");
      wx.setStorageSync("qinlifeApiDisabled", true);
      app.globalData.apiBaseUrl = "";
      app.globalData.useMock = true;
    }

    this.setData({
      apiBaseUrl,
      apiEnabled,
      statusText: apiEnabled ? "已保存，页面重新进入后会优先读取后端内容。" : "已切回本地内容。"
    });
    wx.showToast({ title: "已保存" });
  },
  disableRemote() {
    this.setData({ apiEnabled: false });
    this.save();
  },
  testConnection() {
    const apiBaseUrl = cleanBaseUrl(this.data.apiBaseUrl);
    if (!apiBaseUrl) {
      wx.showToast({ title: "请先填写后端地址", icon: "none" });
      return;
    }

    this.setData({ testing: true, statusText: "正在测试后端连接..." });
    wx.request({
      url: `${apiBaseUrl}/system/health`,
      method: "GET",
      timeout: app.globalData.requestTimeout || 5000,
      success: (res) => {
        const body = res.data || {};
        if (res.statusCode >= 200 && res.statusCode < 300 && body.code === 0) {
          this.setData({ statusText: "连接成功，可以开启后端模式。" });
          wx.showToast({ title: "连接成功" });
          return;
        }
        this.setData({ statusText: `连接异常：${res.statusCode}` });
        wx.showToast({ title: "连接异常", icon: "none" });
      },
      fail: () => {
        this.setData({ statusText: "连接失败，已保持本地模式可用。请检查电脑服务、局域网地址或微信调试设置。" });
        wx.showToast({ title: "连接失败", icon: "none" });
      },
      complete: () => {
        this.setData({ testing: false });
      }
    });
  }
});
