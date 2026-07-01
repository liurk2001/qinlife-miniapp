<template>
  <el-container class="layout">
    <el-aside width="220px" class="sidebar">
      <div class="brand">和合琴馆</div>
      <el-menu router background-color="#2e241c" text-color="#f7f2ea" active-text-color="#d7ae73" :default-active="$route.path">
        <template v-for="group in navGroups" :key="group.label">
          <div class="menu-group-title">{{ group.label }}</div>
          <el-menu-item v-for="item in group.items" :key="item.path" :index="item.path">{{ item.label }}</el-menu-item>
        </template>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="topbar">
        <div class="mobile-head">
          <strong>和合琴馆</strong>
          <select class="mobile-nav" :value="$route.path" @change="goNav">
            <optgroup v-for="group in navGroups" :key="group.label" :label="group.label">
              <option v-for="item in group.items" :key="item.path" :value="item.path">{{ item.label }}</option>
            </optgroup>
          </select>
        </div>
        <span class="muted desktop-title">一期 MVP 管理后台</span>
        <div class="topbar-actions">
          <el-button @click="passwordDialogVisible = true">修改密码</el-button>
          <el-button @click="logout">退出</el-button>
        </div>
      </el-header>
      <el-main class="main">
        <slot />
      </el-main>
    </el-container>
  </el-container>
  <el-dialog v-model="passwordDialogVisible" title="修改管理员密码" width="420px" :close-on-click-modal="!passwordSaving">
    <el-form label-position="top" @submit.prevent>
      <el-form-item label="当前密码">
        <el-input v-model="passwordForm.currentPassword" type="password" show-password autocomplete="current-password" />
      </el-form-item>
      <el-form-item label="新密码">
        <el-input v-model="passwordForm.nextPassword" type="password" show-password autocomplete="new-password" />
      </el-form-item>
      <el-form-item label="确认新密码">
        <el-input v-model="passwordForm.confirmPassword" type="password" show-password autocomplete="new-password" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="passwordSaving" @click="passwordDialogVisible = false">取消</el-button>
      <el-button type="primary" :loading="passwordSaving" @click="submitPassword">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { navItems } from "../router";
import { changeAdminPassword } from "../services/api";
import { useAuthStore } from "../stores/auth";

const router = useRouter();
const auth = useAuthStore();
const passwordDialogVisible = ref(false);
const passwordSaving = ref(false);
const passwordForm = reactive({
  currentPassword: "",
  nextPassword: "",
  confirmPassword: ""
});
const websitePaths = new Set(["/website-pages", "/website-images", "/website-videos", "/website-contacts"]);
const navGroups = computed(() => [
  {
    label: "小程序管理",
    items: navItems.filter((item) => !websitePaths.has(item.path))
  },
  {
    label: "宣传网站",
    items: navItems.filter((item) => websitePaths.has(item.path))
  }
]);

function logout() {
  auth.logout();
  router.push("/login");
}

function goNav(event: Event) {
  const path = (event.target as HTMLSelectElement).value;
  router.push(path);
}

async function submitPassword() {
  if (!passwordForm.currentPassword || !passwordForm.nextPassword) {
    ElMessage.warning("请填写当前密码和新密码");
    return;
  }
  if (passwordForm.nextPassword.length < 8) {
    ElMessage.warning("新密码至少需要 8 位");
    return;
  }
  if (passwordForm.nextPassword !== passwordForm.confirmPassword) {
    ElMessage.warning("两次输入的新密码不一致");
    return;
  }
  passwordSaving.value = true;
  try {
    await changeAdminPassword(passwordForm.currentPassword, passwordForm.nextPassword);
    ElMessage.success("密码已修改，请重新登录");
    passwordDialogVisible.value = false;
    passwordForm.currentPassword = "";
    passwordForm.nextPassword = "";
    passwordForm.confirmPassword = "";
    logout();
  } catch (error) {
    const anyError = error as { message?: string };
    ElMessage.error(anyError.message || "密码修改失败");
  } finally {
    passwordSaving.value = false;
  }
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

.topbar-actions {
  display: flex;
  gap: 10px;
}

.mobile-head {
  display: none;
}

.menu-group-title {
  padding: 16px 20px 7px;
  color: rgba(247, 242, 234, .45);
  font-size: 12px;
  letter-spacing: .12em;
}

@media (max-width: 760px) {
  .sidebar {
    display: none;
  }

  .topbar {
    flex-wrap: wrap;
    height: auto;
    min-height: 64px;
    padding: 10px 12px;
    gap: 10px;
  }

  .desktop-title {
    display: none;
  }

  .mobile-head {
    display: grid;
    width: 100%;
    min-width: 0;
    gap: 6px;
  }

  .mobile-head strong {
    color: #2e241c;
    font-size: 16px;
  }

  .mobile-nav {
    width: 100%;
    height: 34px;
    padding: 0 10px;
    border: 1px solid #d8cbbb;
    border-radius: 6px;
    background: #fffdf8;
    color: #2e241c;
    font: inherit;
    outline: none;
    appearance: auto;
  }

  .topbar-actions {
    width: 100%;
    flex-shrink: 0;
    gap: 6px;
  }

  .topbar-actions .el-button {
    flex: 1;
    padding: 8px 9px;
    margin-left: 0;
  }
}
</style>
