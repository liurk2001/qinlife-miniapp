const { getContentAsync } = require("../../services/content");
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
    courses: [],
    section: {},
    titleImage: ""
  },
  onShow() {
    this.loadCourses();
  },
  async loadCourses() {
    const content = await getContentAsync();
    const courses = this.data.active ? content.courses.filter((item) => item.courseType === this.data.active) : content.courses;
    const section = content.sections.courses;
    const titleImage = section.title === "古琴课程" ? "/assets/titles/courses-white.png" : "";
    this.setData({ courses, section, titleImage });
  },
  changeType(event) {
    this.setData({ active: event.currentTarget.dataset.value || "" });
    void this.loadCourses();
  },
  goDetail(event) {
    wx.navigateTo({ url: `/pages/courses/detail?id=${event.currentTarget.dataset.id}` });
  }
});
