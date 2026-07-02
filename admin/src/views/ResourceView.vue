<template>
  <component :is="embedded ? 'div' : ShellLayout" :class="embedded ? 'embedded-resource' : ''">
    <div class="toolbar">
      <div>
        <h2>{{ title }}</h2>
        <p class="muted">核心字段可直接编辑；图片可上传、预览和逐张删除。</p>
      </div>
      <div class="toolbar-actions">
        <el-button :disabled="loading || !displayRows.length" @click="exportCsv">导出当前列表</el-button>
        <el-button type="primary" :disabled="loading" @click="openCreate">新增</el-button>
      </div>
    </div>

    <div class="panel">
      <div class="list-filter">
        <el-segmented v-if="props.resource === 'articles'" v-model="quickFilter" :options="quickFilterOptions" />
        <el-select v-else-if="quickFilterOptions.length > 1" v-model="quickFilter" class="quick-filter" placeholder="快速筛选">
          <el-option v-for="option in quickFilterOptions" :key="option.value" :label="option.label" :value="option.value" />
        </el-select>
        <el-input v-model="searchKeyword" class="search-input" clearable placeholder="搜索标题、简介、电话或备注" />
        <span class="muted result-count">共 {{ displayRows.length }} 条</span>
      </div>
      <el-table class="desktop-table" v-loading="loading" :data="displayRows" stripe>
        <el-table-column prop="id" label="ID" width="72" />
        <el-table-column v-if="isSortableResource" prop="sortOrder" label="排序" width="86">
          <template #default="{ row }">{{ sortValue(row) }}</template>
        </el-table-column>
        <el-table-column v-if="showImageColumn" label="图片" width="112">
          <template #default="{ row }">
            <img v-if="firstImage(row)" class="table-image" :src="previewUrl(firstImage(row))" :alt="row.title || row.name || '图片'" />
            <span v-else class="muted">无图</span>
          </template>
        </el-table-column>
        <el-table-column :label="mainColumnLabel" min-width="220">
          <template #default="{ row }">
            <strong>{{ row.title || row.name || row.orderNo || row.inquiryType || row.id }}</strong>
            <div class="muted">{{ row.summary || row.intro || row.contactPhone || row.phone }}</div>
          </template>
        </el-table-column>
        <el-table-column v-if="props.resource === 'articles'" label="类型" width="120">
          <template #default="{ row }">
            <el-tag effect="plain" :type="row.articleType === 'external' ? 'warning' : 'success'">{{ articleTypeLabel(row.articleType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="150">
          <template #default="{ row }">
            <el-tag v-if="row.status" :type="statusType(row.status)" effect="plain">{{ statusLabel(row.status) }}</el-tag>
            <span v-else class="muted">未设置</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="300">
          <template #default="{ row }">
            <el-button v-if="isSortableResource" size="small" :disabled="saving" @click="moveRow(row, -1)">上移</el-button>
            <el-button v-if="isSortableResource" size="small" :disabled="saving" @click="moveRow(row, 1)">下移</el-button>
            <el-button v-if="isPublishableResource" size="small" :disabled="saving" @click="toggleVisibility(row)">{{ isPublished(row) ? "隐藏" : "上架" }}</el-button>
            <el-button size="small" :disabled="saving" @click="openEdit(row)">编辑</el-button>
            <el-button v-if="canDelete" size="small" type="danger" :disabled="saving" @click="deleteRow(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div v-loading="loading" class="mobile-list">
        <article v-for="row in displayRows" :key="row.id" class="mobile-card">
          <img v-if="showImageColumn && firstImage(row)" class="mobile-card-image" :src="previewUrl(firstImage(row))" :alt="row.title || row.name || '图片'" />
          <div class="mobile-card-body">
            <div class="mobile-card-title">{{ row.title || row.name || row.orderNo || row.inquiryType || row.id }}</div>
            <div v-if="row.summary || row.intro || row.contactPhone || row.phone" class="mobile-card-summary">
              {{ row.summary || row.intro || row.contactPhone || row.phone }}
            </div>
            <div class="mobile-card-meta">
              <span>ID {{ row.id }}</span>
              <span v-if="isSortableResource">排序 {{ sortValue(row) }}</span>
              <el-tag v-if="row.status" :type="statusType(row.status)" effect="plain">{{ statusLabel(row.status) }}</el-tag>
            </div>
            <div class="mobile-card-actions">
              <el-button v-if="isSortableResource" size="small" :disabled="saving" @click="moveRow(row, -1)">上移</el-button>
              <el-button v-if="isSortableResource" size="small" :disabled="saving" @click="moveRow(row, 1)">下移</el-button>
              <el-button v-if="isPublishableResource" size="small" :disabled="saving" @click="toggleVisibility(row)">{{ isPublished(row) ? "隐藏" : "上架" }}</el-button>
              <el-button size="small" :disabled="saving" @click="openEdit(row)">编辑</el-button>
              <el-button v-if="canDelete" size="small" type="danger" :disabled="saving" @click="deleteRow(row)">删除</el-button>
            </div>
          </div>
        </article>
        <div v-if="!loading && !displayRows.length" class="mobile-empty">暂无数据</div>
      </div>
    </div>

    <el-dialog v-model="dialogVisible" class="resource-dialog" :title="editing?.id ? '编辑记录' : '新增记录'" width="min(1080px, calc(100vw - 24px))" :close-on-click-modal="!saving">
      <div class="editor-layout">
        <el-form label-position="top" class="editor-form">
          <el-alert v-if="articleHint" class="article-hint" :title="articleHint" type="info" :closable="false" show-icon />
          <el-form-item v-for="field in visibleFields" :key="field" :label="fieldLabel(field)">
            <div v-if="imageFields.includes(field)" class="image-manager">
              <el-input v-model="form[field]" type="textarea" :rows="3" placeholder="一行一张图片地址，也可以直接上传图片" />
              <div v-if="imageList(field).length" class="image-grid">
                <div
                  v-for="(url, index) in imageList(field)"
                  :key="`${url}-${index}`"
                  class="image-thumb"
                  draggable="true"
                  @dragstart="handleImageDragStart(field, index, $event)"
                  @dragover.prevent="handleImageDragOver"
                  @dragenter.prevent="handleImageDragOver"
                  @drop.prevent.stop="handleImageDrop(field, index, $event)"
                  @dragend="handleImageDragEnd"
                >
                  <img :src="previewUrl(url)" :alt="field" draggable="false" />
                  <div class="image-thumb-actions">
                    <button class="sort-image" type="button" :disabled="index === 0" @click="moveImageInField(field, index, -1)">上移</button>
                    <button class="sort-image" type="button" :disabled="index === imageList(field).length - 1" @click="moveImageInField(field, index, 1)">下移</button>
                    <button class="remove-image" type="button" @click="removeImage(field, index)">删除</button>
                  </div>
                </div>
              </div>
              <div class="image-actions">
                <input
                  class="file-input"
                  type="file"
                  multiple
                  accept="image/*,.jpg,.jpeg,.png,.webp,.gif"
                  :disabled="imageList(field).length >= maxImagesFor(field)"
                  @change="uploadFieldImage(field, $event)"
                />
                <span class="muted">{{ imageList(field).length }} / {{ maxImagesFor(field) }}</span>
              </div>
            </div>
            <div v-else-if="videoFields.includes(field)" class="image-manager">
              <el-input v-model="form[field]" placeholder="视频地址，也可以直接上传视频" />
              <video v-if="form[field]" class="video-preview" :src="previewUrl(String(form[field]))" controls playsinline></video>
              <div class="image-actions">
                <input class="file-input" type="file" accept="video/mp4,video/x-m4v,video/quicktime,video/webm,.mp4,.m4v,.mov,.webm" @change="uploadFieldVideo(field, $event)" />
                <el-button v-if="form[field]" type="danger" plain size="small" @click="removeVideo(field)">删除视频</el-button>
                <span class="muted">建议 720P，过大视频请先压缩后上传</span>
              </div>
            </div>
            <el-select v-else-if="selectOptions(field).length" v-model="form[field]" clearable filterable placeholder="请选择">
              <el-option v-for="option in selectOptions(field)" :key="option.value" :label="option.label" :value="option.value" />
            </el-select>
            <el-switch v-else-if="booleanFields.includes(field)" v-model="form[field]" active-text="是" inactive-text="否" />
            <el-input-number v-else-if="numberFields.includes(field)" v-model="form[field]" class="number-input" :min="0" controls-position="right" />
            <el-input v-else v-model="form[field]" :type="longFields.includes(field) ? 'textarea' : 'text'" :rows="field === 'content' || field === 'description' ? 5 : 3" />
          </el-form-item>
        </el-form>

        <aside v-if="showPreview || isOperationalResource" class="preview-pane">
          <div class="preview-label">{{ isOperationalResource ? "跟进记录" : "内容预览" }}</div>
          <div v-if="isOperationalResource" class="follow-panel">
            <el-alert class="article-hint" title="保存时如状态有变化，或填写了本次跟进内容，会自动追加一条记录。" type="info" :closable="false" show-icon />
            <el-input v-model="statusNote" type="textarea" :rows="4" placeholder="记录本次沟通、确认事项或后续安排" />
            <div v-if="statusLogList.length" class="timeline">
              <div v-for="(log, index) in statusLogList" :key="`${log.createdAt || index}-${index}`" class="timeline-item">
                <div class="timeline-dot"></div>
                <div class="timeline-body">
                  <div class="timeline-title">{{ statusLabel(log.toStatus || log.status || "") || "跟进" }}</div>
                  <div class="timeline-meta">{{ log.createdAt || "" }} · {{ log.operator || "管理员" }}</div>
                  <div v-if="log.note" class="timeline-note">{{ log.note }}</div>
                  <div v-if="log.fromStatus && log.toStatus" class="timeline-note muted">由 {{ statusLabel(log.fromStatus) }} 调整为 {{ statusLabel(log.toStatus) }}</div>
                </div>
              </div>
            </div>
            <div v-else class="empty-log">暂无跟进记录</div>
          </div>
          <div v-else class="mini-preview">
            <img v-if="previewImages.length" class="preview-hero" :src="previewUrl(previewImages[0])" :alt="previewTitle" />
            <div class="preview-body">
              <div class="preview-kicker">{{ previewKicker }}</div>
              <h3 :style="previewTitleStyle">{{ previewTitle || "未填写标题" }}</h3>
              <p v-if="previewSubtitle" class="preview-summary" :style="previewBodyStyle">{{ previewSubtitle }}</p>
              <div v-if="previewMeta.length" class="preview-tags">
                <span v-for="item in previewMeta" :key="item">{{ item }}</span>
              </div>
              <p v-if="previewContent" class="preview-content" :style="previewBodyStyle">{{ previewContent }}</p>
              <div v-if="props.resource === 'articles' && form.articleType === 'external'" class="preview-link">
                {{ form.externalUrl ? "阅读原文链接已填写" : "请补充阅读原文链接" }}
              </div>
              <div v-if="previewImages.length > 1" class="preview-strip">
                <img v-for="url in previewImages.slice(1, 7)" :key="url" :src="previewUrl(url)" :alt="previewTitle" />
              </div>
            </div>
          </div>
        </aside>
      </div>
      <template #footer>
        <div class="dialog-actions">
          <el-button :disabled="saving" @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="saving" @click="save">保存</el-button>
        </div>
      </template>
    </el-dialog>
  </component>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShellLayout from "./ShellLayout.vue";
import { useAuthStore } from "../stores/auth";
import { apiAssetUrl, createResource, deleteResource, listResource, updateResource, uploadImage, uploadMedia } from "../services/api";

const props = defineProps<{
  resource: string;
  title: string;
  embedded?: boolean;
}>();

const auth = useAuthStore();
const rows = ref<Record<string, any>[]>([]);
const editing = ref<Record<string, any> | null>(null);
const dialogVisible = ref(false);
const loading = ref(false);
const saving = ref(false);
const quickFilter = ref("all");
const searchKeyword = ref("");
const statusNote = ref("");
const draggingImage = ref<{ field: string; index: number } | null>(null);
const form = reactive<Record<string, any>>({});
const canDelete = computed(() => auth.canDelete);
const longFields = ["description", "detail", "content", "guideText", "message", "remark", "followUpNote", "bodyText"];
const imageFields = ["imageUrl", "coverImage", "heroImage", "images", "longImages", "galleryImages", "posterImage", "wechatQr"];
const videoFields = ["videoUrl"];
const multiImageFields = ["images", "longImages", "galleryImages"];
const numberFields = ["price", "depositPrice", "startPrice", "signupCount", "days", "maxGuests", "propertyId", "productId", "totalAmount", "paidAmount", "peopleCount", "sortOrder", "titleFontSize", "bodyFontSize", "articleFontSize"];
const listFields = ["tags", "highlights", "facilities", "images", "longImages", "galleryImages"];
const booleanFields = ["breakfastIncluded", "showHero", "showItems"];
const fieldLabels: Record<string, string> = {
  key: "配置标识",
  moduleKey: "模块标识",
  scopeKey: "设置范围",
  cardMode: "卡片模式",
  showHero: "显示标题图片区",
  showItems: "显示子项目区",
  pageKey: "页面标识",
  mediaType: "媒体类型",
  kicker: "眉题",
  bodyText: "正文/说明",
  titleFontFamily: "标题字体",
  titleFontSize: "标题字号",
  bodyFontFamily: "正文字体",
  bodyFontSize: "正文字号",
  articleFontFamily: "文章字体",
  articleFontSize: "文章字号",
  posterImage: "视频封面",
  videoUrl: "视频地址",
  role: "身份/角色",
  address: "地址",
  wechatQr: "微信二维码",
  qinguanIntro: "琴馆介绍",
  hostIntro: "主人介绍",
  galleryImages: "首页轮播图片",
  status: "状态",
  sortOrder: "排序",
  sectionKey: "板块",
  title: "标题",
  subtitle: "副标题",
  heroImage: "顶部大图",
  imageUrl: "图片",
  coverImage: "封面图",
  linkType: "跳转类型",
  linkId: "跳转 ID",
  linkUrl: "外部链接",
  name: "名称",
  hostType: "主人类型",
  tags: "标签",
  intro: "简介",
  detail: "详情",
  courseType: "课程类型",
  level: "级别",
  price: "价格",
  depositPrice: "定金",
  summary: "短简介",
  description: "详情文案",
  signupCount: "报名人数",
  images: "内容图片",
  longImages: "长图图片",
  propertyType: "民宿类型",
  areaText: "面积/规格",
  startPrice: "起价",
  highlights: "亮点",
  propertyId: "所属民宿 ID",
  bedType: "床型",
  maxGuests: "最多入住人数",
  breakfastIncluded: "是否含早",
  facilities: "设施",
  routeType: "路线类型",
  region: "地区",
  days: "天数",
  articleType: "文章类型",
  sourceName: "来源名称",
  category: "分类",
  content: "正文",
  guideText: "导读文字",
  externalUrl: "外部链接",
  publishedAt: "发布日期",
  sourceType: "来源类型",
  homepageUrl: "主页链接/备注",
  openid: "微信 OpenID",
  unionid: "微信 UnionID",
  wechatId: "微信号",
  nickname: "昵称",
  phoneCountryCode: "手机号区号",
  gender: "性别",
  phoneBoundAt: "手机号绑定时间",
  lastLoginAt: "最后登录时间",
  loginMode: "登录方式",
  phoneAuthMode: "手机号授权方式",
  orderCount: "订单数",
  lastOrderNo: "最近订单号",
  lastOrderAt: "最近订单时间",
  lastOrderTitle: "最近订单",
  lastOrderStatus: "最近订单状态",
  inquiryCount: "咨询数",
  lastInquiryAt: "最近咨询时间",
  lastInquiryType: "最近咨询类型",
  lastInquiryStatus: "最近咨询状态",
  inquiryType: "咨询类型",
  phone: "手机号",
  wechat: "微信号",
  peopleCount: "人数",
  travelTime: "出行时间",
  regions: "意向地区",
  budget: "预算",
  message: "留言",
  followUpNote: "跟进备注",
  orderNo: "订单号",
  productType: "产品类型",
  productId: "产品 ID",
  productTitle: "产品名称",
  amountType: "金额类型",
  totalAmount: "订单总额",
  paidAmount: "已付金额",
  paymentChannel: "收款渠道",
  paymentMethod: "收款方式",
  paymentNote: "收款备注",
  confirmNote: "确认备注",
  paidAt: "收款时间",
  contactName: "联系人",
  contactPhone: "联系电话",
  remark: "备注",
  qrLabel: "二维码标注"
};

const provinceOptions = [
  "北京",
  "天津",
  "河北",
  "山西",
  "内蒙古",
  "辽宁",
  "吉林",
  "黑龙江",
  "上海",
  "江苏",
  "浙江",
  "安徽",
  "福建",
  "江西",
  "山东",
  "河南",
  "湖北",
  "湖南",
  "广东",
  "广西",
  "海南",
  "重庆",
  "四川",
  "贵州",
  "云南",
  "西藏",
  "陕西",
  "甘肃",
  "青海",
  "宁夏",
  "新疆",
  "香港",
  "澳门",
  "台湾"
].map((name) => ({ label: name, value: name }));

const enumOptions: Record<string, { label: string; value: string }[]> = {
  status: [
    { label: "已发布", value: "published" },
    { label: "启用", value: "active" },
    { label: "草稿", value: "draft" },
    { label: "隐藏", value: "hidden" },
    { label: "停用", value: "inactive" }
  ],
  sectionKey: [
    { label: "琴馆介绍", value: "qinguan" },
    { label: "主人介绍", value: "hosts" },
    { label: "古琴课程", value: "courses" },
    { label: "文人民宿", value: "stays" },
    { label: "游学旅行", value: "travel" },
    { label: "琴馆空间", value: "spaces" },
    { label: "琴馆环拍", value: "video" },
    { label: "联系方式", value: "contact" }
  ],
  pageKey: [
    { label: "首屏", value: "top" },
    { label: "空间展示", value: "spaces" },
    { label: "琴馆环拍", value: "video" },
    { label: "项目概览", value: "offers" },
    { label: "联系方式", value: "contact" }
  ],
  mediaType: [
    { label: "图片", value: "image" },
    { label: "视频", value: "video" }
  ],
  titleFontFamily: [
    { label: "隶书", value: "lishu" },
    { label: "宋体", value: "songti" },
    { label: "标准黑体", value: "sans" }
  ],
  bodyFontFamily: [
    { label: "标准黑体", value: "sans" },
    { label: "宋体", value: "songti" },
    { label: "隶书", value: "lishu" }
  ],
  hostType: [
    { label: "男主人", value: "male" },
    { label: "女主人", value: "female" }
  ],
  courseType: [
    { label: "体验课", value: "experience" },
    { label: "考级课程", value: "exam" },
    { label: "教师培训", value: "teacher_training" },
    { label: "私教课", value: "private" }
  ],
  propertyType: [
    { label: "侘寂风民宿", value: "wabi_sabi_house" },
    { label: "田园小院", value: "garden_courtyard" },
    { label: "整院", value: "whole_house" },
    { label: "客房", value: "room" }
  ],
  routeType: [
    { label: "古琴游学", value: "guqin_study" },
    { label: "私人定制", value: "custom" },
    { label: "文化旅行", value: "culture_travel" }
  ],
  region: provinceOptions,
  articleType: [
    { label: "原创文章", value: "original" },
    { label: "外部导读", value: "external" }
  ],
  sourceType: [
    { label: "微信公众号", value: "wechat_mp" },
    { label: "小程序原创", value: "miniapp" },
    { label: "其他", value: "other" }
  ],
  inquiryType: [
    { label: "课程咨询", value: "course" },
    { label: "民宿咨询", value: "stay" },
    { label: "游学定制", value: "custom" }
  ],
  productType: [
    { label: "课程", value: "course" },
    { label: "民宿", value: "stay" },
    { label: "游学", value: "travel" }
  ],
  amountType: [
    { label: "全款", value: "full" },
    { label: "定金", value: "deposit" }
  ],
  linkType: [
    { label: "无跳转", value: "none" },
    { label: "课程", value: "course" },
    { label: "民宿", value: "stay" },
    { label: "游学", value: "travel" },
    { label: "文章", value: "article" },
    { label: "外部链接", value: "external" }
  ],
  scopeKey: [
    { label: "首页课程条目", value: "home-courses" },
    { label: "首页民宿条目", value: "home-stays" },
    { label: "首页游学条目", value: "home-travel" },
    { label: "首页文库文章", value: "home-articles" },
    { label: "课程列表", value: "courses" },
    { label: "民宿列表", value: "stays" },
    { label: "游学列表", value: "travel" }
  ],
  cardMode: [
    { label: "无图", value: "text-only" },
    { label: "窄图", value: "compact-image" },
    { label: "覆盖图", value: "cover-image" }
  ],
  articleFontFamily: [
    { label: "系统默认", value: "system" },
    { label: "宋体", value: "songti" },
    { label: "楷体", value: "kaiti" },
    { label: "隶书", value: "lishu" }
  ],
  paymentMethod: [
    { label: "未收款", value: "" },
    { label: "微信转账", value: "wechat_transfer" },
    { label: "现金", value: "cash" },
    { label: "银行转账", value: "bank_transfer" },
    { label: "其他", value: "other" }
  ]
};

const statusOptionsByResource: Record<string, { label: string; value: string }[]> = {
  inquiries: [
    { label: "待联系", value: "pending" },
    { label: "已联系", value: "contacted" },
    { label: "已转订单", value: "converted" },
    { label: "无效", value: "invalid" }
  ],
  orders: [
    { label: "待确认定金", value: "pending_payment" },
    { label: "已收定金", value: "paid" },
    { label: "待琴馆确认", value: "pending_confirm" },
    { label: "已确认", value: "confirmed" },
    { label: "已完成", value: "completed" },
    { label: "已取消", value: "cancelled" },
    { label: "已退款", value: "refunded" }
  ]
};

const fieldMap: Record<string, string[]> = {
  users: ["openid", "unionid", "wechatId", "nickname", "phone", "phoneCountryCode", "gender", "orderCount", "lastOrderNo", "lastOrderAt", "inquiryCount", "lastInquiryAt", "loginMode", "lastLoginAt", "status"],
  "site-settings": ["key", "qinguanIntro", "hostIntro", "galleryImages", "sortOrder", "status"],
  "display-settings": ["scopeKey", "title", "cardMode", "showHero", "showItems", "sortOrder", "status"],
  "home-modules": ["moduleKey", "title", "subtitle", "heroImage", "cardMode", "showHero", "showItems", "sortOrder", "status"],
  "home-module-items": ["moduleKey", "title", "subtitle", "bodyText", "imageUrl", "linkType", "linkId", "linkUrl", "sortOrder", "status"],
  "content-sections": ["sectionKey", "title", "subtitle", "heroImage", "sortOrder", "status"],
  "qinguan-media": ["mediaType", "title", "subtitle", "imageUrl", "posterImage", "videoUrl", "sortOrder", "status"],
  "home-banners": ["title", "subtitle", "imageUrl", "linkType", "linkId", "sortOrder", "status"],
  "website-pages": ["pageKey", "kicker", "title", "subtitle", "bodyText", "titleFontFamily", "titleFontSize", "bodyFontFamily", "bodyFontSize", "heroImage", "sortOrder", "status"],
  "website-media": ["sectionKey", "mediaType", "title", "subtitle", "imageUrl", "posterImage", "videoUrl", "sortOrder", "status"],
  "website-images": ["sectionKey", "title", "subtitle", "imageUrl", "sortOrder", "status"],
  "website-videos": ["sectionKey", "title", "subtitle", "posterImage", "videoUrl", "sortOrder", "status"],
  "website-contacts": ["name", "role", "phone", "address", "wechatQr", "qrLabel", "sortOrder", "status"],
  hosts: ["name", "hostType", "title", "tags", "intro", "detail", "coverImage", "sortOrder", "status"],
  courses: ["title", "courseType", "level", "price", "depositPrice", "summary", "description", "signupCount", "images", "sortOrder", "status"],
  stays: ["name", "propertyType", "areaText", "summary", "description", "startPrice", "highlights", "images", "sortOrder", "status"],
  rooms: ["propertyId", "name", "areaText", "bedType", "maxGuests", "breakfastIncluded", "price", "depositPrice", "summary", "description", "facilities", "images", "sortOrder", "status"],
  "travel-routes": ["title", "routeType", "region", "days", "price", "depositPrice", "summary", "highlights", "signupCount", "images", "longImages", "sortOrder", "status"],
  articles: ["title", "articleType", "sourceName", "category", "summary", "content", "guideText", "externalUrl", "articleFontFamily", "articleFontSize", "publishedAt", "images", "sortOrder", "status"],
  "content-sources": ["name", "sourceType", "description", "homepageUrl", "sortOrder", "status"],
  inquiries: ["inquiryType", "name", "phone", "wechat", "peopleCount", "travelTime", "regions", "budget", "message", "status", "followUpNote"],
  orders: ["orderNo", "productType", "productId", "productTitle", "amountType", "totalAmount", "paidAmount", "paymentMethod", "paidAt", "paymentNote", "confirmNote", "contactName", "contactPhone", "status", "remark"]
};

const requiredFieldsByResource: Record<string, string[]> = {
  users: ["openid"],
  "site-settings": ["key", "qinguanIntro"],
  "display-settings": ["scopeKey", "cardMode"],
  "home-modules": ["moduleKey", "title"],
  "home-module-items": ["moduleKey", "title"],
  "content-sections": ["sectionKey", "title"],
  "qinguan-media": ["mediaType", "title"],
  "home-banners": ["imageUrl"],
  "website-pages": ["pageKey", "title"],
  "website-media": ["sectionKey", "mediaType", "title"],
  "website-images": ["sectionKey", "title", "imageUrl"],
  "website-videos": ["sectionKey", "title", "videoUrl"],
  "website-contacts": ["name", "phone"],
  hosts: ["name", "hostType"],
  courses: ["title", "courseType", "summary"],
  stays: ["name", "summary"],
  rooms: ["propertyId", "name", "price"],
  "travel-routes": ["title", "routeType", "region", "summary"],
  articles: ["title", "articleType", "summary"],
  "content-sources": ["name", "sourceType"],
  inquiries: ["inquiryType", "name", "phone"],
  orders: ["orderNo", "productType", "productTitle", "totalAmount"]
};

const resourceAliases: Record<string, { apiResource: string; mediaType?: string }> = {
  "website-images": { apiResource: "website-media", mediaType: "image" },
  "website-videos": { apiResource: "website-media", mediaType: "video" }
};
const resourceConfig = computed(() => resourceAliases[props.resource] || { apiResource: props.resource });
const apiResource = computed(() => resourceConfig.value.apiResource);
const lockedMediaType = computed(() => resourceConfig.value.mediaType || "");
const fields = computed(() => fieldMap[props.resource] || []);
const visibleFields = computed(() => {
  if (props.resource !== "articles") return fields.value;
  const common = ["title", "articleType", "sourceName", "category", "summary"];
  const tail = ["articleFontFamily", "articleFontSize", "publishedAt", "images", "sortOrder", "status"];
  if (form.articleType === "external") return [...common, "guideText", "externalUrl", ...tail];
  return [...common, "content", ...tail];
});
const displayRows = computed(() => {
  const keyword = searchKeyword.value.trim().toLowerCase();
  return orderedRows.value.filter((row) => {
    if (lockedMediaType.value && String(row.mediaType || "") !== lockedMediaType.value) return false;
    const field = quickFilterField.value;
    const matchedQuickFilter = quickFilter.value === "all" || !field || String(row[field] || "") === quickFilter.value;
    if (!matchedQuickFilter) return false;
    if (!keyword) return true;
    return searchableText(row).includes(keyword);
  });
});
const orderedRows = computed(() => [...rows.value].sort((a, b) => sortValue(a) - sortValue(b)));
const mainColumnLabel = computed(() => (props.resource === "orders" ? "订单" : props.resource === "inquiries" ? "咨询" : "名称"));
const showImageColumn = computed(() => fields.value.some((field) => imageFields.includes(field)));
const sortableResources = ["site-settings", "display-settings", "home-modules", "home-module-items", "content-sections", "qinguan-media", "home-banners", "website-pages", "website-media", "website-images", "website-videos", "website-contacts", "hosts", "courses", "stays", "rooms", "travel-routes", "articles", "content-sources"];
const publishableResources = sortableResources;
const activeStatusResources = ["site-settings", "display-settings", "home-modules", "home-module-items", "content-sections", "qinguan-media", "home-banners", "content-sources", "website-pages", "website-media", "website-images", "website-videos", "website-contacts"];
const isSortableResource = computed(() => sortableResources.includes(props.resource));
const isPublishableResource = computed(() => publishableResources.includes(props.resource));
const isOperationalResource = computed(() => props.resource === "inquiries" || props.resource === "orders");
const quickFilterField = computed(() => {
  if (props.resource === "articles") return "articleType";
  if (props.resource === "courses") return "courseType";
  if (props.resource === "stays") return "propertyType";
  if (props.resource === "travel-routes") return "routeType";
  if (props.resource === "hosts") return "hostType";
  if (props.resource === "content-sections") return "sectionKey";
  if (props.resource === "display-settings") return "scopeKey";
  if (props.resource === "home-modules" || props.resource === "home-module-items") return "moduleKey";
  if (props.resource === "website-pages") return "pageKey";
  if (props.resource === "website-media") return "mediaType";
  if (props.resource === "website-images" || props.resource === "website-videos") return "sectionKey";
  if (props.resource === "content-sources") return "sourceType";
  if (props.resource === "inquiries" || props.resource === "orders") return "status";
  if (fields.value.includes("status")) return "status";
  return "";
});
const quickFilterOptions = computed(() => {
  const field = quickFilterField.value;
  if (!field) return [];
  const baseLabel = props.resource === "articles" ? "全部文章" : "全部";
  return [{ label: baseLabel, value: "all" }, ...filterOptionsFor(field)];
});
const previewableResources = ["site-settings", "content-sections", "qinguan-media", "home-banners", "website-pages", "website-media", "website-images", "website-videos", "website-contacts", "hosts", "courses", "stays", "rooms", "travel-routes", "articles"];
const showPreview = computed(() => previewableResources.includes(props.resource));
const previewTitle = computed(() => String(form.title || form.name || sectionLabel(String(form.sectionKey || "")) || form.key || ""));
const previewKicker = computed(() => {
  if (props.resource === "site-settings") return "首页";
  if (props.resource === "content-sections") return sectionLabel(String(form.sectionKey || "")) || "板块顶部";
  if (props.resource === "website-pages") return optionLabel("pageKey", String(form.pageKey || "")) || "宣传页";
  if (props.resource === "website-media") return optionLabel("mediaType", String(form.mediaType || "")) || "宣传媒体";
  if (props.resource === "website-images") return "宣传页图片";
  if (props.resource === "website-videos") return "宣传页视频";
  if (props.resource === "website-contacts") return "联系方式";
  if (props.resource === "articles") return form.articleType === "external" ? "外部导读" : "原创文章";
  if (props.resource === "courses") return optionLabel("courseType", String(form.courseType || "")) || "古琴课程";
  if (props.resource === "stays" || props.resource === "rooms") return "文人民宿";
  if (props.resource === "travel-routes") return "游学旅行";
  if (props.resource === "hosts") return optionLabel("hostType", String(form.hostType || "")) || "主人介绍";
  return props.title;
});
const previewSubtitle = computed(() => String(form.subtitle || form.summary || form.intro || form.areaText || ""));
const previewContent = computed(() => {
  if (props.resource === "articles" && form.articleType === "external") return String(form.guideText || "");
  return String(form.description || form.detail || form.content || form.guideText || form.qinguanIntro || form.hostIntro || "");
});
const previewFontMap: Record<string, string> = {
  lishu: "\"LiSu\", \"STLiti\", \"FZLiShu-S01\", \"Baoli SC\", \"Songti SC\", serif",
  kaiti: "\"STKaiti\", \"Kaiti SC\", \"KaiTi\", serif",
  songti: "\"Songti SC\", \"STSong\", \"Noto Serif CJK SC\", serif",
  sans: "\"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", sans-serif",
  system: "\"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", sans-serif"
};
const previewTitleStyle = computed(() => ({
  fontFamily: previewFontMap[String(form.titleFontFamily || "")] || undefined,
  fontSize: form.titleFontSize ? `${Number(form.titleFontSize)}px` : undefined
}));
const previewBodyStyle = computed(() => ({
  fontFamily: previewFontMap[String(form.articleFontFamily || form.bodyFontFamily || "")] || undefined,
  fontSize: form.articleFontSize ? `${Number(form.articleFontSize)}px` : form.bodyFontSize ? `${Number(form.bodyFontSize)}px` : undefined
}));
const previewImages = computed(() => {
  const direct = [form.heroImage, form.coverImage, form.imageUrl, form.posterImage, form.wechatQr].map((item) => String(item || "").trim()).filter(Boolean);
  const gallery = parseListValue(form.galleryImages);
  const images = parseListValue(form.images);
  return [...direct, ...gallery, ...images].slice(0, imageLimit(props.resource, gallery.length ? "galleryImages" : "images"));
});
const previewMeta = computed(() => {
  const items: string[] = [];
  if (form.price || form.startPrice) items.push(`￥${form.price || form.startPrice}`);
  if (form.depositPrice) items.push(`定金 ￥${form.depositPrice}`);
  if (form.days) items.push(`${form.days} 天`);
  if (form.level) items.push(`级别 ${form.level}`);
  if (form.region) items.push(String(form.region));
  if (form.publishedAt) items.push(String(form.publishedAt));
  if (form.status) items.push(statusLabel(String(form.status)));
  return items;
});
const articleHint = computed(() => {
  if (props.resource !== "articles") return "";
  if (form.articleType === "external") return "外部导读只在小程序内展示导读文字，点击阅读原文时再跳转或复制公众号链接。";
  return "原创文章会在小程序内阅读，请在正文里放完整内容。";
});
const statusLogList = computed(() => {
  const logs = Array.isArray(editing.value?.statusLogs) ? editing.value.statusLogs : [];
  return [...logs].reverse() as Record<string, string>[];
});

function imageLimit(resource: string, field: string) {
  if (!multiImageFields.includes(field)) return 1;
  if (resource === "travel-routes") return 20;
  if (resource === "stays" || resource === "rooms" || resource === "site-settings") return 9;
  return 6;
}

function filterOptionsFor(field: string) {
  if (field === "status") return statusOptionsByResource[props.resource] || enumOptions.status;
  return enumOptions[field] || [];
}

async function load() {
  loading.value = true;
  try {
    rows.value = await listResource(apiResource.value);
  } catch (error) {
    rows.value = [];
    ElMessage.error(errorMessage(error, "加载失败，请确认后端服务已启动"));
  } finally {
    loading.value = false;
  }
}

function resetForm(row: Record<string, any> = {}) {
  statusNote.value = "";
  Object.keys(form).forEach((key) => delete form[key]);
  fields.value.forEach((field) => {
    const value = row[field];
    if (listFields.includes(field)) {
      form[field] = Array.isArray(value) ? value.join("\n") : value ?? "";
      return;
    }
    if (numberFields.includes(field)) {
      form[field] = value === undefined || value === null || value === "" ? 0 : Number(value);
      return;
    }
    if (booleanFields.includes(field)) {
      if (props.resource === "display-settings" && (field === "showHero" || field === "showItems") && value === undefined) {
        form[field] = true;
        return;
      }
      form[field] = value === true || value === "true" || value === "1";
      return;
    }
    form[field] = typeof value === "object" && value !== null ? JSON.stringify(value) : value ?? "";
  });
  if (lockedMediaType.value) {
    form.mediaType = lockedMediaType.value;
  }
  applyDefaultValues(row);
}

function sortValue(row: Record<string, any>) {
  const explicit = Number(row.sortOrder);
  if (Number.isFinite(explicit) && explicit > 0) return explicit;
  const id = Number(row.id);
  return Number.isFinite(id) ? id * 10 : 9999;
}

function nextSortOrder() {
  return rows.value.length ? Math.max(...rows.value.map(sortValue)) + 10 : 10;
}

function parseListValue(value: unknown) {
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  const text = String(value || "").trim();
  if (!text) return [];
  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
  } catch {
    // Plain newline/comma input is the common editing path.
  }
  return text.split(/[，,\n]/).map((item) => item.trim()).filter(Boolean);
}

function setImageList(field: string, images: string[]) {
  const next = images.slice(0, maxImagesFor(field));
  form[field] = multiImageFields.includes(field) ? next.join("\n") : next[0] || "";
}

function imageList(field: string) {
  return parseListValue(form[field]);
}

function maxImagesFor(field: string) {
  return imageLimit(props.resource, field);
}

function previewUrl(url: string) {
  return apiAssetUrl(url);
}

function firstImage(row: Record<string, any>) {
  const direct = row.coverImage || row.heroImage || row.imageUrl || row.posterImage || row.wechatQr;
  if (direct) return String(direct);
  const images = parseListValue(row.images || row.galleryImages);
  return images[0] || "";
}

function fieldLabel(field: string) {
  return fieldLabels[field] || field;
}

function searchableText(row: Record<string, any>) {
  return [
    row.id,
    row.title,
    row.name,
    row.orderNo,
    row.productTitle,
    row.summary,
    row.intro,
    row.description,
    row.detail,
    row.content,
    row.guideText,
    row.sourceName,
    row.category,
    row.region,
    row.phone,
    row.contactPhone,
    row.wechat,
    row.message,
    row.remark,
    row.followUpNote,
    row.statusLogs
  ].filter((item) => item !== undefined && item !== null).join(" ").toLowerCase();
}

function optionLabel(field: string, value: string) {
  return (enumOptions[field] || []).find((option) => option.value === value)?.label || value;
}

function articleTypeLabel(value: string) {
  return optionLabel("articleType", value || "original") || "原创文章";
}

function sectionLabel(value: string) {
  return optionLabel("sectionKey", value);
}

function selectOptions(field: string) {
  if (field === "status") return statusOptionsByResource[props.resource] || enumOptions.status;
  return enumOptions[field] || [];
}

function statusLabel(status: string) {
  const allOptions = [...enumOptions.status, ...(statusOptionsByResource.inquiries || []), ...(statusOptionsByResource.orders || [])];
  return allOptions.find((option) => option.value === status)?.label || status;
}

function statusType(status: string) {
  if (["published", "active", "paid", "confirmed", "completed", "contacted", "converted"].includes(status)) return "success";
  if (["pending", "pending_payment", "pending_confirm", "draft"].includes(status)) return "warning";
  if (["cancelled", "invalid", "hidden", "inactive", "refunded"].includes(status)) return "info";
  return "";
}

function visibleStatusForResource() {
  return activeStatusResources.includes(props.resource) ? "active" : "published";
}

function isPublished(row: Record<string, any>) {
  return ["published", "active"].includes(String(row.status || visibleStatusForResource()));
}

function errorMessage(error: unknown, fallback: string) {
  const anyError = error as { response?: { data?: { message?: string } }; message?: string };
  return anyError?.response?.data?.message || anyError?.message || fallback;
}

function isBlank(value: unknown) {
  return value === undefined || value === null || String(value).trim() === "";
}

function validateForm() {
  const requiredFields = requiredFieldsByResource[props.resource] || [];
  const missing = requiredFields.filter((field) => isBlank(form[field]));
  if (missing.length) {
    return `请填写：${missing.map(fieldLabel).join("、")}`;
  }

  const invalidNumbers = fields.value.filter((field) => numberFields.includes(field) && !Number.isFinite(Number(form[field])));
  if (invalidNumbers.length) {
    return `数字格式不正确：${invalidNumbers.map(fieldLabel).join("、")}`;
  }

  const overflowImages = fields.value.filter((field) => imageFields.includes(field) && imageList(field).length > maxImagesFor(field));
  if (overflowImages.length) {
    return `图片数量超过上限：${overflowImages.map(fieldLabel).join("、")}`;
  }

  if (props.resource === "articles" && form.articleType === "external" && isBlank(form.externalUrl)) {
    return "外部导读文章请填写外部链接";
  }

  if (props.resource === "articles" && form.articleType !== "external" && isBlank(form.content)) {
    return "原创文章请填写正文";
  }

  return "";
}

function applyDefaultValues(row: Record<string, any>) {
  if (!row.id && isSortableResource.value) {
    form.sortOrder = form.sortOrder || nextSortOrder();
  }
  if (!row.id && isPublishableResource.value) {
    form.status = form.status || visibleStatusForResource();
  }
  if (props.resource === "display-settings" && !row.id) {
    form.cardMode = form.cardMode || "compact-image";
    form.showHero = form.showHero !== false;
    form.showItems = form.showItems !== false;
  }
  if (props.resource === "home-modules" && !row.id) {
    form.cardMode = form.cardMode || "cover-image";
    form.showHero = form.showHero !== false;
    form.showItems = form.showItems !== false;
    form.status = form.status || "active";
  }
  if (props.resource === "home-module-items" && !row.id) {
    form.linkType = form.linkType || "none";
    form.status = form.status || "active";
  }
  if (props.resource !== "articles" || row.id) return;
  form.articleType = form.articleType || "original";
  form.sourceName = form.sourceName || "和合琴馆";
  form.category = form.category || "guqin";
  form.articleFontFamily = form.articleFontFamily || "system";
  form.articleFontSize = form.articleFontSize || 31;
  form.publishedAt = form.publishedAt || new Date().toISOString().slice(0, 10);
}

function normalizeForm() {
  const payload = Object.fromEntries(
    Object.entries(form).map(([key, value]) => {
      if (numberFields.includes(key)) {
        return [key, value === "" ? 0 : Number(value)];
      }
      if (listFields.includes(key)) {
        return [key, parseListValue(value)];
      }
      if (key === "breakfastIncluded") {
        return [key, value === true || value === "true" || value === "1"];
      }
      return [key, value];
    })
  );
  if (lockedMediaType.value) {
    payload.mediaType = lockedMediaType.value;
  }
  return payload;
}

function csvCell(value: unknown) {
  const text = Array.isArray(value) || typeof value === "object" && value !== null ? JSON.stringify(value) : String(value ?? "");
  return `"${text.replace(/"/g, "\"\"")}"`;
}

function downloadText(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function exportCsv() {
  const columns = ["id", ...fields.value.filter((field) => field !== "id")];
  const header = columns.map((field) => csvCell(fieldLabel(field))).join(",");
  const body = displayRows.value.map((row) => columns.map((field) => csvCell(row[field])).join(",")).join("\n");
  const date = new Date().toISOString().slice(0, 10);
  downloadText(`qinlife-${props.resource}-${date}.csv`, `\uFEFF${header}\n${body}\n`, "text/csv;charset=utf-8");
  ElMessage.success("当前列表已导出");
}

function withStatusLog(payload: Record<string, unknown>) {
  if (!isOperationalResource.value) return payload;

  const previousStatus = String(editing.value?.status || "");
  const nextStatus = String(payload.status || "");
  const note = statusNote.value.trim();
  const statusChanged = !!previousStatus && !!nextStatus && previousStatus !== nextStatus;
  if (!note && !statusChanged) return payload;

  const logs = Array.isArray(editing.value?.statusLogs) ? editing.value.statusLogs : [];
  return {
    ...payload,
    statusLogs: [
      ...logs,
      {
        fromStatus: previousStatus,
        toStatus: nextStatus || previousStatus,
        note: note || "状态已更新",
        operator: "管理员",
        createdAt: new Date().toLocaleString("zh-CN", { hour12: false })
      }
    ]
  };
}

function openCreate() {
  editing.value = null;
  resetForm();
  dialogVisible.value = true;
}

function openEdit(row: Record<string, any>) {
  editing.value = row;
  resetForm(row);
  dialogVisible.value = true;
}

async function save() {
  const validationMessage = validateForm();
  if (validationMessage) {
    ElMessage.warning(validationMessage);
    return;
  }

  const payload = withStatusLog(normalizeForm());
  saving.value = true;
  try {
    if (editing.value?.id) {
      await updateResource(apiResource.value, Number(editing.value.id), payload);
    } else {
      await createResource(apiResource.value, payload);
    }
    ElMessage.success("已保存");
    dialogVisible.value = false;
    await load();
  } catch (error) {
    ElMessage.error(errorMessage(error, "保存失败"));
  } finally {
    saving.value = false;
  }
}

async function deleteRow(row: Record<string, any>) {
  try {
    await ElMessageBox.confirm("确定删除这条记录吗？", "删除确认", { type: "warning" });
  } catch {
    return;
  }
  saving.value = true;
  try {
    await deleteResource(apiResource.value, Number(row.id));
    ElMessage.success("已删除");
    await load();
  } catch (error) {
    ElMessage.error(errorMessage(error, "删除失败"));
  } finally {
    saving.value = false;
  }
}

async function moveRow(row: Record<string, any>, direction: number) {
  const index = displayRows.value.findIndex((item) => Number(item.id) === Number(row.id));
  const target = displayRows.value[index + direction];
  if (index < 0 || !target) return;

  saving.value = true;
  try {
    const currentOrder = sortValue(row);
    const targetOrder = sortValue(target);
    await Promise.all([
      updateResource(apiResource.value, Number(row.id), { sortOrder: targetOrder }),
      updateResource(apiResource.value, Number(target.id), { sortOrder: currentOrder })
    ]);
    ElMessage.success("排序已更新");
    await load();
  } catch (error) {
    ElMessage.error(errorMessage(error, "排序更新失败"));
  } finally {
    saving.value = false;
  }
}

async function toggleVisibility(row: Record<string, any>) {
  const nextStatus = isPublished(row) ? "hidden" : visibleStatusForResource();
  saving.value = true;
  try {
    await updateResource(apiResource.value, Number(row.id), { status: nextStatus });
    ElMessage.success(nextStatus === "hidden" ? "已隐藏" : "已上架");
    await load();
  } catch (error) {
    ElMessage.error(errorMessage(error, "状态更新失败"));
  } finally {
    saving.value = false;
  }
}

async function uploadFieldImage(field: string, event: Event) {
  const input = event.target as HTMLInputElement;
  const files = Array.from(input.files || []);
  if (!files.length) {
    ElMessage.warning("未选择任何文件");
    return;
  }
  const current = multiImageFields.includes(field) ? imageList(field) : [];
  const remaining = maxImagesFor(field) - current.length;
  if (remaining <= 0) {
    ElMessage.warning("图片数量已达上限");
    input.value = "";
    return;
  }
  const acceptedFiles = files.filter((file) => file.type.startsWith("image/") || /\.(jpe?g|png|webp|gif)$/i.test(file.name));
  if (acceptedFiles.length !== files.length) {
    ElMessage.warning("已跳过非图片文件");
  }
  const nextFiles = acceptedFiles.slice(0, remaining);
  if (acceptedFiles.length > remaining) {
    ElMessage.warning(`最多还能上传 ${remaining} 张，超出的图片未上传`);
  }
  if (!nextFiles.length) {
    input.value = "";
    return;
  }
  try {
    const urls: string[] = [];
    for (const file of nextFiles) {
      const result = await uploadImage(file);
      urls.push(result.url);
    }
    setImageList(field, multiImageFields.includes(field) ? [...current, ...urls] : [urls[0]]);
    ElMessage.success(`已上传 ${urls.length} 张图片`);
  } catch (error) {
    ElMessage.error(errorMessage(error, "图片上传失败"));
  } finally {
    input.value = "";
  }
}

async function uploadFieldVideo(field: string, event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) {
    ElMessage.warning("未选择任何视频");
    return;
  }
  if (!file.type.startsWith("video/") && !/\.(mp4|m4v|mov|webm)$/i.test(file.name)) {
    ElMessage.warning("请选择 mp4、m4v、mov 或 webm 视频");
    input.value = "";
    return;
  }
  try {
    const result = await uploadMedia(file);
    form[field] = result.url;
    ElMessage.success("视频已上传");
  } catch (error) {
    ElMessage.error(errorMessage(error, "视频上传失败"));
  } finally {
    input.value = "";
  }
}

function moveImageInField(field: string, index: number, direction: number) {
  const list = imageList(field);
  const target = index + direction;
  if (target < 0 || target >= list.length) return;
  const next = list.slice();
  const item = next[index];
  next[index] = next[target];
  next[target] = item;
  setImageList(field, next);
}

function handleImageDragStart(field: string, index: number, event: DragEvent) {
  draggingImage.value = { field, index };
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.dropEffect = "move";
    event.dataTransfer.setData("text/plain", `${field}:${index}`);
  }
}

function handleImageDragOver(event: DragEvent) {
  if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
}

function handleImageDrop(field: string, index: number, event: DragEvent) {
  if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
  const dragging = draggingImage.value;
  draggingImage.value = null;
  if (!dragging || dragging.field !== field || dragging.index === index) return;
  const list = imageList(field);
  const next = list.slice();
  const item = next[dragging.index];
  next[dragging.index] = next[index];
  next[index] = item;
  setImageList(field, next);
}

function handleImageDragEnd() {
  draggingImage.value = null;
}

function removeImage(field: string, index: number) {
  const next = imageList(field).filter((_, itemIndex) => itemIndex !== index);
  setImageList(field, next);
}

function removeVideo(field: string) {
  form[field] = "";
}

watch(() => props.resource, () => {
  quickFilter.value = "all";
  searchKeyword.value = "";
  load();
});
onMounted(load);
</script>

<style scoped>
h2,
p {
  margin: 0;
}

h2 {
  margin-bottom: 6px;
}

.toolbar-actions {
  display: flex;
  gap: 10px;
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.table-image {
  display: block;
  width: 78px;
  height: 44px;
  border: 1px solid #e6ddd1;
  border-radius: 6px;
  object-fit: cover;
  background: #f7f2ea;
}

.mobile-list {
  display: none;
}

.number-input {
  width: 220px;
}

.list-filter {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}

.quick-filter {
  width: 180px;
}

.search-input {
  width: 320px;
}

.result-count {
  margin-left: auto;
  white-space: nowrap;
}

.article-hint {
  margin-bottom: 18px;
}

.editor-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 24px;
  align-items: start;
}

.editor-form {
  min-width: 0;
}

.preview-pane {
  position: sticky;
  top: 0;
}

.preview-label {
  margin-bottom: 10px;
  color: #6f6257;
  font-size: 13px;
}

.mini-preview {
  overflow: hidden;
  border: 1px solid #e6ddd1;
  border-radius: 8px;
  background: #fffdf8;
}

.preview-hero {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  background: #f7f2ea;
}

.preview-body {
  padding: 18px;
}

.preview-kicker {
  margin-bottom: 8px;
  color: #9c6e32;
  font-family: STKaiti, KaiTi, serif;
  font-size: 15px;
}

.preview-body h3 {
  margin: 0;
  color: #2e241c;
  font-family: STKaiti, KaiTi, serif;
  font-size: 24px;
  line-height: 1.35;
}

.preview-summary,
.preview-content {
  color: #5f5146;
  line-height: 1.8;
}

.preview-summary {
  margin: 10px 0 0;
}

.preview-content {
  display: -webkit-box;
  margin: 14px 0 0;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 5;
}

.preview-link {
  margin-top: 14px;
  padding: 10px 12px;
  border-radius: 8px;
  background: #f7f0e5;
  color: #6b4d28;
  font-size: 13px;
}

.follow-panel {
  padding: 16px;
  border: 1px solid #e6ddd1;
  border-radius: 8px;
  background: #fffdf8;
}

.timeline {
  margin-top: 18px;
}

.timeline-item {
  position: relative;
  display: grid;
  grid-template-columns: 14px minmax(0, 1fr);
  gap: 10px;
  padding-bottom: 16px;
}

.timeline-item::before {
  position: absolute;
  top: 16px;
  bottom: 0;
  left: 6px;
  width: 1px;
  background: #e6ddd1;
  content: "";
}

.timeline-item:last-child {
  padding-bottom: 0;
}

.timeline-item:last-child::before {
  display: none;
}

.timeline-dot {
  width: 10px;
  height: 10px;
  margin-top: 5px;
  border-radius: 999px;
  background: #9c6e32;
}

.timeline-title {
  color: #2e241c;
  font-weight: 600;
}

.timeline-meta {
  margin-top: 4px;
  color: #8a7a6c;
  font-size: 12px;
}

.timeline-note {
  margin-top: 8px;
  color: #5f5146;
  line-height: 1.65;
}

.empty-log {
  margin-top: 14px;
  padding: 14px;
  border-radius: 8px;
  background: #f7f2ea;
  color: #6f6257;
  text-align: center;
}

.preview-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}

