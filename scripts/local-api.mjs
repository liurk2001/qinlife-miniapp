import http from "node:http";
import { URL } from "node:url";

const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || "127.0.0.1";

const store = {
  hosts: [
    { id: 1, hostType: "male", name: "男主人", title: "哲学家 · 诗人 · 旅行者", tags: ["哲学家", "诗人", "旅行者", "路线规划"], intro: "游历世界50+国家，熟悉中国西部路线，以文字记录思考与行走。", detail: "把山河、诗文与哲思放在一条慢慢行走的路上。", status: "published" },
    { id: 2, hostType: "female", name: "女主人", title: "古琴家 · 诗人 · 教育者", tags: ["古琴家", "诗人", "教育者", "古琴课程"], intro: "以琴修身，以诗抒怀，以教育育人。", detail: "让琴课不只是技巧训练，也是审美、秩序与自我照见。", status: "published" }
  ],
  courses: [
    { id: 1, title: "古琴体验课", courseType: "experience", price: 380, depositPrice: 0, summary: "零基础入门，感受古琴之美。", description: "适合第一次接触古琴的朋友。", signupCount: 12, tags: ["体验", "零基础"], status: "published" },
    { id: 2, title: "古琴考级培训 1-3级", courseType: "exam", level: "1-3", price: 1280, depositPrice: 500, summary: "社会艺术水平考级基础阶段。", description: "建立基础指法、节奏、谱面阅读和曲目表达。", signupCount: 56, tags: ["考级", "基础"], status: "published" },
    { id: 3, title: "古琴考级培训 4-6级", courseType: "exam", level: "4-6", price: 1980, depositPrice: 800, summary: "考级进阶阶段。", description: "强化左右手配合、曲目完整性与舞台表达。", signupCount: 38, tags: ["考级", "进阶"], status: "published" },
    { id: 4, title: "古琴考级培训 7-10级", courseType: "exam", level: "7-10", price: 2680, depositPrice: 1000, summary: "高级阶段系统训练。", description: "面向高阶曲目、综合表现与长期练习方案。", signupCount: 26, tags: ["考级", "高级"], status: "published" },
    { id: 5, title: "中国音乐学院相关教师资格初级培训", courseType: "teacher_training", level: "junior", price: 3980, depositPrice: 1000, summary: "古琴教师能力与考前辅导。", description: "围绕教学表达、曲目准备和考前节奏进行辅导。", signupCount: 32, tags: ["教资", "初级"], status: "published" }
  ],
  stays: [
    { id: 1, name: "高端文人侘寂风民宿", propertyType: "wabi_sabi_house", areaText: "350平 · 5间客房", summary: "万册书墙、全实木家具、古琴与书画空间。", description: "可以居住的文人书房。", startPrice: 1660, highlights: ["万册书墙", "全实木家具", "古琴书画"], status: "published" },
    { id: 2, name: "田园风小院", propertyType: "garden_courtyard", areaText: "90平", summary: "草坪花鸟、小木屋、池塘与四时花木。", description: "可以慢下来，听见植物和琴声的小院。", startPrice: 880, highlights: ["草坪", "小木屋", "池塘"], status: "published" }
  ],
  rooms: [
    { id: 1, propertyId: 1, name: "听松居 · 大床房", areaText: "35㎡", bedType: "大床", maxGuests: 2, breakfastIncluded: true, price: 1680, depositPrice: 504, summary: "侘寂风设计，全实木家具，配有古琴、山水画与书法作品。", description: "适合希望在书房气质中安住一晚的客人。", facilities: ["古琴", "山水画", "书籍", "早餐"], status: "published" },
    { id: 2, propertyId: 2, name: "田园小院整院", areaText: "90㎡", bedType: "整院", maxGuests: 4, breakfastIncluded: false, price: 880, depositPrice: 300, summary: "草木花鸟与小木屋，适合小住、读书、抚琴。", description: "适合家庭或小型雅集包场。", facilities: ["草坪", "小木屋", "池塘", "茶席"], status: "published" }
  ],
  "travel-routes": [
    { id: 1, title: "西藏古琴游学 · 10日", routeType: "guqin_study", region: "西藏", days: 10, price: 9800, depositPrice: 1000, summary: "琴声、寺院、雪山与心灵探索。", highlights: ["古琴学习", "寺院文化", "山水行走"], signupCount: 23, status: "published" },
    { id: 2, title: "川西秘境古琴游学 · 8日", routeType: "guqin_study", region: "四川", days: 8, price: 7800, depositPrice: 1000, summary: "古琴隐泉，山水人文，深度体验。", highlights: ["高原村落", "诗文讲解", "书房雅集"], signupCount: 18, status: "published" },
    { id: 3, title: "甘南古琴游学 · 7日", routeType: "guqin_study", region: "甘肃", days: 7, price: 6800, depositPrice: 1000, summary: "寺院祈福，草原湖泊，人文之旅。", highlights: ["草原", "寺院", "慢旅行"], signupCount: 12, status: "published" }
  ],
  "content-sources": [
    { id: 1, name: "冷月哲思录", sourceType: "wechat_mp", description: "男主人哲思、诗文、旅行与思想记录。", status: "active" },
    { id: 2, name: "大理和合琴馆", sourceType: "wechat_mp", description: "女主人古琴教学、琴论、课程与雅集内容。", status: "active" }
  ],
  articles: [
    { id: 1, title: "一张古琴，一生修行", articleType: "original", sourceName: "原创", category: "guqin", summary: "从一张琴开始，重新理解身体、秩序与安静。", content: "古琴不是远处的古物，它是一种把生活慢慢调回来的方法。", publishedAt: "2026-06-16", status: "published" },
    { id: 2, title: "在西藏，听见内心的回声", articleType: "external", sourceName: "冷月哲思录", category: "travel_notes", summary: "关于西部行走、诗与哲思的导读。", guideText: "适合在了解西部游学前阅读。", externalUrl: "https://mp.weixin.qq.com/", publishedAt: "2026-06-16", status: "published" },
    { id: 3, title: "古琴入门：从减字谱开始", articleType: "external", sourceName: "大理和合琴馆", category: "guqin", summary: "古琴初学者如何理解谱面与指法。", guideText: "如果你正在考虑体验课，这篇导读可以帮你建立基础认识。", externalUrl: "https://mp.weixin.qq.com/", publishedAt: "2026-06-16", status: "published" }
  ],
  inquiries: [],
  orders: [],
  "home-banners": [
    { id: 1, title: "在琴声里生活", subtitle: "在山水间行走，在书房中修心", status: "active" }
  ]
};

