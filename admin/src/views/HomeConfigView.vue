<template>
  <ShellLayout>
    <div class="toolbar">
      <div>
        <h2>首页管理</h2>
        <p class="muted">统一管理首页轮播、板块顶部、模块显示和自定义模块。</p>
      </div>
    </div>

    <div class="panel home-config">
      <el-tabs v-model="activeTab" class="home-tabs">
        <el-tab-pane v-for="tab in tabs" :key="tab.resource" :label="tab.label" :name="tab.resource">
          <ResourceView v-if="activeTab === tab.resource" :resource="tab.resource" :title="tab.title" embedded />
        </el-tab-pane>
      </el-tabs>
    </div>
  </ShellLayout>
</template>

<script setup lang="ts">
import { ref } from "vue";
import ShellLayout from "./ShellLayout.vue";
import ResourceView from "./ResourceView.vue";

const tabs = [
  { resource: "site-settings", label: "简介与轮播图", title: "首页简介与轮播图" },
  { resource: "home-banners", label: "轮播文字", title: "首页轮播文字" },
  { resource: "content-sections", label: "板块顶部", title: "首页板块顶部" },
  { resource: "display-settings", label: "模块显示", title: "首页模块显示" },
  { resource: "home-modules", label: "自定义模块", title: "首页自定义模块" },
  { resource: "home-module-items", label: "自定义条目", title: "首页自定义条目" }
];

const activeTab = ref(tabs[0].resource);
</script>

<style scoped>
.home-config {
  padding-top: 8px;
}

.home-tabs :deep(.el-tabs__header) {
  margin-bottom: 12px;
}

.home-tabs :deep(.embedded-resource .toolbar) {
  padding: 0;
}

.home-tabs :deep(.embedded-resource .panel) {
  padding: 0;
  border: 0;
  box-shadow: none;
  background: transparent;
}
</style>
