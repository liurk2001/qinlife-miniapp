const base = process.env.BASE_API_URL || "http://localhost:3000/api/v1";

async function call(path, options) {
  const res = await fetch(`${base}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const body = await res.json();
  if (!res.ok || body.code !== 0) {
    throw new Error(`${path} failed: ${JSON.stringify(body)}`);
  }
  return body.data;
}

async function callExpectFail(path, options) {
  const res = await fetch(`${base}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  if (res.ok) {
    const body = await res.json();
    throw new Error(`${path} should fail but passed: ${JSON.stringify(body)}`);
  }
  return res.status;
}

const adminLogin = await call("/auth/admin-login", {
  method: "POST",
  body: JSON.stringify({ username: process.env.ADMIN_USERNAME || "admin", password: process.env.ADMIN_PASSWORD || "admin123456" })
});
const wechatLogin = await call("/auth/wechat-login", {
  method: "POST",
  body: JSON.stringify({ code: "smoke-code" })
});
const wechatLoginOther = await call("/auth/wechat-login", {
  method: "POST",
  body: JSON.stringify({ code: "smoke-code-other" })
});
const wechatPhone = await call("/auth/wechat-phone", {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${wechatLogin.token}` },
  body: JSON.stringify({ code: "smoke-phone-code" })
});
const adminHeaders = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${adminLogin.token}`
};

const home = await call("/home");
const health = await call("/system/health");
const readiness = await call("/system/readiness");
const readinessCheckCount = Object.keys(readiness.checks || {}).length;
const content = await call("/content");
const courses = await call("/courses");
const inquiry = await call("/inquiries", {
  method: "POST",
  body: JSON.stringify({ type: "travel", name: "测试用户", phone: "13800000000", message: "想咨询西部游学" })
});
const guestOrderGuard = await callExpectFail("/orders", {
  method: "POST",
  body: JSON.stringify({ productType: "course", productId: 1, totalAmount: 380, contactName: "测试用户", contactPhone: "13800000000" })
});
const order = await call("/orders", {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${wechatLogin.token}` },
  body: JSON.stringify({ productType: "course", productId: 1, totalAmount: 380, contactName: "测试用户", contactPhone: "13800000000" })
});
const otherOrder = await call("/orders", {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${wechatLoginOther.token}` },
  body: JSON.stringify({ productType: "course", productId: 2, totalAmount: 500, contactName: "测试用户", contactPhone: "13800000000" })
});
const myOrders = await call("/orders", {
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${wechatLogin.token}` }
});
const otherOrders = await call("/orders", {
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${wechatLoginOther.token}` }
});
const publicOrderStatusGuard = await callExpectFail(`/orders/${order.id}`, {
  method: "PUT",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${wechatLogin.token}` },
  body: JSON.stringify({ status: "paid", paidAmount: 380 })
});
const crossUserOrderGuard = await callExpectFail(`/orders/${otherOrder.id}`, {
  method: "PUT",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${wechatLogin.token}` },
  body: JSON.stringify({ remark: "不应允许修改别人的订单" })
});
const wechatPrepay = await call("/payments/wechat/prepay", {
  method: "POST",
  body: JSON.stringify({ orderNo: order.orderNo })
});
const paid = await call("/payments/mock-pay", {
  method: "POST",
  body: JSON.stringify({ orderNo: order.orderNo })
});
const dashboard = await call("/admin/dashboard", {
  headers: adminHeaders
});
const backup = await call("/admin/export", {
  headers: adminHeaders
});
const importPreview = await call("/admin/import/preview", {
  method: "POST",
  headers: adminHeaders,
  body: JSON.stringify({ backup })
});
const section = await call("/admin/content-sections", {
  headers: adminHeaders
});
const users = await call("/admin/users", {
  headers: adminHeaders
});
const followedInquiry = await call(`/admin/inquiries/${inquiry.id}`, {
  method: "PUT",
  headers: adminHeaders,
  body: JSON.stringify({
    status: "contacted",
    followUpNote: "自动测试跟进记录",
    statusLogs: [{
      fromStatus: inquiry.status,
      toStatus: "contacted",
      note: "自动测试跟进记录",
      operator: "smoke-test",
      createdAt: new Date().toISOString()
    }]
  })
});
const createdSource = await call("/admin/content-sources", {
  method: "POST",
  headers: adminHeaders,
  body: JSON.stringify({ name: "smoke-test-source", sourceType: "test", description: "自动测试临时数据", status: "inactive" })
});
await call(`/admin/content-sources/${createdSource.id}`, {
  method: "DELETE",
  headers: adminHeaders
});
const uploaded = await call("/admin/uploads", {
  method: "POST",
  headers: adminHeaders,
  body: JSON.stringify({
    filename: "smoke.png",
    base64: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII="
  })
});

console.log(JSON.stringify({
  homeBanners: home.banners.length,
  wechatLoginMode: wechatLogin.mode,
  wechatPhoneMode: wechatPhone.mode,
  users: users.length,
  healthOk: health.ok,
  readinessPhase: readiness.phase,
  readinessCheckCount,
  contentCourses: content.courses.length,
  contentGallery: content.homeGallery.length,
  courses: courses.length,
  inquiryStatus: inquiry.status,
  followedInquiryStatus: followedInquiry.status,
  followedInquiryLogs: followedInquiry.statusLogs.length,
  orderNo: order.orderNo,
  guestOrderGuard,
  myOrders: myOrders.length,
  otherOrders: otherOrders.length,
  publicOrderStatusGuard,
  crossUserOrderGuard,
  wechatPrepayReady: wechatPrepay.ready,
  paidStatus: paid.order.status,
  dashboard,
  backupResources: Object.keys(backup.data).length,
  importPreviewResources: importPreview.resources.length,
  sections: section.length,
  uploaded: uploaded.url
}, null, 2));
