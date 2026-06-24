import { defineStore } from "pinia";
import { login } from "../services/api";

export const useAuthStore = defineStore("auth", {
  state: () => ({
    token: localStorage.getItem("admin_token") || "",
    username: localStorage.getItem("admin_username") || ""
  }),
  actions: {
    async login(username: string, password: string) {
      const data = await login(username, password);
      this.token = data.token;
      this.username = data.admin.username;
      localStorage.setItem("admin_token", data.token);
      localStorage.setItem("admin_username", data.admin.username);
    },
    logout() {
      this.token = "";
      this.username = "";
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_username");
    }
  }
});
