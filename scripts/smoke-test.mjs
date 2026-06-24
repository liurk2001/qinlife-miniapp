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

const home = await call("/home");
const courses = await call("/courses");
const inquiry = await call("/inquiries", {
  method: "POST",
  body: JSON.stringify({ type: "travel", name: "测试用户", phone: "13800000000", message: "想咨询西部游学" })
});
const order = await call("/orders", {
  method: "POST",
  body: JSON.stringify({ productType: "course", productId: 1, totalAmount: 380, contactName: "测试用户", contactPhone: "13800000000" })
});
const paid = await call("/payments/mock-pay", {
  method: "POST",
  body: JSON.stringify({ orderNo: order.orderNo })
});
const dashboard = await call("/admin/dashboard", {
  headers: { "Content-Type": "application/json", Authorization: "Bearer local-admin-token" }
});

console.log(JSON.stringify({
  homeBanners: home.banners.length,
  courses: courses.length,
  inquiryStatus: inquiry.status,
  orderNo: order.orderNo,
  paidStatus: paid.order.status,
  dashboard
}, null, 2));
