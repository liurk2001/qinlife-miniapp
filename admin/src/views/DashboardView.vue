<template>
  <ShellLayout>
    <div class="toolbar">
      <h2>数据概览</h2>
      <div class="actions">
        <el-button @click="load">刷新</el-button>
        <el-button type="primary" @click="downloadBackup">导出完整备份</el-button>
        <el-button @click="pickImportFile">预览恢复备份</el-button>
        <input ref="importInput" class="hidden-input" type="file" accept="application/json,.json" @change="previewBackupFile" />
      </div>
    </div>
    <el-row :gutter="16">
      <el-col v-for="item in cards" :key="item.key" :xs="12" :sm="8" :md="6">
        <div class="panel metric">
          <div class="muted">{{ item.label }}</div>
          <strong>{{ stats[item.key] || 0 }}</strong>
        </div>
      </el-col>
    </el-row>

    <div class="panel readiness">
      <div class="readiness-header">
        <div>
          <h3>上线联调检查</h3>
          <p class="muted">用于确认微信身份、手填手机号登录、支付预留和小程序发布配置是否齐全。</p>
        </div>
        <el-tag effect="plain">{{ readiness?.appEnv || "local" }}</el-tag>
      </div>
      <el-row :gutter="12">
        <el-col v-for="item in readinessRows" :key="item.key" :xs="24" :md="8">
          <div class="readiness-card">
            <div class="readiness-title">
              <span>{{ item.label }}</span>
              <el-tag :type="item.ready ? 'success' : 'warning'" effect="plain">{{ item.ready ? "就绪" : "待配置" }}</el-tag>
            </div>
            <div class="muted missing">{{ item.missing.length ? `缺少：${item.missing.join("、")}` : "配置项已填写" }}</div>
            <div class="muted next">{{ item.next }}</div>
          </div>
        </el-col>
      </el-row>
      <div v-if="readiness" class="config-row">
        <span v-for="item in publicConfigRows" :key="item.label" class="config-pill">{{ item.label }}：{{ item.value || "未填写" }}</span>
      </div>
    </div>

    <el-dialog v-model="importDialogVisible" title="恢复备份预览" width="min(720px, calc(100vw - 24px))" :close-on-click-modal="!restoring">
      <el-alert title="恢复会用备份文件覆盖当前 JSON 数据。请先确认每项数量变化，再输入确认文字。" type="warning" :closable="false" show-icon />
      <el-table class="import-table" :data="importPreviewRows" stripe>
        <el-table-column prop="resource" label="资源" min-width="180" />
        <el-table-column prop="currentCount" label="当前" width="100" />
        <el-table-column prop="incomingCount" label="备份" width="100" />
        <el-table-column label="变化" width="100">
          <template #default="{ row }">
            <el-tag :type="row.delta === 0 ? 'info' : row.delta > 0 ? 'success' : 'warning'" effect="plain">{{ row.delta > 0 ? "+" : "" }}{{ row.delta }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
      <el-input v-model="confirmText" class="confirm-input" placeholder="输入：确认恢复" />
      <template #footer>
        <el-button :disabled="restoring" @click="importDialogVisible = false">取消</el-button>
        <el-button type="danger" :loading="restoring" :disabled="confirmText !== '确认恢复'" @click="restoreBackup">确认恢复</el-button>
      </template>
    </el-dialog>
  </ShellLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import ShellLayout from "./ShellLayout.vue";
import { exportBackup, getDashboard, getReadiness, previewImport, restoreImport, type ImportPreview, type Readiness } from "../services/api";

const stats = ref<Record<string, number>>({});
const readiness = ref<Readiness | null>(null);
const importInput = ref<HTMLInputElement | null>(null);
const importDialogVisible = ref(false);
const importPreviewRows = ref<ImportPreview["resources"]>([]);
const pendingBackup = ref<unknown>(null);
const confirmText = ref("");
const restoring = ref(false);
const cards = [
  { key: "courses", label: "课程" },
  { key: "rooms", label: "房间" },
  { key: "routes", label: "游学路线" },
  { key: "articles", label: "文章" },
  { key: "siteSettings", label: "首页配置" },
  { key: "sections", label: "板块展示" },
  { key: "websitePages", label: "宣传页文案" },
  { key: "websiteMedia", label: "宣传页媒体" },
  { key: "websiteContacts", label: "宣传页联系" },
  { key: "inquiries", label: "咨询" },
  { key: "orders", label: "订单" }
];

const readinessLabels: Record<string, string> = {
  wechatLogin: "微信登录",
  wechatPhone: "手机号登录资料",
  wechatPayment: "微信支付",
  localStorage: "图片上传",
  serverRuntime: "服务配置",
  miniappRelease: "小程序发布"
};

const readinessRows = computed(() => Object.entries(readiness.value?.checks || {}).map(([key, value]) => ({
  key,
  label: readinessLabels[key] || key,
  ready: value.ready,
  missing: value.missing || [],
  next: value.next || ""
})));

const publicConfigRows = computed(() => {
  const config = readiness.value?.publicConfig || {};
  return [
    { label: "API", value: config.baseApiUrl },
    { label: "request 域名", value: config.miniappRequestDomain },
    { label: "隐私版本", value: config.miniappPrivacyVersion },
    { label: "AppID", value: config.wechatAppid },
    { label: "商户号", value: config.wechatMchId }
  ];
});

async function load() {
  const [dashboard, readinessResult] = await Promise.all([getDashboard(), getReadiness()]);
  stats.value = dashboard;
  readiness.value = readinessResult;
}

function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([`${JSON.stringify(data, null, 2)}\n`], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

async function downloadBackup() {
  const backup = await exportBackup();
  const date = new Date().toISOString().slice(0, 10);
  downloadJson(`qinlife-backup-${date}.json`, backup);
  ElMessage.success("完整备份已导出");
}

function pickImportFile() {
  importInput.value?.click();
}

async function readJsonFile(file: File) {
  const text = await file.text();
  return JSON.parse(text) as unknown;
}

async function previewBackupFile(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file) return;

  try {
    const backup = await readJsonFile(file);
    const preview = await previewImport(backup);
    pendingBackup.value = backup;
    importPreviewRows.value = preview.resources;
    confirmText.value = "";
    importDialogVisible.value = true;
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : "备份文件解析失败");
  }
}

