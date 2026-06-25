import { BadRequestException, Body, Controller, Post } from "@nestjs/common";
import { findOrderByNo, markOrderPaid } from "../domain/order-state";

function paymentMissingKeys() {
  return ["WECHAT_MCH_ID", "WECHAT_API_V3_KEY", "WECHAT_NOTIFY_URL"].filter((key) => !process.env[key]);
}

@Controller("payments")
export class PaymentController {
  @Post("mock-pay")
  mockPay(@Body() body: { orderNo?: string }) {
    if (!body.orderNo) {
      throw new BadRequestException("缺少订单号");
    }
    const paid = markOrderPaid(body.orderNo, {
      paymentChannel: "mock"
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
    const orderNo = String(body.orderNo || "");
    if (!orderNo) {
      throw new BadRequestException("缺少订单号");
    }
    const order = findOrderByNo(orderNo);
    if (order.status !== "pending_payment") {
      throw new BadRequestException("只有待支付订单可以发起支付");
    }
    const missing = paymentMissingKeys();
    return {
      ready: missing.length === 0,
      missing,
      prepayId: missing.length ? "" : `pending-real-prepay-${Date.now()}`,
      orderNo,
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
