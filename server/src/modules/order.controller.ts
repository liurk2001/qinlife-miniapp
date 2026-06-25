import { Body, Controller, Get, NotFoundException, Param, Post, Put } from "@nestjs/common";
import { assertPublicOrderPatch } from "../domain/order-state";
import { create, find, list, ResourceName, update } from "../data/mock-store";

function productTitle(productType: string, productId: number) {
  const resource: ResourceName = productType === "room" ? "rooms" : productType === "travel" ? "travel-routes" : "courses";
  const product = find(resource, productId);
  return String(product?.title || product?.name || "预约订单");
}

@Controller("orders")
export class OrderController {
  @Get()
  list() {
    return list("orders");
  }

  @Get(":id")
  detail(@Param("id") id: string) {
    const row = find("orders", Number(id));
    if (!row) throw new NotFoundException("订单不存在");
    return row;
  }

  @Post()
  create(@Body() body: Record<string, unknown>) {
    const productType = String(body.productType || "course");
    const productId = Number(body.productId || 0);
    return create("orders", {
      orderNo: `QL${Date.now()}`,
      productTitle: body.productTitle || productTitle(productType, productId),
      status: "pending_payment",
      paidAmount: 0,
      createdAt: new Date().toISOString(),
      ...body
    });
  }

  @Put(":id")
  update(@Param("id") id: string, @Body() body: Record<string, unknown>) {
    assertPublicOrderPatch(body);
    const row = update("orders", Number(id), body);
    if (!row) throw new NotFoundException("订单不存在");
    return row;
  }
}
