const ADMIN_PHONES = ["18982339090", "67792672", "19728723235"];
const app = getApp();
const { api } = require("../../services/api");

Page({
  data: {
    user: {
      nickname: "琴馆访客",
      phone: "未授权",
      openid: ""
    },
    phoneInput: "",
    isAdmin: false,
    loginMode: "未登录"
  },
  onShow() {
    wx.removeStorageSync("adminPhone");
    const phone = app.globalData.adminPhone || "";
    const user = wx.getStorageSync("user") || this.data.user;
    this.setData({
      user,
      loginMode: app.globalData.token ? "已登录" : "未登录",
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
  loginByWechat() {
    wx.login({
      success: async (res) => {
        if (!res.code) {
          wx.showToast({ title: "微信登录失败", icon: "none" });
          return;
        }
        try {
          const result = await api.wechatLogin(res.code);
          app.globalData.token = result.token || "";
          wx.setStorageSync("token", app.globalData.token);
          wx.setStorageSync("user", result.user || {});
          this.setData({
            user: Object.assign({}, this.data.user, result.user || {}),
            loginMode: result.mode === "wechat" ? "微信登录" : "本地登录"
          });
          wx.showToast({ title: "登录成功" });
        } catch (error) {
          wx.showToast({ title: "登录失败", icon: "none" });
        }
      },
      fail: () => {
        wx.showToast({ title: "微信登录失败", icon: "none" });
      }
    });
  },
  bindPhone(event) {
    const detail = event.detail || {};
    if (detail.errMsg && detail.errMsg.indexOf("ok") < 0) {
      wx.showToast({ title: "未授权手机号", icon: "none" });
      return;
    }
    api.bindWechatPhone({
      code: detail.code,
      encryptedData: detail.encryptedData,
      iv: detail.iv
    }).then((result) => {
      const phone = result.phone || "";
      const user = Object.assign({}, this.data.user, result.user || {}, { phone: phone || this.data.user.phone || "已授权" });
      wx.setStorageSync("user", user);
      this.setData({ user });
      wx.showToast({ title: phone ? "手机号已绑定" : "授权已记录" });
    }).catch(() => {
      wx.showToast({ title: "手机号授权失败", icon: "none" });
    });
  },
  orders() {
    wx.navigateTo({ url: "/pages/orders/list" });
  },
  custom() {
    wx.navigateTo({ url: "/pages/travel/custom" });
  }
});
