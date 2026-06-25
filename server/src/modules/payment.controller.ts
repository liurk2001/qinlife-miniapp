import { Body, Controller, Post, NotFoundException } from "@nestjs/common";
import { list, update } from "../data/mock-store";

function paymentMissingKeys() {
  return ["WECHAT_MCH_ID", "WECHAT_API_V3_KEY", "WECHAT_NOTIFY_URL"].filter((key) => !process.env[key]);
}

@Controller("payments")
export class PaymentController {
  @Post("mock-pay")
  mockPay(@Body() body: { orderNo?: string }) {
    const orders = list("orders");
    const order = orders.find((item) => item.orderNo === body.orderNo);
    if (!order) throw new NotFoundException("订单不存在");
    const paid = update("orders", Number(order.id), {
      status: "paid",
      paidAmount: order.totalAmount || 0,
      paidAt: new Date().toISOString()
    });
    return {
      order: paid,
      payment: {
        paymentChannel: "mock",
        status: "paid"
      }
    };
  }

  @Post("wechat/prepay")
  wechatPrepay(@Body() body: Record<string, unknown>) {
    const missing = paymentMissingKeys();
    return {
      ready: missing.length === 0,
      missing,
      prepayId: missing.length ? "" : `pending-real-prepay-${Date.now()}`,
      orderNo: body.orderNo,
      phase: missing.length
        ? "微信支付配置未完成，第三期当前不生成真实支付参数。"
        : "微信支付配置已填写，下一步接入 APIv3 下单签名。"
    };
  }

  @Post("wechat/notify")
  wechatNotify() {
    return {
      received: true,
      phase: "第三期当前只保留回调入口；真实回调必须补充 APIv3 验签后才能改订单状态。"
    };
  }
}
