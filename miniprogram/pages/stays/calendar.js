const { getItem } = require("../../services/content");

Page({
  data: {
    room: null,
    checkInDate: "",
    checkOutDate: "",
    checkInText: "请选择入住日期",
    checkOutText: "请选择离店日期"
  },
  onLoad(options) {
    this.setData({ room: getItem("stays", Number(options.roomId || 1)) });
  },
  setCheckIn(event) {
    this.setData({ checkInDate: event.detail.value, checkInText: event.detail.value });
  },
  setCheckOut(event) {
    this.setData({ checkOutDate: event.detail.value, checkOutText: event.detail.value });
  },
  next() {
    const { room, checkInDate, checkOutDate } = this.data;
    wx.navigateTo({ url: `/pages/orders/confirm?productType=room&productId=${room.id}&checkInDate=${checkInDate}&checkOutDate=${checkOutDate}` });
  }
});
