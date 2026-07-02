const { api } = require("../../services/api");
const { getStoredUser, loginWithManualProfile, normalizePhone } = require("../../utils/auth");

const ADMIN_PHONES = ["18982339090", "19728723235"];
const NO_DELETE_PHONES = ["19728723235"];

const resources = [
  { key: "courses", label: "课程" },
  { key: "stays", label: "民宿" },
  { key: "travel-routes", label: "游学" },
  { key: "articles", label: "文库" },
  { key: "home-banners", label: "首页横幅" },
  { key: "display-settings", label: "列表显示" },
  { key: "home-modules", label: "首页模块" },
  { key: "home-module-items", label: "模块条目" },
  { key: "content-sections", label: "板块顶部" },
  { key: "qinguan-media", label: "琴馆媒体" },
  { key: "website-pages", label: "展示页文字" },
  { key: "website-media", label: "展示页媒体" },
  { key: "inquiries", label: "咨询" },
  { key: "orders", label: "订单" },
  { key: "users", label: "用户" }
];

const fieldMap = {
  courses: ["title", "courseType", "price", "depositPrice", "summary", "description", "images", "status"],
  stays: ["name", "areaText", "startPrice", "summary", "description", "highlights", "images", "status"],
  "travel-routes": ["title", "routeType", "region", "days", "price", "depositPrice", "summary", "description", "highlights", "images", "longImages", "status"],
  articles: ["title", "articleType", "sourceName", "summary", "content", "guideText", "externalUrl", "images", "status"],
  "home-banners": ["title", "subtitle", "imageUrl", "linkType", "linkId", "sortOrder", "status"],
  "display-settings": ["scopeKey", "title", "cardMode", "showHero", "showItems", "sortOrder", "status"],
  "home-modules": ["moduleKey", "title", "subtitle", "heroImage", "cardMode", "showHero", "showItems", "sortOrder", "status"],
  "home-module-items": ["moduleKey", "title", "subtitle", "bodyText", "imageUrl", "linkType", "linkId", "linkUrl", "sortOrder", "status"],
  "content-sections": ["sectionKey", "title", "subtitle", "heroImage", "sortOrder", "status"],
  "qinguan-media": ["mediaType", "title", "subtitle", "imageUrl", "posterImage", "videoUrl", "sortOrder", "status"],
  "website-pages": ["pageKey", "kicker", "title", "subtitle", "bodyText", "heroImage", "sortOrder", "status"],
  "website-media": ["sectionKey", "mediaType", "title", "subtitle", "imageUrl", "posterImage", "videoUrl", "sortOrder", "status"],
  inquiries: ["inquiryType", "name", "phone", "wechat", "peopleCount", "travelTime", "regions", "budget", "message", "status", "followUpNote"],
  orders: ["orderNo", "productTitle", "productType", "contactName", "contactPhone", "totalAmount", "paidAmount", "paymentMethod", "paidAt", "paymentNote", "confirmNote", "status", "remark"],
  users: ["openid", "wechatId", "nickname", "phone", "phoneCountryCode", "gender", "orderCount", "lastOrderNo", "inquiryCount", "lastInquiryAt", "lastLoginAt", "status"]
};

