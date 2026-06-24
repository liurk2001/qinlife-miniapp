<template>
  <ShellLayout>
    <div class="toolbar">
      <h2>数据概览</h2>
      <el-button @click="load">刷新</el-button>
    </div>
    <el-row :gutter="16">
      <el-col v-for="item in cards" :key="item.key" :span="6">
        <div class="panel metric">
          <div class="muted">{{ item.label }}</div>
          <strong>{{ stats[item.key] || 0 }}</strong>
        </div>
      </el-col>
    </el-row>
  </ShellLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import ShellLayout from "./ShellLayout.vue";
import { getDashboard } from "../services/api";

const stats = ref<Record<string, number>>({});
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

onMounted(load);
</script>

<style scoped>
h2 {
  margin: 0;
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
