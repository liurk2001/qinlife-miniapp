import { api } from "../../services/api";

const statusMap: Record<string, string> = {
  pending_payment: "待支付",
  paid: "已支付",
  pending_confirm: "待确认",
  confirmed: "已确认",
  completed: "已完成",
  cancelled: "已取消"
};

Page({
  data: {
    orders: [] as any[],
    statusMap,
    payOrderNo: ""
  },
  async onLoad(options) {
    this.setData({ payOrderNo: options.payOrderNo || "" });
    await this.loadOrders();
  },
  async onShow() {
    await this.loadOrders();
  },
  async loadOrders() {
    this.setData({ orders: await api.getOrders() });
  },
  async pay(event: WechatMiniprogram.TouchEvent) {
    await api.mockPay(event.currentTarget.dataset.orderNo);
    wx.showToast({ title: "支付成功" });
    await this.loadOrders();
  }
});
