<template>
  <ShellLayout>
    <div class="toolbar">
      <div>
        <h2>{{ title }}</h2>
        <p class="muted">核心字段可直接编辑；数组和复杂字段请使用 JSON。</p>
      </div>
      <el-button type="primary" @click="openCreate">新增</el-button>
    </div>

    <div class="panel">
      <el-table :data="rows" stripe>
        <el-table-column prop="id" label="ID" width="72" />
        <el-table-column :label="mainColumnLabel" min-width="220">
          <template #default="{ row }">
            <strong>{{ row.title || row.name || row.orderNo || row.inquiryType || row.id }}</strong>
            <div class="muted">{{ row.summary || row.intro || row.contactPhone || row.phone }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="140" />
        <el-table-column label="操作" width="170">
          <template #default="{ row }">
            <el-button size="small" @click="openEdit(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteRow(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" :title="editing?.id ? '编辑记录' : '新增记录'" width="720px">
      <el-form label-position="top">
        <el-form-item v-for="field in fields" :key="field" :label="field">
          <el-input v-model="form[field]" :type="longFields.includes(field) ? 'textarea' : 'text'" :rows="field === 'content' || field === 'description' ? 5 : 3" />
          <input v-if="imageFields.includes(field)" class="file-input" type="file" accept="image/*" @change="uploadFieldImage(field, $event)" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </ShellLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShellLayout from "./ShellLayout.vue";
import { createResource, deleteResource, listResource, updateResource, uploadImage } from "../services/api";

const props = defineProps<{
  resource: string;
  title: string;
}>();

const rows = ref<Record<string, any>[]>([]);
const editing = ref<Record<string, any> | null>(null);
const dialogVisible = ref(false);
const form = reactive<Record<string, any>>({});
const longFields = ["description", "detail", "content", "guideText", "message", "remark", "followUpNote"];
const imageFields = ["imageUrl", "coverImage", "heroImage", "images", "galleryImages"];

const fieldMap: Record<string, string[]> = {
  "site-settings": ["key", "qinguanIntro", "hostIntro", "galleryImages", "status"],
  "content-sections": ["sectionKey", "title", "subtitle", "heroImage", "status"],
  "home-banners": ["title", "subtitle", "imageUrl", "linkType", "linkId", "status"],
  hosts: ["name", "hostType", "title", "tags", "intro", "detail", "coverImage", "status"],
  courses: ["title", "courseType", "level", "price", "depositPrice", "summary", "description", "signupCount", "images", "status"],
  stays: ["name", "propertyType", "areaText", "summary", "description", "startPrice", "highlights", "images", "status"],
  rooms: ["propertyId", "name", "areaText", "bedType", "maxGuests", "breakfastIncluded", "price", "depositPrice", "summary", "description", "facilities", "images", "status"],
  "travel-routes": ["title", "routeType", "region", "days", "price", "depositPrice", "summary", "highlights", "signupCount", "images", "status"],
  articles: ["title", "articleType", "sourceName", "category", "summary", "content", "guideText", "externalUrl", "publishedAt", "images", "status"],
  "content-sources": ["name", "sourceType", "description", "homepageUrl", "status"],
  inquiries: ["inquiryType", "name", "phone", "wechat", "peopleCount", "travelTime", "regions", "budget", "message", "status", "followUpNote"],
  orders: ["orderNo", "productType", "productId", "productTitle", "amountType", "totalAmount", "paidAmount", "contactName", "contactPhone", "status", "remark"]
};

const fields = computed(() => fieldMap[props.resource] || []);
const mainColumnLabel = computed(() => (props.resource === "orders" ? "订单" : props.resource === "inquiries" ? "咨询" : "名称"));

async function load() {
  rows.value = await listResource(props.resource);
}

function resetForm(row: Record<string, any> = {}) {
  Object.keys(form).forEach((key) => delete form[key]);
  fields.value.forEach((field) => {
    const value = row[field];
    form[field] = Array.isArray(value) || typeof value === "object" && value !== null ? JSON.stringify(value) : value ?? "";
  });
}

function normalizeForm() {
  return Object.fromEntries(
    Object.entries(form).map(([key, value]) => {
      if (["price", "depositPrice", "startPrice", "signupCount", "days", "maxGuests", "propertyId", "productId", "totalAmount", "paidAmount", "peopleCount"].includes(key)) {
        return [key, value === "" ? 0 : Number(value)];
      }
      if (["tags", "highlights", "facilities", "images", "galleryImages"].includes(key)) {
        try {
          return [key, JSON.parse(value)];
        } catch {
          return [key, String(value).split(/[，,\n]/).map((item) => item.trim()).filter(Boolean)];
        }
      }
      if (key === "breakfastIncluded") {
        return [key, value === true || value === "true" || value === "1"];
      }
      return [key, value];
    })
  );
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
  const payload = normalizeForm();
  if (editing.value?.id) {
    await updateResource(props.resource, Number(editing.value.id), payload);
  } else {
    await createResource(props.resource, payload);
  }
  ElMessage.success("已保存");
  dialogVisible.value = false;
  await load();
}

async function deleteRow(row: Record<string, any>) {
  try {
    await ElMessageBox.confirm("确定删除这条记录吗？", "删除确认", { type: "warning" });
  } catch {
    return;
  }
  await deleteResource(props.resource, Number(row.id));
  ElMessage.success("已删除");
  await load();
}

async function uploadFieldImage(field: string, event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const result = await uploadImage(file);
  if (field === "images") {
    const current = String(form[field] || "").trim();
    form[field] = current ? `${current}\n${result.url}` : result.url;
  } else {
    form[field] = result.url;
  }
  input.value = "";
  ElMessage.success("图片已上传");
}

watch(() => props.resource, load);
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

.file-input {
  display: block;
  margin-top: 8px;
}
</style>
