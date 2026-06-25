const { api } = require("../../services/api");

const statusMap = {
  pending_payment: "待支付",
  paid: "已支付",
  pending_confirm: "待确认",
  confirmed: "已确认",
  completed: "已完成",
  cancelled: "已取消",
  refunded: "已退款"
};

Page({
  data: {
    orders: [],
    payOrderNo: ""
  },
  onLoad(options) {
    this.setData({ payOrderNo: options.payOrderNo || "" });
    this.loadOrders();
  },
  loadOrders() {
    api.getOrders().then((orders) => {
      const viewOrders = orders.map((order) => ({
        id: order.id,
        orderNo: order.orderNo,
        productTitle: order.productTitle,
        contactName: order.contactName,
        contactPhone: order.contactPhone,
        totalAmount: order.totalAmount,
        status: order.status,
        statusText: statusMap[order.status] || order.status,
        canPay: order.status === "pending_payment"
      }));
      this.setData({ orders: viewOrders });
    });
  },
  pay(event) {
    api.mockPay(event.currentTarget.dataset.orderNo).then(() => {
      wx.showToast({ title: "支付成功" });
      this.loadOrders();
    });
  }
});
