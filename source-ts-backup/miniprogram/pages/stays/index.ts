import { api } from "../../services/api";

Page({
  data: {
    stays: [] as any[],
    rooms: [] as any[]
  },
  async onLoad() {
    const stays = await api.getStays();
    const rooms = await api.getRooms();
    this.setData({ stays, rooms });
  },
  goRoom(event: WechatMiniprogram.TouchEvent) {
    wx.navigateTo({ url: `/pages/stays/room-detail?id=${event.currentTarget.dataset.id}` });
  }
});
