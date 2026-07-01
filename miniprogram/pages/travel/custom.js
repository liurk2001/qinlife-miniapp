const { api } = require("../../services/api");
const { ensureWechatLogin, getStoredUser, hasWechatAccount, normalizePhone } = require("../../utils/auth");

Page({
  data: {
    peopleOptions: ["1人", "2人", "3人", "4人", "5人", "6人", "7人", "8人", "9人"],
    phonePrefixes: ["+86", "+852", "+853", "+886", "+1", "+44", "+61", "+81", "+82", "+65", "+60", "+66"],
    regionOptions: ["西藏", "新疆", "青海", "四川", "甘肃", "内蒙古", "云南"],
    budgetOptions: ["3000-6000", "6000-8000", "8000-10000", "10000-15000"],
    needTags: ["亲子", "摄影", "写生", "徒步", "古琴体验", "诗文阅读", "寺院人文", "雪山草原", "轻松慢行", "深度小团", "避开商业路线", "适合初次高原"],
    form: {
      name: "",
      phonePrefix: "+86",
      phone: "",
      wechat: "",
      peopleCount: "",
      travelTime: "",
      regions: "",
      budget: "",
      message: ""
    }
  },
  onShow() {
    if (!hasWechatAccount()) return;
    const user = getStoredUser();
    const phonePrefix = user.phoneCountryCode || "+86";
    this.setData({
      "form.name": this.data.form.name || user.nickname || "",
      "form.phonePrefix": phonePrefix,
      "form.phone": this.data.form.phone || normalizePhone(user.phone),
      "form.wechat": this.data.form.wechat || user.wechatId || ""
    });
  },
  input(event) {
    const field = event.currentTarget.dataset.field;
    const value = field === "phone" ? this.normalizePhone(event.detail.value) : event.detail.value;
    this.setData({ [`form.${field}`]: value });
  },
  normalizePhone(value) {
    const digits = String(value || "").replace(/\D/g, "");
    return this.data.form.phonePrefix === "+86" ? digits.slice(0, 11) : digits.slice(0, 20);
  },
  pickPhonePrefix(event) {
    const phonePrefix = this.data.phonePrefixes[Number(event.detail.value || 0)];
    const phone = phonePrefix === "+86" ? String(this.data.form.phone || "").slice(0, 11) : this.data.form.phone;
    this.setData({
      "form.phonePrefix": phonePrefix,
      "form.phone": phone
    });
  },
  pickPeople(event) {
    const index = Number(event.detail.value || 0);
    this.setData({ "form.peopleCount": this.data.peopleOptions[index] });
  },
  pickTravelDate(event) {
    this.setData({ "form.travelTime": event.detail.value });
  },
  pickRegion(event) {
    const index = Number(event.detail.value || 0);
    this.setData({ "form.regions": this.data.regionOptions[index] });
  },
  pickBudget(event) {
    const index = Number(event.detail.value || 0);
    this.setData({ "form.budget": this.data.budgetOptions[index] });
  },
  addNeedTag(event) {
    const tag = event.currentTarget.dataset.tag || "";
    if (!tag) return;
    const current = String(this.data.form.message || "");
    const parts = current.split(/[，,\s]+/).filter(Boolean);
    if (parts.includes(tag)) return;
    const next = current ? `${current}，${tag}` : tag;
    this.setData({ "form.message": next });
  },
  async submit() {
    const phone = String(this.data.form.phone || "");
    if (!phone) {
      wx.showToast({ title: "请填写联系电话", icon: "none" });
      return;
    }
    if (this.data.form.phonePrefix === "+86" && phone.length !== 11) {
      wx.showToast({ title: "中国大陆手机号需填写 11 位", icon: "none" });
      return;
    }
    try {
      await ensureWechatLogin({
        content: "登录后私人定制需求会进入后台咨询列表，便于后续联系。"
      });
    } catch (error) {
      if ((error.message || "").indexOf("请在“我的”页面") >= 0 || (error.message || "").indexOf("已取消") >= 0) {
        return;
      }
      wx.showModal({
        title: "微信登录失败",
        content: error.message || "请先完成微信登录后再提交。",
        showCancel: false
      });
      return;
    }
    try {
      await api.submitInquiry(Object.assign({ type: "travel" }, this.data.form, {
        phone: `${this.data.form.phonePrefix} ${this.data.form.phone}`
      }));
      wx.showToast({ title: "已提交" });
      setTimeout(() => wx.navigateBack(), 700);
    } catch (error) {
      wx.showModal({
        title: "提交失败",
        content: error.message || "请稍后重试。",
        showCancel: false
      });
    }
  }
});
