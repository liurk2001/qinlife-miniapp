const { api } = require("../../services/api");
const { getItemAsync } = require("../../services/content");
const { ensureWechatLogin, getStoredUser, hasWechatAccount, isLoggedIn, normalizePhone } = require("../../utils/auth");

function findProduct(productType, productId) {
  if (productType === "course") return getItemAsync("courses", productId);
  if (productType === "room") return getItemAsync("stays", productId);
  if (productType === "travel") return getItemAsync("travel", productId);
  return undefined;
}

Page({
  data: {
    phonePrefixes: ["+86", "+852", "+853", "+886", "+1", "+44", "+61", "+81", "+82", "+65", "+60", "+66"],
    productType: "course",
    product: null,
    productTitle: "",
    productSummary: "",
    amountText: "",
    submitTip: "",
    dateText: "",
    checkInDate: "",
    checkOutDate: "",
    form: {
      contactName: "",
      phonePrefix: "+86",
      contactPhone: "",
      remark: ""
    },
    isLoggedIn: false
  },
  async onLoad(options) {
    const productType = String(options.productType || "course");
    const product = await findProduct(productType, Number(options.productId || 1));
    const amount = product ? product.depositPrice || product.price || product.startPrice || 0 : 0;
    const amountLabel = product && product.depositPrice ? "参考定金" : "参考金额";
    const dateText = options.checkInDate ? `入住：${options.checkInDate} 至 ${options.checkOutDate || ""}` : "";
    this.setData({
      productType,
      product,
      productTitle: product ? product.title || product.name : "预约订单",
      productSummary: product ? product.summary : "",
      amountText: `${amountLabel}：¥${amount}`,
      submitTip: "提交后由琴馆人工联系确认时间、房态或路线，再按沟通结果收取定金。",
      dateText,
      checkInDate: options.checkInDate || "",
      checkOutDate: options.checkOutDate || "",
      isLoggedIn: isLoggedIn()
    });
  },
  onShow() {
    const patch = { isLoggedIn: isLoggedIn() };
    if (hasWechatAccount()) {
      const user = getStoredUser();
      patch.form = Object.assign({}, this.data.form, {
        contactName: this.data.form.contactName || user.nickname || "",
        phonePrefix: user.phoneCountryCode || "+86",
        contactPhone: this.data.form.contactPhone || normalizePhone(user.phone)
      });
    }
    this.setData(patch);
  },
  input(event) {
    const field = event.currentTarget.dataset.field;
    const form = Object.assign({}, this.data.form);
    form[field] = field === "contactPhone" ? this.normalizePhone(event.detail.value) : event.detail.value;
    this.setData({ form });
  },
  normalizePhone(value) {
    const digits = String(value || "").replace(/\D/g, "");
    return this.data.form.phonePrefix === "+86" ? digits.slice(0, 11) : digits.slice(0, 20);
  },
  pickPhonePrefix(event) {
    const phonePrefix = this.data.phonePrefixes[Number(event.detail.value || 0)];
    const form = Object.assign({}, this.data.form, { phonePrefix });
    form.contactPhone = phonePrefix === "+86" ? String(form.contactPhone || "").slice(0, 11) : form.contactPhone;
    this.setData({ form });
  },
  phoneValidationMessage() {
    const phone = String(this.data.form.contactPhone || "");
    if (!phone) return "请填写联系电话";
    if (this.data.form.phonePrefix === "+86" && phone.length !== 11) return "中国大陆手机号需填写 11 位";
    return "";
  },
  async submit() {
    const { product, productType, form, checkInDate, checkOutDate } = this.data;
    if (!product) {
      wx.showToast({ title: "订单信息缺失", icon: "none" });
      return;
    }
    const phoneMessage = this.phoneValidationMessage();
    if (phoneMessage) {
      wx.showToast({ title: phoneMessage, icon: "none" });
      return;
    }
    if (!this.data.isLoggedIn) {
      try {
        await ensureWechatLogin({
          content: "登录后预约会绑定到当前账号，方便琴馆联系确认。"
        });
        this.setData({ isLoggedIn: isLoggedIn() });
      } catch (error) {
        if ((error.message || "").indexOf("请在“我的”页面") >= 0 || (error.message || "").indexOf("已取消") >= 0) {
          return;
        }
        wx.showModal({
          title: "微信登录失败",
          content: error.message || "请确认小程序 AppID 与后台配置一致后再提交。",
          showCancel: false
        });
        return;
      }
    }
    const amount = product.depositPrice || product.price || product.startPrice || 0;
    try {
      const order = await api.createOrder({
        productType,
        productId: product.id,
        productTitle: product.title || product.name,
        amountType: product.depositPrice ? "deposit" : "full",
        totalAmount: amount,
        paidAmount: 0,
        paymentChannel: "manual",
        paymentNote: "待人工确认收款",
        contactName: form.contactName,
        contactPhone: `${form.phonePrefix} ${form.contactPhone}`,
        remark: form.remark,
        checkInDate,
        checkOutDate
      });
      wx.showToast({ title: "已提交", icon: "success" });
      wx.navigateTo({ url: `/pages/orders/list?orderNo=${order.orderNo}` });
    } catch (error) {
      wx.showModal({
        title: "提交失败",
        content: error.message || "请确认已微信登录后再提交。",
        showCancel: false
      });
    }
  },
  goLogin() {
    ensureWechatLogin({
      content: "登录后预约会绑定到当前账号，方便琴馆联系确认。"
    }).then(() => {
      this.setData({ isLoggedIn: isLoggedIn() });
    }).catch(() => {});
  }
});
