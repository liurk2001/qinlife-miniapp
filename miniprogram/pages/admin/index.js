const {
  getContent,
  saveHome,
  saveGallery,
  saveSection,
  saveItem,
  deleteItem,
  resetContent
} = require("../../services/content");

const ADMIN_PHONES = ["18982339090", "67792672", "19728723235"];
const app = getApp();
const tabs = [
  { key: "home", label: "首页" },
  { key: "courses", label: "课程" },
  { key: "stays", label: "民宿" },
  { key: "travel", label: "游学" },
  { key: "articles", label: "文库" }
];
const sectionMap = {
  courses: "courses",
  stays: "stays",
  travel: "travel"
};
const maxImages = {
  courses: 6,
  stays: 9,
  travel: 20,
  articles: 6,
  home: 9
};

function listFor(content, tab) {
  if (tab === "courses") return content.courses;
  if (tab === "stays") return content.stays;
  if (tab === "travel") return content.travel;
  if (tab === "articles") return content.articles;
  return [];
}

function normalizeImages(text, limit) {
  return String(text || "")
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, limit);
}

function imagesText(images) {
  return (images || []).join("\n");
}

function prepareForm(item) {
  const form = Object.assign({}, item || {});
  form.tagsText = (form.tags || []).join("\n");
  form.highlightsText = (form.highlights || []).join("\n");
  form.description = form.description || form.content || form.guideText || "";
  form.displayName = form.title || form.name || "";
  form.displayPrice = form.price || form.startPrice || "";
  return form;
}

