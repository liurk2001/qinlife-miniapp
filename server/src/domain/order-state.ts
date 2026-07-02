import { BadRequestException, NotFoundException } from "@nestjs/common";
import { find, list, update } from "../data/mock-store";

export const orderStatuses = [
  "pending_payment",
  "paid",
  "pending_confirm",
  "confirmed",
  "completed",
  "cancelled",
  "refunded"
] as const;

export type OrderStatus = typeof orderStatuses[number];
export type OrderStatusActor = "admin" | "payment" | "refund";

const protectedOrderFields = new Set([
  "status",
  "paidAmount",
  "paidAt",
  "paymentChannel",
  "paymentMethod",
  "paymentNote",
  "confirmNote",
  "transactionId",
  "refundedAmount",
  "refundedAt"
]);

const allowedTransitions: Record<OrderStatusActor, Partial<Record<OrderStatus, OrderStatus[]>>> = {
  payment: {
    pending_payment: ["paid"]
  },
  admin: {
    pending_payment: ["paid", "pending_confirm", "cancelled"],
    paid: ["pending_confirm", "confirmed", "cancelled", "refunded"],
    pending_confirm: ["confirmed", "cancelled", "refunded"],
    confirmed: ["completed", "cancelled", "refunded"],
    completed: ["refunded"],
    cancelled: [],
    refunded: []
  },
  refund: {
    paid: ["refunded"],
    pending_confirm: ["refunded"],
    confirmed: ["refunded"],
    completed: ["refunded"]
  }
};

function isOrderStatus(value: unknown): value is OrderStatus {
  return orderStatuses.includes(value as OrderStatus);
}

function statusLog(fromStatus: OrderStatus, toStatus: OrderStatus, actor: OrderStatusActor, note = "") {
  return {
    fromStatus,
    toStatus,
    actor,
    note,
    createdAt: new Date().toISOString()
  };
}

export function assertPublicOrderPatch(payload: Record<string, unknown>) {
  const protectedFields = Object.keys(payload).filter((key) => protectedOrderFields.has(key));
  if (protectedFields.length) {
    throw new BadRequestException(`普通订单接口不能修改支付字段：${protectedFields.join(", ")}`);
  }
}

export function updateOrderWithStatusGuard(id: number, payload: Record<string, unknown>, actor: OrderStatusActor) {
  const current = find("orders", id);
  if (!current) throw new NotFoundException("订单不存在");

  const fromStatus = String(current.status || "pending_payment") as OrderStatus;
  const toStatus = payload.status === undefined ? fromStatus : String(payload.status) as OrderStatus;
  if (!isOrderStatus(fromStatus) || !isOrderStatus(toStatus)) {
    throw new BadRequestException("订单状态不合法");
  }

  const existingLogs = Array.isArray(current.statusLogs) ? current.statusLogs : [];
  const incomingLogs = Array.isArray(payload.statusLogs) ? payload.statusLogs : existingLogs;
  const hasIncomingStatusLog = Array.isArray(payload.statusLogs) && incomingLogs.length > existingLogs.length;
  const nextPayload = { ...payload };

  if (toStatus !== fromStatus) {
    const allowed = allowedTransitions[actor][fromStatus] || [];
    if (!allowed.includes(toStatus)) {
      throw new BadRequestException(`订单状态不能从 ${fromStatus} 变更为 ${toStatus}`);
    }
    nextPayload.statusLogs = hasIncomingStatusLog
      ? incomingLogs
      : [...existingLogs, statusLog(fromStatus, toStatus, actor, String(payload.followUpNote || payload.remark || ""))];
  } else if (incomingLogs !== existingLogs) {
    nextPayload.statusLogs = incomingLogs;
  }

  return update("orders", id, nextPayload);
}

export function markOrderPaid(orderNo: string, payload: Record<string, unknown>) {
  const order = (findOrderByNo(orderNo));
  return updateOrderWithStatusGuard(Number(order.id), {
    status: "paid",
    paidAmount: payload.paidAmount ?? order.totalAmount ?? 0,
    paidAt: payload.paidAt || new Date().toISOString(),
    paymentChannel: payload.paymentChannel || "mock",
    transactionId: payload.transactionId || ""
  }, "payment");
}

export function findOrderByNo(orderNo: string) {
  const rows = list("orders");
  const order = rows.find((item) => item.orderNo === orderNo);
  if (!order) throw new NotFoundException("订单不存在");
  return order;
}
