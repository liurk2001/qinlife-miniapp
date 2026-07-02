const { getContentAsync } = require("../../services/content");

function cardMode(settings, key, fallback = "compact-image") {
  const mode = settings && settings[key] && settings[key].cardMode;
  return ["text-only", "compact-image", "cover-image"].includes(mode) ? mode : fallback;
}

function withCardView(item, mode) {
  const coverImage = item.coverImage || (item.images && item.images[0]) || "";
  const safeMode = coverImage ? mode : "text-only";
  return Object.assign({}, item, {
    coverImage,
    cardMode: safeMode,
    cardClass: `content-card ${safeMode}`
  });
}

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
    const mode = cardMode(content.displaySettings, "courses");
    const courses = (this.data.active ? content.courses.filter((item) => item.courseType === this.data.active) : content.courses).map((item) => withCardView(item, mode));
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