Page({
  data: {
    tabs,
    activeTab: "home",
    content: null,
    section: {},
    items: [],
    selectedId: "",
    form: {},
    formTitle: "",
    formPrice: "",
    homeForm: {},
    sectionForm: {},
    imagesText: "",
    isAdmin: false,
    isHomeTab: true,
    isItemTab: false,
    hasSection: false,
    isCoursesTab: false,
    isStaysTab: false,
    isTravelTab: false,
    isArticlesTab: false,
    emergencyEditEnabled: false,
    emergencyButtonText: "开启本地应急编辑",
    maxImageCount: 9
  },
  onShow() {
    this.checkAdmin();
  },
  checkAdmin() {
    wx.removeStorageSync("adminPhone");
    const phone = app.globalData.adminPhone || "";
    const isAdmin = ADMIN_PHONES.includes(phone);
    this.setData({ isAdmin });
    if (!isAdmin) {
      wx.showToast({ title: "无管理权限", icon: "none" });
      return;
    }
    this.load();
  },
  load() {
    const content = getContent();
    const activeTab = this.data.activeTab;
    const hasSection = !!sectionMap[activeTab];
    const section = hasSection ? content.sections[sectionMap[activeTab]] : {};
    const items = listFor(content, activeTab);
    const first = prepareForm(items[0] || {});
    this.setData({
      content,
      section,
      items: items.map(prepareForm),
      selectedId: first.id || "",
      form: first,
      formTitle: first.displayName,
      formPrice: first.displayPrice,
      homeForm: Object.assign({}, content.home),
      sectionForm: Object.assign({}, section),
      imagesText: activeTab === "home" ? imagesText(content.homeGallery) : imagesText(first.images),
      isHomeTab: activeTab === "home",
      isItemTab: activeTab !== "home",
      hasSection,
      isCoursesTab: activeTab === "courses",
      isStaysTab: activeTab === "stays",
      isTravelTab: activeTab === "travel",
      isArticlesTab: activeTab === "articles",
      maxImageCount: maxImages[activeTab] || 9
    });
  },
  switchTab(event) {
    this.setData({ activeTab: event.currentTarget.dataset.key });
    this.load();
  },
  toggleEmergencyEdit() {
    const enabled = !this.data.emergencyEditEnabled;
    this.setData({
      emergencyEditEnabled: enabled,
      emergencyButtonText: enabled ? "关闭本地应急编辑" : "开启本地应急编辑"
    });
  },
  selectItem(event) {
    const id = Number(event.currentTarget.dataset.id);
    const item = prepareForm(this.data.items.find((row) => Number(row.id) === id) || {});
    this.setData({
      selectedId: id,
      form: item,
      formTitle: item.displayName,
      formPrice: item.displayPrice,
      imagesText: imagesText(item.images),
      maxImageCount: maxImages[this.data.activeTab] || 9
    });
  },
  inputHome(event) {
    const field = event.currentTarget.dataset.field;
    const homeForm = Object.assign({}, this.data.homeForm);
    homeForm[field] = event.detail.value;
    this.setData({ homeForm });
  },
  inputSection(event) {
    const field = event.currentTarget.dataset.field;
    const sectionForm = Object.assign({}, this.data.sectionForm);
    sectionForm[field] = event.detail.value;
    this.setData({ sectionForm });
  },
  inputForm(event) {
    const field = event.currentTarget.dataset.field;
    const form = Object.assign({}, this.data.form);
    form[field] = event.detail.value;
    this.setData({
      form,
      formTitle: form.title || form.name || "",
      formPrice: form.price || form.startPrice || ""
    });
  },
  inputTitle(event) {
    const form = Object.assign({}, this.data.form);
    if (this.data.activeTab === "stays") form.name = event.detail.value;
    else form.title = event.detail.value;
    this.setData({ form, formTitle: event.detail.value });
  },
  inputPrice(event) {
    const form = Object.assign({}, this.data.form);
    if (this.data.activeTab === "stays") form.startPrice = event.detail.value;
    else form.price = event.detail.value;
    this.setData({ form, formPrice: event.detail.value });
  },
  inputImages(event) {
    this.setData({ imagesText: event.detail.value });
  },
  saveHome() {
    saveHome(this.data.homeForm);
    saveGallery(normalizeImages(this.data.imagesText, maxImages.home));
    wx.showToast({ title: "首页已保存" });
    this.load();
  },
  saveSection() {
    if (!sectionMap[this.data.activeTab]) return;
    saveSection(sectionMap[this.data.activeTab], this.data.sectionForm);
    wx.showToast({ title: "顶部已保存" });
    this.load();
  },
  saveItem() {
    const type = this.data.activeTab;
    if (!["courses", "stays", "travel", "articles"].includes(type)) return;
    const form = Object.assign({}, this.data.form);
    if (type === "articles") {
      form.title = form.title || "新文章";
      form.articleType = form.articleType || "original";
      form.sourceName = form.sourceName || "和合琴馆";
      form.category = form.category || "guqin";
      form.publishedAt = form.publishedAt || new Date().toISOString().slice(0, 10);
      form.content = form.description || form.content || "";
      form.guideText = form.description || form.guideText || form.summary || "";
    } else if (type === "stays") {
      form.price = Number(form.price || form.startPrice || 0);
      form.startPrice = Number(form.startPrice || form.price || 0);
      form.maxGuests = Number(form.maxGuests || 1);
      form.highlights = String(form.highlightsText || form.highlights || "").split(/[，,\\n]/).map((item) => item.trim()).filter(Boolean);
    } else {
      form.price = Number(form.price || 0);
      form.depositPrice = Number(form.depositPrice || 0);
      form.highlights = String(form.highlightsText || form.highlights || "").split(/[，,\\n]/).map((item) => item.trim()).filter(Boolean);
      form.tags = String(form.tagsText || form.tags || "").split(/[，,\\n]/).map((item) => item.trim()).filter(Boolean);
      form.days = Number(form.days || 0);
      form.signupCount = Number(form.signupCount || 0);
    }
    form.images = normalizeImages(this.data.imagesText, maxImages[type]);
    delete form.highlightsText;
    delete form.tagsText;
    delete form.displayName;
    delete form.displayPrice;
    saveItem(type, form);
    wx.showToast({ title: "条目已保存" });
    this.load();
  },
  addItem() {
    const type = this.data.activeTab;
    const base = type === "stays"
      ? { name: "新民宿条目", startPrice: 0, summary: "请填写简介", description: "请填写详情", images: [] }
      : type === "travel"
        ? { title: "新游学路线", price: 0, depositPrice: 0, region: "", days: 0, summary: "请填写简介", description: "请填写详情", images: [] }
        : type === "articles"
          ? { title: "新文库文章", articleType: "original", sourceName: "和合琴馆", category: "guqin", summary: "请填写简介", content: "请填写正文", images: [] }
          : { title: "新课程", courseType: "experience", price: 0, depositPrice: 0, summary: "请填写简介", description: "请填写详情", images: [] };
    saveItem(type, base);
    this.load();
  },
  deleteItem() {
    if (!this.data.selectedId) return;
    deleteItem(this.data.activeTab, this.data.selectedId);
    wx.showToast({ title: "已删除" });
    this.load();
  },
  chooseImage() {
    wx.chooseImage({
      count: 1,
      success: (res) => {
        const path = res.tempFilePaths[0];
        const text = this.data.imagesText ? `${this.data.imagesText}\n${path}` : path;
        this.setData({ imagesText: text });
      }
    });
  },
  resetAll() {
    resetContent();
    wx.showToast({ title: "已恢复默认" });
    this.load();
  }
});
