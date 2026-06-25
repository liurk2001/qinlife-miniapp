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
      <el-col v-for="item in cards" :key="item.key" :span="6">
        <div class="panel metric">
          <div class="muted">{{ item.label }}</div>
          <strong>{{ stats[item.key] || 0 }}</strong>
        </div>
      </el-col>
    </el-row>

    <el-dialog v-model="importDialogVisible" title="恢复备份预览" width="720px" :close-on-click-modal="!restoring">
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
import { onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import ShellLayout from "./ShellLayout.vue";
import { exportBackup, getDashboard, previewImport, restoreImport, type ImportPreview } from "../services/api";

const stats = ref<Record<string, number>>({});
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
  { key: "inquiries", label: "咨询" },
  { key: "orders", label: "订单" }
];

async function load() {
  stats.value = await getDashboard();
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
</style>