const labels = {
  title: "标题",
  name: "名称",
  courseType: "课程类型",
  routeType: "路线类型",
  articleType: "文章类型",
  sourceName: "来源",
  areaText: "面积/信息",
  region: "地区",
  days: "天数",
  price: "价格",
  startPrice: "起价",
  depositPrice: "定金",
  totalAmount: "金额",
  summary: "简介",
  description: "详情",
  content: "正文",
  guideText: "导读",
  externalUrl: "外部链接",
  images: "图片，一行一个",
  longImages: "长图，一行一个",
  highlights: "亮点，一行一个",
  subtitle: "副标题",
  imageUrl: "图片地址",
  heroImage: "顶部大图",
  posterImage: "视频封面",
  videoUrl: "视频地址",
  bodyText: "正文",
  status: "状态",
  sortOrder: "排序",
  sectionKey: "板块",
  pageKey: "页面",
  mediaType: "媒体类型",
  linkType: "链接类型",
  linkId: "链接ID",
  linkUrl: "外部链接",
  moduleKey: "模块标识",
  scopeKey: "设置范围",
  cardMode: "卡片模式",
  showHero: "显示标题图片区",
  showItems: "显示子项目区",
  inquiryType: "咨询类型",
  phone: "电话",
  contactPhone: "联系电话",
  contactName: "联系人",
  wechat: "微信号",
  peopleCount: "人数",
  travelTime: "出行时间",
  regions: "地区",
  budget: "预算",
  message: "需求",
  followUpNote: "跟进备注",
  orderNo: "订单号",
  productTitle: "项目",
  productType: "项目类型",
  totalAmount: "订单总额",
  paidAmount: "已收定金",
  paymentMethod: "收款方式",
  paidAt: "收款时间",
  paymentNote: "收款备注",
  confirmNote: "确认备注",
  remark: "备注",
  openid: "OpenID",
  wechatId: "微信号",
  nickname: "昵称",
  phoneCountryCode: "区号",
  gender: "性别",
  orderCount: "订单数",
  lastOrderNo: "最近订单",
  inquiryCount: "咨询数",
  lastInquiryAt: "最近咨询",
  lastLoginAt: "最近登录"
};

const longFields = ["summary", "description", "content", "guideText", "bodyText", "message", "followUpNote", "paymentNote", "confirmNote", "remark"];
const listFields = ["images", "longImages", "highlights"];
const imageFields = ["images", "longImages", "imageUrl", "heroImage", "posterImage"];
const numberFields = ["price", "startPrice", "depositPrice", "days", "totalAmount", "sortOrder", "linkId"];
const booleanFields = ["showHero", "showItems"];
const readonlyResources = ["users"];
const noDeleteResources = ["users", "orders", "inquiries"];
const imageExtensions = ["jpg", "jpeg", "png", "webp", "gif"];

function splitList(value) {
  if (Array.isArray(value)) return value.join("\n");
  return String(value || "");
}

function parseValue(field, value) {
  if (listFields.includes(field)) return String(value || "").split("\n").map((item) => item.trim()).filter(Boolean);
  if (numberFields.includes(field)) return Number(value || 0);
  if (booleanFields.includes(field)) return value === true || String(value).toLowerCase() === "true" || String(value) === "1";
  return value;
}

function titleOf(row) {
  return row.title || row.name || row.orderNo || row.nickname || row.inquiryType || `ID ${row.id}`;
}

function imageLimit(resource, field) {
  if (field !== "images") return 1;
  if (resource === "travel-routes") return 20;
  if (resource === "stays" || resource === "rooms" || resource === "site-settings") return 9;
  return 6;
}

function imageListFromValue(value) {
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  return String(value || "").split(/[\n,，]/).map((item) => item.trim()).filter(Boolean);
}

function imageExtension(path) {
  const match = String(path || "").toLowerCase().match(/\.([a-z0-9]+)(?:\?|$)/);
  const ext = match && imageExtensions.includes(match[1]) ? match[1] : "jpg";
  return ext === "jpeg" ? "jpg" : ext;
}

