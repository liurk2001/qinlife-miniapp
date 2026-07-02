import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "../stores/auth";

const LoginView = () => import("../views/LoginView.vue");
const DashboardView = () => import("../views/DashboardView.vue");
const ResourceView = () => import("../views/ResourceView.vue");
const HomeConfigView = () => import("../views/HomeConfigView.vue");

export const navItems = [
  { path: "/dashboard", label: "数据概览", resource: "" },
  { path: "/home-config", label: "首页管理", resource: "" },
  { path: "/qinguan-media", label: "内容管理 / 琴馆图片视频", resource: "qinguan-media" },
  { path: "/hosts", label: "内容管理 / 主人资料", resource: "hosts" },
  { path: "/courses", label: "内容管理 / 古琴课程", resource: "courses" },
  { path: "/stays", label: "内容管理 / 民宿管理", resource: "stays" },
  { path: "/travel-routes", label: "内容管理 / 游学路线", resource: "travel-routes" },
  { path: "/articles", label: "内容管理 / 文库文章", resource: "articles" },
  { path: "/content-sources", label: "内容管理 / 内容来源", resource: "content-sources" },
  { path: "/website-pages", label: "宣传页 / 文案", resource: "website-pages" },
  { path: "/website-images", label: "宣传页 / 图片", resource: "website-images" },
  { path: "/website-videos", label: "宣传页 / 视频", resource: "website-videos" },
  { path: "/website-contacts", label: "宣传页 / 联系方式", resource: "website-contacts" },
  { path: "/users", label: "运营管理 / 用户", resource: "users" },
  { path: "/inquiries", label: "运营管理 / 咨询", resource: "inquiries" },
  { path: "/orders", label: "运营管理 / 订单", resource: "orders" }
];

const hiddenResourceRoutes = [
  { path: "/site-settings", label: "首页简介与轮播图", resource: "site-settings" },
  { path: "/home-banners", label: "首页轮播文字", resource: "home-banners" },
  { path: "/content-sections", label: "首页板块顶部", resource: "content-sections" },
  { path: "/display-settings", label: "首页模块显示", resource: "display-settings" },
  { path: "/home-modules", label: "首页自定义模块", resource: "home-modules" },
  { path: "/home-module-items", label: "首页自定义条目", resource: "home-module-items" }
];

const resourceNavItems = navItems.filter((item) => item.resource);

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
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
    {
      path: "/home-config",
      component: HomeConfigView
    },
    ...resourceNavItems
      .concat(hiddenResourceRoutes)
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
