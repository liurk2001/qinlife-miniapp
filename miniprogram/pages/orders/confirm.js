const { api } = require("../../services/api");
const { getItemAsync } = require("../../services/content");

function findProduct(productType, productId) {
  if (productType === "course") return getItemAsync("courses", productId);
  if (productType === "room") return getItemAsync("stays", productId);
  if (productType === "travel") return getItemAsync("travel", productId);
  return undefined;
}

Page({
  data: {
    productType: "course",
    product: null,
    productTitle: "",
    productSummary: "",
    amountText: "",
    dateText: "",
    checkInDate: "",
    checkOutDate: "",
    form: {
      contactName: "",
      contactPhone: "",
      remark: ""
    }
  },
  async onLoad(options) {
    const productType = String(options.productType || "course");
    const product = await findProduct(productType, Number(options.productId || 1));
    const amount = product ? product.depositPrice || product.price || product.startPrice || 0 : 0;
    const dateText = options.checkInDate ? `入住：${options.checkInDate} 至 ${options.checkOutDate || ""}` : "";
    this.setData({
      productType,
      product,
      productTitle: product ? product.title || product.name : "预约订单",
      productSummary: product ? product.summary : "",
      amountText: `应付：¥${amount}`,
      dateText,
      checkInDate: options.checkInDate || "",
      checkOutDate: options.checkOutDate || ""
    });
  },
  input(event) {
    const field = event.currentTarget.dataset.field;
    const form = Object.assign({}, this.data.form);
    form[field] = event.detail.value;
    this.setData({ form });
  },
  submit() {
    const { product, productType, form, checkInDate, checkOutDate } = this.data;
    if (!product) {
      wx.showToast({ title: "订单信息缺失", icon: "none" });
      return;
    }
    const amount = product.depositPrice || product.price || product.startPrice || 0;
    api.createOrder({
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
    }).then((order) => {
      wx.navigateTo({ url: `/pages/orders/list?payOrderNo=${order.orderNo}` });
    });
  }
});
