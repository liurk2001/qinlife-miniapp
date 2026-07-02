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
  const token = app.globalData.token || wx.getStorageSync("token") || "";
  if (token && !app.globalData.token) {
    app.globalData.token = token;
  }
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${app.globalData.apiBaseUrl}${url}`,
      method,
      data,
      timeout: app.globalData.requestTimeout || 1500,
      header: {
        Authorization: token ? `Bearer ${token}` : ""
      },
      success(res) {
        const body = res.data;
        if (body && body.code === 0) {
          resolve(body.data);
          return;
        }
        reject(new Error((body && body.message) || `请求失败：${res.statusCode}`));
      },
      fail(error) {
        reject(new Error(error.errMsg || "网络请求失败"));
      }
    });
  });
}

function adminRequest(url, method = "GET", data) {
  if (app.globalData.useMock || !app.globalData.apiBaseUrl) {
    return Promise.reject(new Error("remote api disabled"));
  }
  const token = wx.getStorageSync("adminToken") || "";
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${app.globalData.apiBaseUrl}${url}`,
      method,
      data,
      timeout: app.globalData.requestTimeout || 5000,
      header: {
        Authorization: token ? `Bearer ${token}` : ""
      },
      success(res) {
        const body = res.data;
        if (body && body.code === 0) {
          resolve(body.data);
          return;
        }
        reject(new Error((body && body.message) || `请求失败：${res.statusCode}`));
      },
      fail(error) {
        reject(new Error(error.errMsg || "网络请求失败"));
      }
    });
  });
}

function remoteEnabled() {
  return !app.globalData.useMock && !!app.globalData.apiBaseUrl;
}

function absoluteAssetUrl(src) {
  if (!src || typeof src !== "string") return src;
  if (src.indexOf("http://dlhhqg.cn/") === 0) {
    return src.replace("http://dlhhqg.cn/", "https://dlhhqg.cn/");
  }
  if (src.indexOf("http://api.dlhhqg.cn/") === 0) {
    return src.replace("http://api.dlhhqg.cn/", "https://api.dlhhqg.cn/");
  }
  if (src.indexOf("/api/v1/uploads/") === 0 && app.globalData.apiBaseUrl) {
    return app.globalData.apiBaseUrl.replace(/\/api\/v1$/, "") + src;
  }
  return src;
}

function normalizeRecordImages(item) {
  if (!item || typeof item !== "object") return item;
  const images = Array.isArray(item.images) ? item.images.map(absoluteAssetUrl) : item.images;
  const longImages = Array.isArray(item.longImages) ? item.longImages.map(absoluteAssetUrl) : item.longImages;
  return Object.assign({}, item, {
    imageUrl: absoluteAssetUrl(item.imageUrl),
    coverImage: absoluteAssetUrl(item.coverImage || (Array.isArray(images) ? images[0] : "")),
    heroImage: absoluteAssetUrl(item.heroImage),
    posterImage: absoluteAssetUrl(item.posterImage),
    wechatQr: absoluteAssetUrl(item.wechatQr),
    videoUrl: absoluteAssetUrl(item.videoUrl),
    images,
    longImages
  });
}

function normalizeImageResponse(data) {
  if (Array.isArray(data)) return data.map(normalizeRecordImages);
  return normalizeRecordImages(data);
}

function remote(url, method = "GET", data) {
  return request(url, method, data).then(normalizeImageResponse);
}

async function withFallback(remote, fallback, options = {}) {
  if (app.globalData.useMock) {
    return fallback();
  }
  try {
    return await remote();
  } catch (error) {
    if (remoteEnabled() && options.requireRemote) {
      throw error;
    }
    return fallback();
  }
}

