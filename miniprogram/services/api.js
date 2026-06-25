const {
  articles,
  courses,
  getOrders,
  hosts,
  rooms,
  saveOrder,
  stays,
  travelRoutes,
  updateOrderStatus
} = require("./mock");

const app = getApp();

function request(url, method = "GET", data) {
  if (app.globalData.useMock || !app.globalData.apiBaseUrl) {
    return Promise.reject(new Error("remote api disabled"));
  }
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${app.globalData.apiBaseUrl}${url}`,
      method,
      data,
      timeout: app.globalData.requestTimeout || 1500,
      header: {
        Authorization: app.globalData.token ? `Bearer ${app.globalData.token}` : ""
      },
      success(res) {
        const body = res.data;
        if (body && body.code === 0) {
          resolve(body.data);
          return;
        }
        reject(new Error((body && body.message) || "request failed"));
      },
      fail: reject
    });
  });
}

async function withFallback(remote, fallback) {
  if (app.globalData.useMock) {
    return fallback();
  }
  try {
    return await remote();
  } catch (error) {
    return fallback();
  }
}

const api = {
  wechatLogin(code) {
    return withFallback(() => request("/auth/wechat-login", "POST", { code }), () => ({
      token: `mock-user-${Date.now()}`,
      user: {
        id: "mock-openid",
        openid: "mock-openid",
        nickname: "琴馆访客"
      },
      mode: "local"
    }));
  },
  bindWechatPhone(data) {
    return withFallback(() => request("/auth/wechat-phone", "POST", data), () => ({
      phone: "",
      mode: "local"
    }));
  },
  getHome() {
    return withFallback(() => request("/home"), () => ({
      banners: [{ title: "在琴声里生活", subtitle: "在山水间行走，在书房中修心" }],
      featuredCourses: courses.slice(0, 3),
      featuredStays: stays,
      featuredRoutes: travelRoutes.slice(0, 2),
      articles: articles.slice(0, 3)
    }));
  },
  getHosts: () => withFallback(() => request("/hosts"), () => hosts),
  getCourses: (type = "") => withFallback(() => request(`/courses${type ? `?type=${type}` : ""}`), () => type ? courses.filter((item) => item.courseType === type) : courses),
  getCourse: (id) => withFallback(() => request(`/courses/${id}`), () => courses.find((item) => item.id === id)),
  getStays: () => withFallback(() => request("/stays"), () => stays),
  getRooms: (propertyId) => withFallback(() => request(`/rooms${propertyId ? `?propertyId=${propertyId}` : ""}`), () => propertyId ? rooms.filter((item) => item.propertyId === propertyId) : rooms),
  getRoom: (id) => withFallback(() => request(`/rooms/${id}`), () => rooms.find((item) => item.id === id)),
  getTravelRoutes: () => withFallback(() => request("/travel-routes"), () => travelRoutes),
  getTravelRoute: (id) => withFallback(() => request(`/travel-routes/${id}`), () => travelRoutes.find((item) => item.id === id)),
  getArticles: () => withFallback(() => request("/articles"), () => articles),
  getArticle: (id) => withFallback(() => request(`/articles/${id}`), () => articles.find((item) => item.id === id)),
  submitInquiry(data) {
    return withFallback(() => request("/inquiries", "POST", data), () => {
      const inquiries = wx.getStorageSync("inquiries") || [];
      const inquiry = Object.assign({ id: Date.now(), status: "pending", createdAt: new Date().toISOString() }, data);
      inquiries.unshift(inquiry);
      wx.setStorageSync("inquiries", inquiries);
      return inquiry;
    });
  },
  createOrder(data) {
    return withFallback(() => request("/orders", "POST", data), () => {
      const order = {
        id: Date.now(),
        orderNo: `MOCK${Date.now()}`,
        productTitle: data.productTitle || "预约订单",
        productType: data.productType || "course",
        productId: data.productId || 0,
        amountType: data.amountType || "deposit",
        totalAmount: data.totalAmount || 0,
        paidAmount: 0,
        contactName: data.contactName || "",
        contactPhone: data.contactPhone || "",
        remark: data.remark || "",
        status: "pending_payment",
        checkInDate: data.checkInDate,
        checkOutDate: data.checkOutDate,
        createdAt: new Date().toISOString()
      };
      return saveOrder(order);
    });
  },
  getOrders: () => withFallback(() => request("/orders"), () => getOrders()),
  mockPay(orderNo) {
    return withFallback(() => request(`/payments/mock-pay`, "POST", { orderNo }), () => updateOrderStatus(orderNo, "paid"));
  }
};

module.exports = {
  api
};