function send(res, status, data, message = "ok") {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS"
  });
  res.end(JSON.stringify({ code: status < 400 ? 0 : status, message, data }));
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
  });
}

function list(resource) {
  return store[resource] || [];
}

function find(resource, id) {
  return list(resource).find((item) => Number(item.id) === Number(id));
}

function create(resource, body) {
  const rows = list(resource);
  const id = rows.length ? Math.max(...rows.map((item) => Number(item.id))) + 1 : 1;
  const row = { id, createdAt: new Date().toISOString(), status: body.status || "published", ...body };
  rows.unshift(row);
  return row;
}

function update(resource, id, body) {
  const rows = list(resource);
  const index = rows.findIndex((item) => Number(item.id) === Number(id));
  if (index < 0) return null;
  rows[index] = { ...rows[index], ...body, updatedAt: new Date().toISOString() };
  return rows[index];
}

function productTitle(productType, productId) {
  const resource = productType === "room" ? "rooms" : productType === "travel" ? "travel-routes" : "courses";
  const product = find(resource, productId);
  return product?.title || product?.name || "预约订单";
}

const adminResources = new Set([
  "hosts",
  "courses",
  "stays",
  "rooms",
  "travel-routes",
  "articles",
  "content-sources",
  "inquiries",
  "orders",
  "home-banners"
]);

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    send(res, 200, {});
    return;
  }

  const url = new URL(req.url || "/", `http://${req.headers.host}`);
  const path = url.pathname.replace(/^\/api\/v1/, "");
  const parts = path.split("/").filter(Boolean);
  const body = ["POST", "PUT"].includes(req.method || "") ? await readBody(req) : {};

  try {
    if (req.method === "GET" && path === "/home") {
      send(res, 200, {
        banners: list("home-banners"),
        featuredCourses: list("courses").slice(0, 3),
        featuredStays: list("stays"),
        featuredRoutes: list("travel-routes").slice(0, 2),
        articles: list("articles").slice(0, 3)
      });
      return;
    }

    if (req.method === "POST" && path === "/auth/admin-login") {
      if (body.username !== "admin" || body.password !== "admin123456") {
        send(res, 401, null, "账号或密码错误");
        return;
      }
      send(res, 200, { token: "local-admin-token", admin: { username: "admin", role: "admin" } });
      return;
    }

    if (req.method === "POST" && path === "/auth/wechat-login") {
      send(res, 200, { token: "mock-wechat-token", user: { id: 1, openid: "mock-openid", nickname: "琴馆访客" } });
      return;
    }

    if (req.method === "GET" && path === "/admin/dashboard") {
      send(res, 200, {
        courses: list("courses").length,
        rooms: list("rooms").length,
        routes: list("travel-routes").length,
        articles: list("articles").length,
        inquiries: list("inquiries").length,
        orders: list("orders").length
      });
      return;
    }

    if (parts[0] === "admin" && adminResources.has(parts[1])) {
      const resource = parts[1];
      if (req.method === "GET" && parts.length === 2) send(res, 200, list(resource));
      else if (req.method === "POST" && parts.length === 2) send(res, 200, create(resource, body));
      else if (req.method === "PUT" && parts.length === 3) send(res, 200, update(resource, parts[2], body));
      else send(res, 404, null, "not found");
      return;
    }

    if (req.method === "POST" && path === "/inquiries") {
      send(res, 200, create("inquiries", { inquiryType: body.type || body.inquiryType || "custom", status: "pending", ...body }));
      return;
    }

    if (req.method === "GET" && path === "/orders") {
      send(res, 200, list("orders"));
      return;
    }

    if (req.method === "POST" && path === "/orders") {
      const productType = body.productType || "course";
      const productId = Number(body.productId || 0);
      send(res, 200, create("orders", {
        orderNo: `QL${Date.now()}`,
        productTitle: body.productTitle || productTitle(productType, productId),
        status: "pending_payment",
        paidAmount: 0,
        ...body
      }));
      return;
    }

    if (req.method === "POST" && path === "/payments/mock-pay") {
      const order = list("orders").find((item) => item.orderNo === body.orderNo);
      if (!order) {
        send(res, 404, null, "订单不存在");
        return;
      }
      const paid = update("orders", order.id, { status: "paid", paidAmount: order.totalAmount || 0, paidAt: new Date().toISOString() });
      send(res, 200, { order: paid, payment: { paymentChannel: "mock", status: "paid" } });
      return;
    }

    const publicMap = {
      hosts: "hosts",
      courses: "courses",
      stays: "stays",
      rooms: "rooms",
      "travel-routes": "travel-routes",
      articles: "articles",
      "content-sources": "content-sources"
    };
    if (req.method === "GET" && publicMap[parts[0]]) {
      const resource = publicMap[parts[0]];
      if (parts.length === 1) {
        let rows = list(resource);
        if (resource === "courses" && url.searchParams.get("type")) rows = rows.filter((item) => item.courseType === url.searchParams.get("type"));
        if (resource === "rooms" && url.searchParams.get("propertyId")) rows = rows.filter((item) => Number(item.propertyId) === Number(url.searchParams.get("propertyId")));
        send(res, 200, rows);
        return;
      }
      const row = find(resource, parts[1]);
      send(res, row ? 200 : 404, row || null, row ? "ok" : "not found");
      return;
    }

    send(res, 404, null, "not found");
  } catch (error) {
    send(res, 500, { error: String(error?.message || error) }, "server error");
  }
});

server.listen(port, host, () => {
  console.log(`Qinlife local API running at http://${host}:${port}/api/v1`);
  console.log("Admin login: admin / admin123456");
});
