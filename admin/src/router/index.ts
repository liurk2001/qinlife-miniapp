import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "../stores/auth";
import LoginView from "../views/LoginView.vue";
import DashboardView from "../views/DashboardView.vue";
import ResourceView from "../views/ResourceView.vue";

export const navItems = [
  { path: "/dashboard", label: "数据概览", resource: "" },
  { path: "/site-settings", label: "首页文字轮播", resource: "site-settings" },
  { path: "/content-sections", label: "板块顶部展示", resource: "content-sections" },
  { path: "/home-banners", label: "首页横幅旧版", resource: "home-banners" },
  { path: "/hosts", label: "主人资料", resource: "hosts" },
  { path: "/courses", label: "古琴课程", resource: "courses" },
  { path: "/stays", label: "民宿产品线", resource: "stays" },
  { path: "/rooms", label: "房间管理", resource: "rooms" },
  { path: "/travel-routes", label: "游学路线", resource: "travel-routes" },
  { path: "/articles", label: "文章管理", resource: "articles" },
  { path: "/content-sources", label: "内容来源", resource: "content-sources" },
  { path: "/users", label: "用户管理", resource: "users" },
  { path: "/inquiries", label: "咨询管理", resource: "inquiries" },
  { path: "/orders", label: "订单管理", resource: "orders" }
];

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/login", component: LoginView },
    {
      path: "/",
      redirect: "/dashboard"
    },
    {
      path: "/dashboard",
      component: DashboardView
    },
    ...navItems
      .filter((item) => item.resource)
      .map((item) => ({
        path: item.path,
        component: ResourceView,
        props: { resource: item.resource, title: item.label }
      }))
  ]
});

router.beforeEach((to) => {
  const auth = useAuthStore();
  if (to.path !== "/login" && !auth.token) {
    return "/login";
  }
  return true;
});
