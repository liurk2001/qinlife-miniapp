const { getItemAsync } = require("../../services/content");
const { ensureWechatLogin } = require("../../utils/auth");
const { isFavorite, toggleFavorite } = require("../../utils/favorites");

Page({
  data: {
    course: null,
    depositText: "",
    isFavorite: false,
    imageSwiper: false
  },
  async onLoad(options) {
    const course = await getItemAsync("courses", Number(options.id || 1));
    const depositText = course && course.depositPrice ? `定金：${course.depositPrice} · ${course.signupCount} 人已报名` : `定金：到店沟通 · ${course ? course.signupCount : 0} 人已报名`;
    this.setData({ course, depositText, isFavorite: course ? isFavorite("course", course.id) : false, imageSwiper: !!(course && course.images && course.images.length > 2) });
    this.promptLogin();
  },
  promptLogin() {
    ensureWechatLogin({
      content: "登录后可提交课程咨询，并在“我的”查看预约进度。"
    }).catch(() => {});
  },
  async consult() {
    try {
      await ensureWechatLogin({
        content: "登录后可提交课程咨询，并在“我的”查看预约进度。"
      });
    } catch (error) {
      return;
    }
    wx.navigateTo({ url: `/pages/orders/confirm?productType=course&productId=${this.data.course.id}` });
  },
  toggleFavorite() {
    const isSaved = toggleFavorite("course", this.data.course);
    this.setData({ isFavorite: isSaved });
    wx.showToast({ title: isSaved ? "已收藏" : "已取消" });
  },
  previewImage(event) {
    const url = event.currentTarget.dataset.url;
    const urls = (this.data.course.images || []).filter(Boolean);
    if (urls.length) wx.previewImage({ current: url, urls });
  },
  onShareAppMessage() {
    const course = this.data.course || {};
    return {
      title: course.title || "古琴课程",
      path: `/pages/courses/detail?id=${course.id || ""}`,
      imageUrl: course.coverImage || (course.images && course.images[0]) || ""
    };
  }
});
