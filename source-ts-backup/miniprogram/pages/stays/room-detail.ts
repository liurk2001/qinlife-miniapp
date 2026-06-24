import { api } from "../../services/api";

Page({
  data: {
    room: null as any
  },
  async onLoad(options) {
    this.setData({ room: await api.getRoom(Number(options.id || 1)) });
  },
  book() {
    wx.navigateTo({ url: `/pages/stays/calendar?roomId=${this.data.room.id}` });
  }
});
