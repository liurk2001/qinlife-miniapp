import { Body, Controller, Get, Headers, NotFoundException, Param, Post, Put, UnauthorizedException } from "@nestjs/common";
import { readBearerUser } from "../common/token";
import { assertPublicOrderPatch } from "../domain/order-state";
import { create, find, list, ResourceName, update, upsertUserByOpenid } from "../data/mock-store";

function productTitle(productType: string, productId: number) {
  const resource: ResourceName = productType === "room" ? "rooms" : productType === "travel" ? "travel-routes" : "courses";
  const product = find(resource, productId);
  return String(product?.title || product?.name || "预约订单");
}

function canReadOrder(order: Record<string, unknown>, openid = "") {
  const owner = String(order.userOpenid || "");
  if (!owner) return !openid;
  return Boolean(openid && owner === openid);
}

@Controller("orders")
export class OrderController {
  @Get()
  list(@Headers("authorization") authorization?: string) {
    const user = readBearerUser(authorization);
    const openid = user?.openid || "";
    return list("orders").filter((order) => canReadOrder(order, openid));
  }

  @Get(":id")
  detail(@Param("id") id: string, @Headers("authorization") authorization?: string) {
    const row = find("orders", Number(id));
    const user = readBearerUser(authorization);
    if (!row || !canReadOrder(row, user?.openid || "")) throw new NotFoundException("订单不存在");
    return row;
  }

  @Post()
  create(@Body() body: Record<string, unknown>, @Headers("authorization") authorization?: string) {
    const user = readBearerUser(authorization);
    if (!user?.openid) {
      throw new UnauthorizedException("请先登录后再提交订单");
    }
    const productType = String(body.productType || "course");
    const productId = Number(body.productId || 0);
    const row = create("orders", {
      ...body,
      orderNo: `QL${Date.now()}`,
      productTitle: body.productTitle || productTitle(productType, productId),
      status: "pending_payment",
      paidAmount: 0,
      paymentChannel: "manual",
      paymentMethod: body.paymentMethod || "",
      paymentNote: body.paymentNote || "待人工确认收款",
      confirmNote: body.confirmNote || "",
      userOpenid: user.openid,
      userType: "wechat",
      createdAt: new Date().toISOString()
    }) as Record<string, unknown>;
    const userOrders = list("orders").filter((order) => String(order.userOpenid || "") === user.openid);
    upsertUserByOpenid(user.openid, {
      orderCount: userOrders.length,
      lastOrderNo: row.orderNo,
      lastOrderAt: row.createdAt,
      lastOrderTitle: row.productTitle,
      lastOrderStatus: row.status
    });
    return row;
  }

  @Put(":id")
  update(@Param("id") id: string, @Body() body: Record<string, unknown>, @Headers("authorization") authorization?: string) {
    assertPublicOrderPatch(body);
    const current = find("orders", Number(id));
    const user = readBearerUser(authorization);
    if (!current || !canReadOrder(current, user?.openid || "")) throw new NotFoundException("订单不存在");
    const row = update("orders", Number(id), body);
    if (!row) throw new NotFoundException("订单不存在");
    return row;
  }
}