const api = {
  wechatLogin(code, profile = {}) {
    return withFallback(() => request("/auth/wechat-login", "POST", {
      code,
      nickname: profile.nickname || "",
      avatarUrl: profile.avatarUrl || "",
      phone: profile.phone || "",
      phoneCountryCode: profile.phoneCountryCode || "",
      gender: profile.gender || "",
      wechatId: profile.wechatId || ""
    }), () => ({
      token: `mock-user-${Date.now()}`,
      user: {
        id: "mock-openid",
        openid: "mock-openid",
        nickname: profile.nickname || "琴馆访客",
        avatarUrl: profile.avatarUrl || "",
        phone: profile.phone || "",
        phoneCountryCode: profile.phoneCountryCode || "",
        gender: profile.gender || "",
        wechatId: profile.wechatId || ""
      },
      mode: "local"
    }), { requireRemote: true });
  },
  bindWechatPhone(data) {
    return withFallback(() => request("/auth/wechat-phone", "POST", data), () => ({
      phone: "",
      mode: "local"
    }), { requireRemote: true });
  },
  miniAdminLogin() {
    return withFallback(() => request("/auth/mini-admin-login", "POST", {}), () => {
      throw new Error("本地模式不可使用内置后台");
    }, { requireRemote: true }).then((result) => {
      wx.setStorageSync("adminToken", result.token || "");
      wx.setStorageSync("adminProfile", result.admin || {});
      return result;
    });
  },
  adminList(resource) {
    return adminRequest(`/admin/${resource}`).then((rows) => Array.isArray(rows) ? rows.map(normalizeRecordImages) : rows);
  },
  adminCreate(resource, data) {
    return adminRequest(`/admin/${resource}`, "POST", data);
  },
  adminUpdate(resource, id, data) {
    return adminRequest(`/admin/${resource}/${id}`, "PUT", data);
  },
  adminDelete(resource, id) {
    return adminRequest(`/admin/${resource}/${id}`, "DELETE");
  },
  adminUploadImage(filename, base64) {
    return adminRequest("/admin/uploads", "POST", { filename, base64 }).then((result) => Object.assign({}, result, {
      url: absoluteAssetUrl(result.url || result.path || result.publicUrl || "")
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
  getHosts: () => withFallback(() => remote("/hosts"), () => hosts.map(normalizeRecordImages)),
  getCourses: (type = "") => withFallback(() => remote(`/courses${type ? `?type=${type}` : ""}`), () => normalizeImageResponse(type ? courses.filter((item) => item.courseType === type) : courses)),
  getCourse: (id) => withFallback(() => remote(`/courses/${id}`), () => normalizeRecordImages(courses.find((item) => item.id === id))),
  getStays: () => withFallback(() => remote("/stays"), () => stays.map(normalizeRecordImages)),
  getRooms: (propertyId) => withFallback(() => remote(`/rooms${propertyId ? `?propertyId=${propertyId}` : ""}`), () => normalizeImageResponse(propertyId ? rooms.filter((item) => item.propertyId === propertyId) : rooms)),
  getRoom: (id) => withFallback(() => remote(`/rooms/${id}`), () => normalizeRecordImages(rooms.find((item) => item.id === id))),
  getTravelRoutes: () => withFallback(() => remote("/travel-routes"), () => travelRoutes.map(normalizeRecordImages)),
  getTravelRoute: (id) => withFallback(() => remote(`/travel-routes/${id}`), () => normalizeRecordImages(travelRoutes.find((item) => item.id === id))),
  getArticles: () => withFallback(() => remote("/articles"), () => articles.map(normalizeRecordImages)),
  getArticle: (id) => withFallback(() => remote(`/articles/${id}`), () => normalizeRecordImages(articles.find((item) => item.id === id))),
  submitInquiry(data) {
    return withFallback(() => request("/inquiries", "POST", data), () => {
      const inquiries = wx.getStorageSync("inquiries") || [];
      const inquiry = Object.assign({ id: Date.now(), status: "pending", createdAt: new Date().toISOString() }, data);
      inquiries.unshift(inquiry);
      wx.setStorageSync("inquiries", inquiries);
      return inquiry;
    }, { requireRemote: true });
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
        paymentChannel: "manual",
        paymentMethod: data.paymentMethod || "",
        paymentNote: data.paymentNote || "待人工确认收款",
        confirmNote: data.confirmNote || "",
        contactName: data.contactName || "",
        contactPhone: data.contactPhone || "",
        remark: data.remark || "",
        status: "pending_payment",
        checkInDate: data.checkInDate,
        checkOutDate: data.checkOutDate,
        createdAt: new Date().toISOString()
      };
      return saveOrder(order);
    }, { requireRemote: true });
  },
  getOrders: () => withFallback(() => request("/orders"), () => getOrders()),
  mockPay(orderNo) {
    return withFallback(() => request(`/payments/mock-pay`, "POST", { orderNo }), () => updateOrderStatus(orderNo, "paid"), { requireRemote: true });
  }
};

module.exports = {
  api
};
