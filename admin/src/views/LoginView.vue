<template>
  <main class="login-page">
    <section class="login-card">
      <h1>和合琴馆管理后台</h1>
      <p>第一期核心内容、咨询与订单管理。</p>
      <el-form label-position="top" @submit.prevent>
        <el-form-item label="账号">
          <el-input v-model="form.username" autocomplete="username" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="form.password" type="password" autocomplete="current-password" show-password />
        </el-form-item>
        <el-button type="primary" :loading="loading" class="login-button" @click="submit">登录</el-button>
      </el-form>
    </section>
  </main>
</template>

<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { useAuthStore } from "../stores/auth";

const router = useRouter();
const auth = useAuthStore();
const loading = ref(false);
const form = reactive({
  username: "admin",
  password: "admin123456"
});

async function submit() {
  loading.value = true;
  try {
    await auth.login(form.username, form.password);
    await router.push("/dashboard");
  } catch (error) {
    ElMessage.error("登录失败，请检查账号密码");
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.login-page {
  display: grid;
  min-height: 100vh;
  place-items: center;
  background: linear-gradient(145deg, #f7f2ea, #e6ddd1);
}

.login-card {
  width: min(420px, calc(100vw - 32px));
  padding: 32px;
  border: 1px solid #e6ddd1;
  border-radius: 8px;
  background: #fffdf8;
}

h1 {
  margin: 0 0 8px;
}

p {
  margin: 0 0 24px;
  color: #6f6257;
}

.login-button {
  width: 100%;
}
</style>
