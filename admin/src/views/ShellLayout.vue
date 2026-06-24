<template>
  <el-container class="layout">
    <el-aside width="220px" class="sidebar">
      <div class="brand">和合琴馆</div>
      <el-menu router background-color="#2e241c" text-color="#f7f2ea" active-text-color="#d7ae73" :default-active="$route.path">
        <el-menu-item v-for="item in navItems" :key="item.path" :index="item.path">{{ item.label }}</el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="topbar">
        <span class="muted">一期 MVP 管理后台</span>
        <el-button @click="logout">退出</el-button>
      </el-header>
      <el-main class="main">
        <slot />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import { navItems } from "../router";
import { useAuthStore } from "../stores/auth";

const router = useRouter();
const auth = useAuthStore();

function logout() {
  auth.logout();
  router.push("/login");
}
</script>

<style scoped>
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #e6ddd1;
  background: #fffdf8;
}
</style>
