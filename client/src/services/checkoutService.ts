import { apiFetch } from "../lib/api";
import type {
  AppliedCoupon,
  CouponSummary,
  CouponValidationResponse,
  DeliverySlotsResponse,
  Order,
  OrderPayload,
} from "../types/checkout";

export function fetchDeliverySlots(): Promise<DeliverySlotsResponse> {
  return apiFetch<DeliverySlotsResponse>("/delivery-slots");
}

export function fetchCoupons(): Promise<CouponSummary[]> {
  return apiFetch<CouponSummary[]>("/coupons");
}

export async function validateCoupon(
  code: string,
  subtotal: number,
): Promise<AppliedCoupon> {
  const result = await apiFetch<CouponValidationResponse>("/coupons/validate", {
    method: "POST",
    body: JSON.stringify({ code: code.trim().toUpperCase(), subtotal }),
  });

  if (!result.valid || typeof result.discount !== "number" || !result.code) {
    throw new Error(result.message);
  }

  return {
    code: result.code,
    discount: result.discount,
    message: result.message,
  };
}

export function createOrder(payload: OrderPayload): Promise<Order> {
  return apiFetch<Order>("/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchOrders(userId?: number): Promise<Order[]> {
  const query = typeof userId === "number" ? `?userId=${userId}` : "";
  return apiFetch<Order[]>(`/orders${query}`);
}
