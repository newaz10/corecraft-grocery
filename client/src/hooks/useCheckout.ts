import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createOrder,
  fetchCoupons,
  fetchDeliverySlots,
  fetchOrders,
} from "../services/checkoutService";
import type { OrderPayload } from "../types/checkout";

export function useDeliverySlots() {
  return useQuery({
    queryKey: ["delivery-slots"],
    queryFn: fetchDeliverySlots,
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
}

export function useCoupons() {
  return useQuery({
    queryKey: ["coupons"],
    queryFn: fetchCoupons,
    staleTime: 10 * 60 * 1000,
  });
}

export function useOrders(userId?: number) {
  return useQuery({
    queryKey: ["orders", userId],
    queryFn: () => fetchOrders(userId),
    enabled: typeof userId === "number",
    staleTime: 30 * 1000,
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: OrderPayload) => createOrder(payload),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["delivery-slots"] });
      return order;
    },
  });
}