.preview-tags span {
  padding: 4px 9px;
  border-radius: 999px;
  background: #f1e6d7;
  color: #6b4d28;
  font-size: 12px;
}

.preview-strip {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: 14px;
}

.preview-strip img {
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 6px;
  object-fit: cover;
  background: #f7f2ea;
}

.image-manager {
  width: 100%;
}

.image-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
  gap: 10px;
  margin-top: 10px;
}

.image-thumb {
  position: relative;
  overflow: hidden;
  aspect-ratio: 16 / 9;
  border: 1px solid #e6ddd1;
  border-radius: 8px;
  background: #f7f2ea;
  cursor: grab;
}

.image-thumb img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-thumb-actions {
  position: absolute;
  bottom: 6px;
  left: 6px;
  right: 6px;
  display: flex;
  gap: 4px;
}

.sort-image,
.remove-image {
  flex: 1;
  min-width: 0;
  height: 26px;
  padding: 0 6px;
  border: 0;
  border-radius: 6px;
  background: rgba(46, 36, 28, 0.82);
  color: #fffdf8;
  cursor: pointer;
  font-size: 12px;
}

.sort-image:disabled {
  cursor: not-allowed;
  opacity: 0.42;
}

.remove-image {
  background: rgba(126, 57, 43, 0.88);
}

