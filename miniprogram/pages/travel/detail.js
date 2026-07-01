const { getItemAsync } = require("../../services/content");
const { ensureWechatLogin } = require("../../utils/auth");
const { isFavorite, toggleFavorite } = require("../../utils/favorites");

Page({
  data: {
    route: null,
    metaText: "",
    isFavorite: false,
    imageSwiper: false
  },
  async onLoad(options) {
    const route = await getItemAsync("travel", Number(options.id || 1));
    const metaText = route ? `${route.region} · ${route.days} 日 · 定金 ¥${route.depositPrice}` : "";
    this.setData({ route, metaText, isFavorite: route ? isFavorite("travel", route.id) : false, imageSwiper: !!(route && route.images && route.images.length > 2) });
    this.promptLogin();
  },
  promptLogin() {
    ensureWechatLogin({
      content: "登录后可提交游学咨询，并在“我的”查看预约进度。"
    }).catch(() => {});
  },
  async apply() {
    try {
      await ensureWechatLogin({
        content: "登录后可提交游学咨询，并在“我的”查看预约进度。"
      });
    } catch (error) {
      return;
    }
    wx.navigateTo({ url: `/pages/orders/confirm?productType=travel&productId=${this.data.route.id}` });
  },
  async custom() {
    try {
      await ensureWechatLogin({
        content: "登录后可提交私人定制需求，并在后台生成咨询记录。"
      });
    } catch (error) {
      return;
    }
    wx.navigateTo({ url: "/pages/travel/custom" });
  },
  toggleFavorite() {
    const isSaved = toggleFavorite("travel", this.data.route);
    this.setData({ isFavorite: isSaved });
    wx.showToast({ title: isSaved ? "已收藏" : "已取消" });
  },
  previewImage(event) {
    const url = event.currentTarget.dataset.url;
    const urls = (this.data.route.images || []).concat(this.data.route.longImages || []).filter(Boolean);
    if (urls.length) wx.previewImage({ current: url, urls });
  },
  onShareAppMessage() {
    const route = this.data.route || {};
    return {
      title: route.title || "游学旅行",
      path: `/pages/travel/detail?id=${route.id || ""}`,
      imageUrl: route.coverImage || (route.images && route.images[0]) || ""
    };
  }
});
