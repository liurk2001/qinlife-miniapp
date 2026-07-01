const { api } = require("../services/api");

const app = getApp();

const guestUser = {
  nickname: "琴馆访客",
  avatarUrl: "",
  phone: "未授权",
  phoneCountryCode: "+86",
  gender: "",
  wechatId: "",
  openid: ""
};

function normalizePhone(phone) {
  return String(phone || "").replace(/[^\d+]/g, "");
}

function phoneValid(phone, countryCode = "+86") {
  const value = normalizePhone(phone);
  if (countryCode === "+86") return /^1[3-9]\d{9}$/.test(value);
  return /^\d{5,20}$/.test(value);
}

function maskPhone(phone) {
  const value = normalizePhone(phone);
  if (value.length < 7) return value || "琴馆访客";
  return `${value.slice(0, 3)}****${value.slice(-4)}`;
}

function isGenericNickname(nickname) {
  const value = String(nickname || "");
  return !value || ["琴馆访客", "微信用户"].includes(value) || value.indexOf("请设置微信昵") === 0;
}

function getStoredUser() {
  return Object.assign({}, guestUser, wx.getStorageSync("user") || {});
}

function isLoggedIn() {
  return Boolean(app.globalData.token || wx.getStorageSync("token"));
}

function hasWechatAccount(user = getStoredUser()) {
  return Boolean(
    isLoggedIn() &&
    !isGenericNickname(user.nickname) &&
    phoneValid(user.phone, user.phoneCountryCode || "+86") &&
    user.gender
  );
}

function displayName(user = getStoredUser()) {
  if (!isGenericNickname(user.nickname) && phoneValid(user.phone, user.phoneCountryCode || "+86")) {
    return `${user.nickname} ${maskPhone(user.phone)}`;
  }
  if (!isGenericNickname(user.nickname)) return user.nickname;
  return "琴馆访客";
}

function storeLoginResult(result, profile = {}) {
  const resultUser = (result && result.user) || {};
  const user = Object.assign({}, guestUser, getStoredUser(), resultUser, {
    nickname: profile.nickname || resultUser.nickname || getStoredUser().nickname || guestUser.nickname,
    phone: profile.phone || resultUser.phone || getStoredUser().phone || guestUser.phone,
    phoneCountryCode: profile.phoneCountryCode || resultUser.phoneCountryCode || getStoredUser().phoneCountryCode || "+86",
    gender: profile.gender || resultUser.gender || getStoredUser().gender || "",
    wechatId: profile.wechatId || resultUser.wechatId || getStoredUser().wechatId || "",
    avatarUrl: "/assets/logo.jpg"
  });
  app.globalData.token = (result && result.token) || "";
  app.globalData.user = user;
  wx.setStorageSync("token", app.globalData.token);
  wx.setStorageSync("user", user);
  return user;
}

function loginWithManualProfile(profile = {}) {
  const payload = {
    nickname: String(profile.nickname || "").trim(),
    phone: normalizePhone(profile.phone),
    phoneCountryCode: profile.phoneCountryCode || "+86",
    gender: profile.gender || "",
    wechatId: profile.wechatId || "",
    avatarUrl: "/assets/logo.jpg"
  };
  return new Promise((resolve, reject) => {
    wx.login({
      success: async (res) => {
        if (!res.code) {
          reject(new Error("微信登录未返回 code"));
          return;
        }
        try {
          const result = await api.wechatLogin(res.code, payload);
          resolve(storeLoginResult(result, payload));
        } catch (error) {
          reject(error);
        }
      },
      fail(error) {
        reject(new Error(error.errMsg || "微信登录失败"));
      }
    });
  });
}

function ensureWechatLogin(options = {}) {
  if (hasWechatAccount()) {
    return Promise.resolve(getStoredUser());
  }
  return new Promise((resolve, reject) => {
    wx.showModal({
      title: options.title || "请先登录",
      content: options.content || "请先在“我的”页面填写昵称、手机号和性别，完成微信身份绑定。",
      confirmText: "去登录",
      cancelText: "暂不",
      success: (modal) => {
        if (!modal.confirm) {
          reject(new Error("已取消登录"));
          return;
        }
        wx.switchTab({ url: "/pages/user/index" });
        reject(new Error("请在“我的”页面完成登录"));
      },
      fail() {
        reject(new Error("微信登录提示失败"));
      }
    });
  });
}

module.exports = {
  displayName,
  guestUser,
  getStoredUser,
  hasWechatAccount,
  isGenericNickname,
  isLoggedIn,
  loginWithManualProfile,
  maskPhone,
  normalizePhone,
  phoneValid,
  ensureWechatLogin
};
