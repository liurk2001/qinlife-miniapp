import { api } from "../../services/api";
Page({
  data: {
    tabs: [
      { label: "全部", value: "" },
      { label: "体验课", value: "experience" },
      { label: "考级", value: "exam" },
      { label: "教资", value: "teacher_training" },
      { label: "私教", value: "private" }
    ],
    active: "",
    courses: [] as any[]
  },
  async onLoad() {
    await this.loadCourses();
  },
  async loadCourses() {
    this.setData({ courses: await api.getCourses(this.data.active) });
  },
  async changeType(event: WechatMiniprogram.TouchEvent) {
    this.setData({ active: event.currentTarget.dataset.value || "" });
    await this.loadCourses();
  },
  goDetail(event: WechatMiniprogram.TouchEvent) {
    wx.navigateTo({ url: `/pages/courses/detail?id=${event.currentTarget.dataset.id}` });
  }
});
