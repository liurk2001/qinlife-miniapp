const { getItemAsync } = require("../../services/content");
const { ensureWechatLogin } = require("../../utils/auth");
const { isFavorite, toggleFavorite } = require("../../utils/favorites");

Page({
  data: {
    room: null,
    infoText: "",
    isFavorite: false,
    imageSwiper: false
  },
  async onLoad(options) {
    const room = await getItemAsync("stays", Number(options.id || 1));
    const infoText = room ? `${room.areaText} · ${room.bedType} · 可住 ${room.maxGuests} 人` : "";
    this.setData({ room, infoText, isFavorite: room ? isFavorite("room", room.id) : false, imageSwiper: !!(room && room.images && room.images.length > 2) });
    this.promptLogin();
  },
  promptLogin() {
    ensureWechatLogin({
      content: "登录后可提交琴宿预约，并在“我的”查看订单进度。"
    }).catch(() => {});
  },
  async book() {
    try {
      await ensureWechatLogin({
        content: "登录后可提交琴宿预约，并在“我的”查看订单进度。"
      });
    } catch (error) {
      return;
    }
    wx.navigateTo({ url: `/pages/stays/calendar?roomId=${this.data.room.id}` });
  },
  toggleFavorite() {
    const isSaved = toggleFavorite("room", this.data.room);
    this.setData({ isFavorite: isSaved });
    wx.showToast({ title: isSaved ? "已收藏" : "已取消" });
  },
  previewImage(event) {
    const url = event.currentTarget.dataset.url;
    const urls = (this.data.room.images || []).filter(Boolean);
    if (urls.length) wx.previewImage({ current: url, urls });
  },
  onShareAppMessage() {
    const room = this.data.room || {};
    return {
      title: room.name || "文人民宿",
      path: `/pages/stays/room-detail?id=${room.id || ""}`,
      imageUrl: room.coverImage || (room.images && room.images[0]) || ""
    };
  }
});
