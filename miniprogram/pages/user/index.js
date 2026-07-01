const {
  displayName,
  getStoredUser,
  guestUser,
  hasWechatAccount,
  loginWithManualProfile,
  normalizePhone,
  phoneValid
} = require("../../utils/auth");

const ADMIN_PHONES = ["18982339090", "19728723235"];
const app = getApp();

Page({
  data: {
    phonePrefixes: ["+86", "+852", "+853", "+886", "+1", "+44", "+61", "+81", "+82", "+65", "+60", "+66"],
    genderOptions: ["男", "女"],
    user: guestUser,
    loginMode: "游客状态",
    loggedIn: false,
    needsWechatLogin: true,
    showLoginModal: false,
    showAdmin: false,
    postLoginTarget: "",
    form: {
      nickname: "",
      phoneCountryCode: "+86",
      phone: "",
      gender: ""
    }
  },
  onShow() {
    this.refreshUser();
  },
  refreshUser() {
    const storedUser = getStoredUser();
    const accountReady = hasWechatAccount(storedUser);
    const phone = normalizePhone(storedUser.phone);
    const user = Object.assign({}, guestUser, storedUser, {
      nickname: accountReady ? displayName(storedUser) : "琴馆访客",
      avatarUrl: accountReady ? "/assets/logo.jpg" : ""
    });
    app.globalData.adminPhone = accountReady && ADMIN_PHONES.includes(phone) ? phone : "";
    this.setData({
      user,
      loggedIn: accountReady,
      needsWechatLogin: !accountReady,
      showAdmin: accountReady && ADMIN_PHONES.includes(phone),
      loginMode: accountReady ? "微信已绑定" : "游客状态",
      form: {
        nickname: accountReady ? storedUser.nickname : "",
        phoneCountryCode: storedUser.phoneCountryCode || "+86",
        phone: accountReady ? normalizePhone(storedUser.phone) : "",
        gender: storedUser.gender || ""
      }
    });
  },
  openLoginModal() {
    const storedUser = getStoredUser();
    this.setData({
      showLoginModal: true,
      form: {
        nickname: this.data.loggedIn ? storedUser.nickname : this.data.form.nickname,
        phoneCountryCode: storedUser.phoneCountryCode || this.data.form.phoneCountryCode || "+86",
        phone: this.data.loggedIn ? normalizePhone(storedUser.phone) : this.data.form.phone,
        gender: storedUser.gender || this.data.form.gender || ""
      }
    });
  },
  closeLoginModal() {
    this.setData({ showLoginModal: false, postLoginTarget: "" });
  },
  noop() {},
  input(event) {
    const field = event.currentTarget.dataset.field;
    const value = field === "phone" ? normalizePhone(event.detail.value) : String(event.detail.value || "").trim();
    this.setData({ [`form.${field}`]: value });
  },
  pickPhonePrefix(event) {
    const phoneCountryCode = this.data.phonePrefixes[Number(event.detail.value || 0)];
    const phone = phoneCountryCode === "+86" ? normalizePhone(this.data.form.phone).slice(0, 11) : normalizePhone(this.data.form.phone);
    this.setData({
      "form.phoneCountryCode": phoneCountryCode,
      "form.phone": phone
    });
  },
  pickGender(event) {
    const gender = event.currentTarget.dataset.gender || this.data.genderOptions[Number(event.detail.value || 0)];
    this.setData({ "form.gender": gender });
  },
  validateForm() {
    const form = this.data.form;
    if (!form.nickname) return "请填写昵称";
    if (!form.gender) return "请选择性别";
    if (!form.phone) return "请填写手机号";
    if (!phoneValid(form.phone, form.phoneCountryCode)) {
      return form.phoneCountryCode === "+86" ? "请填写正确的大陆手机号" : "请填写正确的电话号码";
    }
    return "";
  },
  async loginByProfile() {
    const message = this.validateForm();
    if (message) {
      wx.showToast({ title: message, icon: "none" });
      return;
    }
    wx.showLoading({ title: "正在登录" });
    try {
      await loginWithManualProfile(this.data.form);
      wx.hideLoading();
      const target = this.data.postLoginTarget;
      this.refreshUser();
      this.setData({ showLoginModal: false, postLoginTarget: "" });
      wx.showToast({ title: "登录成功" });
      if (target === "custom") {
        setTimeout(() => wx.navigateTo({ url: "/pages/travel/custom" }), 300);
      }
    } catch (error) {
      wx.hideLoading();
      wx.showModal({
        title: "登录失败",
        content: error.message || "请稍后重试。",
        showCancel: false
      });
    }
  },
  orders() {
    wx.navigateTo({ url: "/pages/orders/list" });
  },
  favorites() {
    wx.navigateTo({ url: "/pages/user/favorites" });
  },
  custom() {
    if (!this.data.loggedIn) {
      this.setData({ postLoginTarget: "custom" });
      this.openLoginModal();
      return;
    }
    wx.navigateTo({ url: "/pages/travel/custom" });
  },
  admin() {
    wx.navigateTo({ url: "/pages/admin/index" });
  },
  logout() {
    wx.showModal({
      title: "退出登录",
      content: "退出后需要重新填写登录信息。",
      confirmText: "退出",
      success: (res) => {
        if (!res.confirm) return;
        wx.removeStorageSync("token");
        wx.removeStorageSync("user");
        wx.removeStorageSync("adminPhone");
        wx.removeStorageSync("adminToken");
        wx.removeStorageSync("adminProfile");
        app.globalData.token = "";
        app.globalData.user = null;
        app.globalData.adminPhone = "";
        this.setData({
          showLoginModal: false,
          postLoginTarget: ""
        });
        this.refreshUser();
      }
    });
  }
});
