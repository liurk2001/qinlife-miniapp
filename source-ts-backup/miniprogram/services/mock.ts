import { Article, Course, Host, Order, Room, StayProperty, TravelRoute } from "./types";

export const hosts: Host[] = [
  {
    id: 1,
    hostType: "male",
    name: "男主人",
    title: "哲学家 · 诗人 · 旅行者",
    tags: ["哲学家", "诗人", "旅行者", "路线规划"],
    intro: "游历世界50+国家，熟悉中国西部路线，以文字记录思考与行走。",
    detail: "他把山河、诗文与哲思放在一条慢慢行走的路上，为课程、游学与私人旅行提供审美和思想底色。"
  },
  {
    id: 2,
    hostType: "female",
    name: "女主人",
    title: "古琴家 · 诗人 · 教育者",
    tags: ["古琴家", "诗人", "教育者", "古琴课程"],
    intro: "以琴修身，以诗抒怀，以教育育人，负责古琴课程、考级与教资培训。",
    detail: "她将古琴学习放回生活与身心之中，让琴课不只是技巧训练，也是审美、秩序与自我照见。"
  }
];

export const courses: Course[] = [
  { id: 1, title: "古琴体验课", courseType: "experience", price: 380, depositPrice: 0, summary: "零基础入门，感受古琴之美。", description: "适合第一次接触古琴的朋友，从听、看、触弦开始理解古琴。", signupCount: 12, tags: ["体验", "零基础"] },
  { id: 2, title: "古琴考级培训 1-3级", courseType: "exam", level: "1-3", price: 1280, depositPrice: 500, summary: "社会艺术水平考级基础阶段。", description: "建立基础指法、节奏、谱面阅读和曲目表达。", signupCount: 56, tags: ["考级", "基础"] },
  { id: 3, title: "古琴考级培训 4-6级", courseType: "exam", level: "4-6", price: 1980, depositPrice: 800, summary: "考级进阶阶段。", description: "强化左右手配合、曲目完整性与舞台表达。", signupCount: 38, tags: ["考级", "进阶"] },
  { id: 4, title: "古琴考级培训 7-10级", courseType: "exam", level: "7-10", price: 2680, depositPrice: 1000, summary: "高级阶段系统训练。", description: "面向高阶曲目、综合表现与长期练习方案。", signupCount: 26, tags: ["考级", "高级"] },
  { id: 5, title: "中国音乐学院相关教师资格初级培训", courseType: "teacher_training", level: "junior", price: 3980, depositPrice: 1000, summary: "古琴教师能力与考前辅导。", description: "围绕教学表达、曲目准备和考前节奏进行辅导。", signupCount: 32, tags: ["教资", "初级"] }
];

export const stays: StayProperty[] = [
  { id: 1, name: "高端文人侘寂风民宿", propertyType: "wabi_sabi_house", areaText: "350平 · 5间客房", summary: "万册书墙、全实木家具、古琴与书画空间。", description: "可以居住的文人书房，沉静、克制、深雅。", startPrice: 1660, highlights: ["万册书墙", "全实木家具", "古琴书画", "深度静居"] },
  { id: 2, name: "田园风小院", propertyType: "garden_courtyard", areaText: "90平", summary: "草坪花鸟、小木屋、池塘与四时花木。", description: "一个可以慢下来，听见植物和琴声的小院。", startPrice: 880, highlights: ["草坪", "小木屋", "池塘", "花木"] }
];

export const rooms: Room[] = [
  { id: 1, propertyId: 1, name: "听松居 · 大床房", areaText: "35㎡", bedType: "大床", maxGuests: 2, breakfastIncluded: true, price: 1680, depositPrice: 504, summary: "侘寂风设计，全实木家具，配有古琴、山水画与书法作品。", description: "适合希望在书房气质中安住一晚的客人。", facilities: ["古琴", "山水画", "书籍", "早餐"] },
  { id: 2, propertyId: 2, name: "田园小院整院", areaText: "90㎡", bedType: "整院", maxGuests: 4, breakfastIncluded: false, price: 880, depositPrice: 300, summary: "草木花鸟与小木屋，适合小住、读书、抚琴。", description: "适合家庭或小型雅集包场。", facilities: ["草坪", "小木屋", "池塘", "茶席"] }
];

export const travelRoutes: TravelRoute[] = [
  { id: 1, title: "西藏古琴游学 · 10日", routeType: "guqin_study", region: "西藏", days: 10, price: 9800, depositPrice: 1000, summary: "琴声、寺院、雪山与心灵探索。", highlights: ["古琴学习", "寺院文化", "山水行走"], signupCount: 23 },
  { id: 2, title: "川西秘境古琴游学 · 8日", routeType: "guqin_study", region: "四川", days: 8, price: 7800, depositPrice: 1000, summary: "古琴隐泉，山水人文，深度体验。", highlights: ["高原村落", "诗文讲解", "书房雅集"], signupCount: 18 },
  { id: 3, title: "甘南古琴游学 · 7日", routeType: "guqin_study", region: "甘肃", days: 7, price: 6800, depositPrice: 1000, summary: "寺院祈福，草原湖泊，人文之旅。", highlights: ["草原", "寺院", "慢旅行"], signupCount: 12 }
];

export const articles: Article[] = [
  { id: 1, title: "一张古琴，一生修行", articleType: "original", sourceName: "原创", category: "guqin", summary: "从一张琴开始，重新理解身体、秩序与安静。", content: "古琴不是远处的古物，它是一种把生活慢慢调回来的方法。指尖、呼吸、节奏与停顿，共同构成一间看不见的书房。", publishedAt: "2026-06-16" },
  { id: 2, title: "在西藏，听见内心的回声", articleType: "external", sourceName: "冷月哲思录", category: "travel_notes", summary: "一篇关于西部行走、诗与哲思的导读。", guideText: "这篇文章适合在了解西部游学前阅读，它呈现了主人看待旅行的方式。", externalUrl: "https://mp.weixin.qq.com/", publishedAt: "2026-06-16" },
  { id: 3, title: "古琴入门：从减字谱开始", articleType: "external", sourceName: "大理和合琴馆", category: "guqin", summary: "古琴初学者如何理解谱面与指法。", guideText: "如果你正在考虑体验课，这篇导读可以帮你先建立基础认识。", externalUrl: "https://mp.weixin.qq.com/", publishedAt: "2026-06-16" }
];

export function getOrders(): Order[] {
  return wx.getStorageSync("orders") || [];
}

export function saveOrder(order: Order) {
  const orders = getOrders();
  orders.unshift(order);
  wx.setStorageSync("orders", orders);
  return order;
}

export function updateOrderStatus(orderNo: string, status: string) {
  const orders = getOrders().map((order) =>
    order.orderNo === orderNo ? { ...order, status, paidAmount: order.totalAmount } : order
  );
  wx.setStorageSync("orders", orders);
  return orders.find((order) => order.orderNo === orderNo);
}
