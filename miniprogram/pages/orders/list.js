const { api } = require("../../services/api");

const statusMap = {
  pending_payment: "待确认定金",
  paid: "已收定金",
  pending_confirm: "待琴馆确认",
  confirmed: "已确认",
  completed: "已完成",
  cancelled: "已取消",
  refunded: "已退款"
};

const statusTips = {
  pending_payment: "预约已提交，琴馆会先确认时间、房态或路线，再联系收取定金。",
  paid: "琴馆已记录定金，正在确认后续安排。",
  pending_confirm: "正在等待琴馆确认最终安排。",
  confirmed: "订单已确认，请按约定时间到馆或出行。",
  completed: "订单已完成。",
  cancelled: "订单已取消。",
  refunded: "订单已退款。"
};

Page({
  data: {
    orders: [],
    orderNo: ""
  },
  onLoad(options) {
    this.setData({ orderNo: options.orderNo || "" });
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
        paidAmount: order.paidAmount || 0,
        status: order.status,
        statusText: statusMap[order.status] || order.status,
        statusTip: statusTips[order.status] || "请等待琴馆联系确认。"
      }));
      this.setData({ orders: viewOrders });
    });
  }
});