async function restoreBackup() {
  if (!pendingBackup.value) return;
  restoring.value = true;
  try {
    await restoreImport(pendingBackup.value, confirmText.value);
    ElMessage.success("备份已恢复");
    importDialogVisible.value = false;
    await load();
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : "恢复失败");
  } finally {
    restoring.value = false;
  }
}

onMounted(load);
</script>

<style scoped>
h2 {
  margin: 0;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.hidden-input {
  display: none;
}

.import-table {
  margin-top: 16px;
}

.confirm-input {
  margin-top: 16px;
}

.metric {
  margin-bottom: 16px;
}

strong {
  display: block;
  margin-top: 8px;
  font-size: 34px;
  color: #9c6e32;
}

.readiness {
  margin-top: 16px;
}

.readiness-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 14px;
}

.readiness-header h3 {
  margin: 0 0 4px;
}

.readiness-card {
  min-height: 132px;
  margin-bottom: 12px;
  padding: 14px;
  border: 1px solid #eadfce;
  border-radius: 8px;
  background: #fffdf8;
}

.readiness-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-weight: 700;
}

.missing {
  margin-top: 10px;
}

.next {
  margin-top: 8px;
  line-height: 1.6;
}

.config-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
}

.config-pill {
  padding: 6px 10px;
  border-radius: 999px;
  background: #f4eadc;
  color: #6c4b2a;
  font-size: 12px;
}

@media (max-width: 760px) {
  .actions {
    display: grid;
    grid-template-columns: 1fr;
  }

  .actions .el-button {
    width: 100%;
    margin-left: 0;
  }

  strong {
    font-size: 26px;
  }

  .readiness-header {
    flex-direction: column;
    gap: 10px;
  }

  .import-table {
    overflow-x: auto;
  }
}
</style>
