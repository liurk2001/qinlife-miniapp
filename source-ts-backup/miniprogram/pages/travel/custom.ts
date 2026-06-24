import { api } from "../../services/api";

Page({
  data: {
    form: {
      name: "",
      phone: "",
      wechat: "",
      peopleCount: "",
      travelTime: "",
      regions: "",
      budget: "",
      message: ""
    }
  },
  input(event: WechatMiniprogram.Input) {
    this.setData({ [`form.${event.currentTarget.dataset.field}`]: event.detail.value });
  },
  async submit() {
    await api.submitInquiry({ type: "travel", ...this.data.form });
    wx.showToast({ title: "已提交" });
    setTimeout(() => wx.navigateBack(), 700);
  }
});