Page({
  data: {
    resources,
    labels,
    active: "courses",
    rows: [],
    loading: false,
    authed: false,
    showEditor: false,
    editingId: "",
    form: {},
    fields: fieldMap.courses,
    readonly: false,
    noDelete: false,
    canDelete: true,
    uploadable: {},
    imageLists: {}
  },
  onShow() {
    this.bootstrap();
  },
  async bootstrap() {
    try {
      const result = await api.miniAdminLogin();
      this.applyAdminProfile(result.admin);
      this.setData({ authed: true });
      this.load();
    } catch (error) {
      const user = getStoredUser();
      const phone = normalizePhone(user.phone);
      if (ADMIN_PHONES.includes(phone)) {
        try {
          await loginWithManualProfile({
            nickname: user.nickname,
            phone,
            phoneCountryCode: user.phoneCountryCode || "+86",
            gender: user.gender || ""
          });
          await api.miniAdminLogin();
          this.applyAdminProfile(wx.getStorageSync("adminProfile") || {});
          this.setData({ authed: true });
          this.load();
          return;
        } catch (retryError) {
          this.setData({ authed: false });
          wx.showModal({
            title: "后台权限未生效",
            content: "当前手机号在白名单内，但后端权限接口还不可用或线上后端未更新。请先重新部署后端，并退出后重新登录。",
            showCancel: false
          });
          return;
        }
      }
      this.setData({ authed: false });
      wx.showModal({ title: "无管理权限", content: error.message || "请先用管理员手机号登录。", showCancel: false });
    }
  },
  applyAdminProfile(admin = {}) {
    const user = getStoredUser();
    const phone = normalizePhone(admin.phone || user.phone || "");
    const canDelete = admin.canDelete !== undefined ? admin.canDelete !== false : !NO_DELETE_PHONES.includes(phone);
    this.setData({
      canDelete,
      noDelete: !canDelete || noDeleteResources.includes(this.data.active)
    });
  },
  async load() {
    this.setData({ loading: true });
    try {
      const rows = await api.adminList(this.data.active);
      this.setData({ rows: rows.map((row) => Object.assign({}, row, { _title: titleOf(row) })) });
    } catch (error) {
      wx.showToast({ title: error.message || "加载失败", icon: "none" });
    } finally {
      this.setData({ loading: false });
    }
  },
  switchResource(event) {
    const active = event.currentTarget.dataset.key;
    this.setData({
      active,
      rows: [],
      fields: fieldMap[active] || [],
      readonly: readonlyResources.includes(active),
      noDelete: !this.data.canDelete || noDeleteResources.includes(active),
      showEditor: false
    });
    this.load();
  },
  openCreate() {
    const form = {};
    (fieldMap[this.data.active] || []).forEach((field) => { form[field] = ""; });
    this.setData({ editingId: "", form, uploadable: this.uploadableMap(), imageLists: this.imageListsForForm(form), showEditor: true });
  },
  openEdit(event) {
    const id = Number(event.currentTarget.dataset.id);
    const row = this.data.rows.find((item) => Number(item.id) === id) || {};
    const form = {};
    (fieldMap[this.data.active] || []).forEach((field) => {
      form[field] = listFields.includes(field) ? splitList(row[field]) : (row[field] === undefined ? "" : row[field]);
    });
    this.setData({ editingId: id, form, uploadable: this.uploadableMap(), imageLists: this.imageListsForForm(form), showEditor: true });
  },
  uploadableMap() {
    const map = {};
    (fieldMap[this.data.active] || []).forEach((field) => { map[field] = imageFields.includes(field); });
    return map;
  },
  imageListsForForm(form) {
    const lists = {};
    (fieldMap[this.data.active] || []).forEach((field) => {
      if (imageFields.includes(field)) lists[field] = imageListFromValue(form[field]);
    });
    return lists;
  },
  maxImagesForField(field) {
    return imageLimit(this.data.active, field);
  },
  setImageField(field, list) {
    const next = list.slice(0, this.maxImagesForField(field));
    const value = field === "images" ? next.join("\n") : (next[0] || "");
    this.setData({
      [`form.${field}`]: value,
      [`imageLists.${field}`]: next
    });
  },
  closeEditor() {
    this.setData({ showEditor: false });
  },
  input(event) {
    const field = event.currentTarget.dataset.field;
    const value = event.detail.value;
    const update = { [`form.${field}`]: value };
    if (imageFields.includes(field)) update[`imageLists.${field}`] = imageListFromValue(value);
    this.setData(update);
  },
  async save() {
    if (this.data.readonly) {
      wx.showToast({ title: "用户信息暂不支持编辑", icon: "none" });
      return;
    }
    const payload = {};
    this.data.fields.forEach((field) => {
      payload[field] = parseValue(field, this.data.form[field]);
    });
    wx.showLoading({ title: "保存中" });
    try {
      if (this.data.editingId) await api.adminUpdate(this.data.active, this.data.editingId, payload);
      else await api.adminCreate(this.data.active, payload);
      wx.hideLoading();
      wx.showToast({ title: "已保存" });
      this.setData({ showEditor: false });
      this.load();
    } catch (error) {
      wx.hideLoading();
      wx.showModal({ title: "保存失败", content: error.message || "请稍后重试。", showCancel: false });
    }
  },
  chooseUploadImage(event) {
    const field = event.currentTarget.dataset.field;
    const current = this.data.imageLists[field] || imageListFromValue(this.data.form[field]);
    const max = this.maxImagesForField(field);
    const remaining = max - current.length;
    if (remaining <= 0) {
      wx.showToast({ title: `最多 ${max} 张`, icon: "none" });
      return;
    }
    wx.chooseMedia({
      count: Math.min(remaining, 9),
      mediaType: ["image"],
      sizeType: ["compressed"],
      sourceType: ["album", "camera"],
      success: (res) => {
        const files = (res.tempFiles || []).filter((file) => file.tempFilePath);
        if (!files.length) return;
        if (files.length > remaining) {
          wx.showToast({ title: `最多还能选 ${remaining} 张`, icon: "none" });
        }
        this.prepareAndUploadImages(field, files.slice(0, remaining));
      }
    });
  },
  prepareAndUploadImages(field, files) {
    wx.showLoading({ title: "上传中" });
    const tasks = files.map((file, index) => () => this.compressIfNeeded(file).then((path) => this.uploadImageFile(path, index)));
    tasks.reduce((chain, task) => chain.then((urls) => task().then((url) => urls.concat(url))), Promise.resolve([]))
      .then((urls) => {
        const current = this.data.imageLists[field] || imageListFromValue(this.data.form[field]);
        this.setImageField(field, field === "images" ? current.concat(urls) : urls.slice(0, 1));
        wx.hideLoading();
        wx.showToast({ title: `已上传 ${urls.length} 张` });
      })
      .catch((error) => {
        wx.hideLoading();
        wx.showModal({ title: "上传失败", content: error.message || "请稍后重试。", showCancel: false });
      });
  },
  compressIfNeeded(file) {
    const tempPath = file.tempFilePath;
    if (!file.size || file.size <= 1500 * 1024) return Promise.resolve(tempPath);
    return new Promise((resolve) => {
      wx.compressImage({
        src: tempPath,
        quality: 72,
        success: (compressed) => resolve(compressed.tempFilePath || tempPath),
        fail: () => resolve(tempPath)
      });
    });
  },
  uploadImageFile(path, index) {
    return new Promise((resolve, reject) => {
      const fs = wx.getFileSystemManager();
      fs.readFile({
        filePath: path,
        encoding: "base64",
        success: async (res) => {
          try {
            const filename = `mini-${Date.now()}-${index}.${imageExtension(path)}`;
            const result = await api.adminUploadImage(filename, res.data);
            const url = result.url || result.path || result.publicUrl || "";
            if (!url) throw new Error("上传接口未返回图片地址");
            resolve(url);
          } catch (error) {
            reject(error);
          }
        },
        fail: () => reject(new Error("读取图片失败"))
      });
    });
  },
  moveImage(event) {
    const field = event.currentTarget.dataset.field;
    const index = Number(event.currentTarget.dataset.index);
    const direction = Number(event.currentTarget.dataset.direction);
    const list = (this.data.imageLists[field] || []).slice();
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    const temp = list[index];
    list[index] = list[target];
    list[target] = temp;
    this.setImageField(field, list);
  },
  removeImage(event) {
    const field = event.currentTarget.dataset.field;
    const index = Number(event.currentTarget.dataset.index);
    const list = (this.data.imageLists[field] || []).filter((_, itemIndex) => itemIndex !== index);
    this.setImageField(field, list);
  },
  previewImage(event) {
    const field = event.currentTarget.dataset.field;
    const current = event.currentTarget.dataset.url;
    const urls = this.data.imageLists[field] || [];
    if (urls.length) {
      wx.previewImage({
        current,
        urls
      }
      );
    }
  },
  deleteRow(event) {
    if (this.data.noDelete) {
      wx.showToast({ title: this.data.canDelete ? "当前模块不支持删除" : "当前账号不允许删除", icon: "none" });
      return;
    }
    const id = Number(event.currentTarget.dataset.id);
    wx.showModal({
      title: "删除记录",
      content: "删除后不可恢复，确认删除？",
      success: async (res) => {
        if (!res.confirm) return;
        try {
          await api.adminDelete(this.data.active, id);
          wx.showToast({ title: "已删除" });
          this.load();
        } catch (error) {
          wx.showToast({ title: error.message || "删除失败", icon: "none" });
        }
      }
    });
  },
  refresh() {
    this.load();
  },
  noop() {}
});
