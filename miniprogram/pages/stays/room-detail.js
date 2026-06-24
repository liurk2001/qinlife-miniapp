const { getItemAsync } = require("../../services/content");

Page({
  data: {
    room: null,
    infoText: ""
  },
  async onLoad(options) {
    const room = await getItemAsync("stays", Number(options.id || 1));
    const infoText = room ? `${room.areaText} · ${room.bedType} · 可住 ${room.maxGuests} 人` : "";
    this.setData({ room, infoText });
  },
  book() {
    wx.navigateTo({ url: `/pages/stays/calendar?roomId=${this.data.room.id}` });
  }
});
