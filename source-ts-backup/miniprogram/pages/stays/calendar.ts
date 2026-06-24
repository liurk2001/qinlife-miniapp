import { api } from "../../services/api";

Page({
  data: {
    room: null as any,
    checkInDate: "",
    checkOutDate: ""
  },
  async onLoad(options) {
    this.setData({ room: await api.getRoom(Number(options.roomId || 1)) });
  },
  setCheckIn(event: WechatMiniprogram.PickerChange) {
    this.setData({ checkInDate: event.detail.value });
  },
  setCheckOut(event: WechatMiniprogram.PickerChange) {
    this.setData({ checkOutDate: event.detail.value });
  },
  next() {
    const { room, checkInDate, checkOutDate } = this.data;
    wx.navigateTo({ url: `/pages/orders/confirm?productType=room&productId=${room.id}&checkInDate=${checkInDate}&checkOutDate=${checkOutDate}` });
  }
});
