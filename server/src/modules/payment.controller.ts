import { Body, Controller, Post, NotFoundException } from "@nestjs/common";
import { list, update } from "../data/mock-store";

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
    return {
      prepayId: `mock-prepay-${Date.now()}`,
      orderNo: body.orderNo,
      phase: "真实微信支付 APIv3 二期接入"
    };
  }

  @Post("wechat/notify")
  wechatNotify() {
    return {
      received: true,
      phase: "真实回调验签二期接入"
    };
  }
}
