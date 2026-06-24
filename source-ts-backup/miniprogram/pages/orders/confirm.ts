import { api } from "../../services/api";
import { courses, rooms, travelRoutes } from "../../services/mock";

function findProduct(productType: string, productId: number) {
  if (productType === "course") return courses.find((item) => item.id === productId);
  if (productType === "room") return rooms.find((item) => item.id === productId);
  if (productType === "travel") return travelRoutes.find((item) => item.id === productId);
  return undefined;
}

Page({
  data: {
    productType: "course",
    product: null as any,
    checkInDate: "",
    checkOutDate: "",
    form: {
      contactName: "",
      contactPhone: "",
      remark: ""
    }
  },
  onLoad(options) {
    const productType = String(options.productType || "course");
    const product = findProduct(productType, Number(options.productId || 1));
    this.setData({
      productType,
      product,
      checkInDate: options.checkInDate || "",
      checkOutDate: options.checkOutDate || ""
    });
  },
  input(event: WechatMiniprogram.Input) {
    this.setData({ [`form.${event.currentTarget.dataset.field}`]: event.detail.value });
  },
  async submit() {
    const { product, productType, form, checkInDate, checkOutDate } = this.data;
    const amount = product.depositPrice || product.price || 0;
    const order = await api.createOrder({
      productType,
      productId: product.id,
      productTitle: product.title || product.name,
      amountType: product.depositPrice ? "deposit" : "full",
      totalAmount: amount,
      contactName: form.contactName,
      contactPhone: form.contactPhone,
      remark: form.remark,
      checkInDate,
      checkOutDate
    } as any);
    wx.navigateTo({ url: `/pages/orders/list?payOrderNo=${order.orderNo}` });
  }
});