.image-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 10px;
}

.file-input {
  display: block;
}

.video-preview {
  display: block;
  width: 100%;
  max-height: 260px;
  margin-top: 10px;
  border-radius: 8px;
  background: #17120d;
}

@media (max-width: 980px) {
  .editor-layout {
    grid-template-columns: 1fr;
  }

  .preview-pane {
    position: static;
  }

  .search-input,
  .quick-filter {
    width: 100%;
  }

  .result-count {
    margin-left: 0;
  }
}

@media (max-width: 760px) {
  .toolbar {
    align-items: stretch;
    gap: 12px;
  }

  .toolbar,
  .toolbar-actions {
    flex-direction: column;
  }

  .toolbar-actions .el-button {
    width: 100%;
    margin-left: 0;
  }

  .panel {
    overflow: hidden;
    padding: 12px;
  }

  .desktop-table {
    display: none;
  }

  .mobile-list {
    display: grid;
    gap: 10px;
  }

  .mobile-card {
    overflow: hidden;
    border: 1px solid #e6ddd1;
    border-radius: 8px;
    background: #fffdf8;
  }

  .mobile-card-image {
    display: block;
    width: 100%;
    aspect-ratio: 16 / 9;
    object-fit: cover;
    background: #f7f2ea;
  }

  .mobile-card-body {
    padding: 12px;
  }

  .mobile-card-title {
    color: #2e241c;
    font-weight: 700;
    line-height: 1.45;
    overflow-wrap: anywhere;
  }

  .mobile-card-summary {
    margin-top: 6px;
    color: #6f6257;
    font-size: 13px;
    line-height: 1.6;
    overflow-wrap: anywhere;
  }

  .mobile-card-meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 10px;
    color: #8a7a6c;
    font-size: 12px;
  }

  .mobile-card-actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    margin-top: 12px;
  }

  .mobile-card-actions .el-button {
    width: 100%;
    margin-left: 0;
  }

  .mobile-empty {
    padding: 24px 0;
    color: #6f6257;
    text-align: center;
  }

  .list-filter {
    gap: 10px;
  }

  .editor-layout {
    gap: 14px;
  }

  .image-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .image-actions {
    align-items: flex-start;
    flex-direction: column;
  }

  .file-input {
    width: 100%;
    max-width: 100%;
  }

  .preview-body {
    padding: 14px;
  }

  .preview-body h3 {
    font-size: 20px;
  }

  .dialog-actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }

  .dialog-actions .el-button {
    width: 100%;
    margin-left: 0;
  }
}
</style>
