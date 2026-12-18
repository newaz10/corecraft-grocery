import { useCartStore } from "../store/cartStore";
import { APP_CONFIG } from "../lib/config";

export function useCartTotals() {
  const items = useCartStore((state) => state.items);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = items.reduce(
    (sum, item) => sum + item.bdtPrice * item.quantity,
    0,
  );

  const isCartEmpty = itemCount === 0;

  const isMinOrderMet = subtotal >= APP_CONFIG.minOrderAmount;

  const missingMinOrder = Math.max(0, APP_CONFIG.minOrderAmount - subtotal);

  const isFreeDeliveryMet = subtotal >= APP_CONFIG.freeDeliveryAbove;

  const missingFreeDelivery = Math.max(
    0,
    APP_CONFIG.freeDeliveryAbove - subtotal,
  );

  const deliveryFee =
    isCartEmpty || isFreeDeliveryMet ? 0 : APP_CONFIG.deliveryFee;

  const total = Math.max(0, subtotal + deliveryFee);

  return {
    items,
    itemCount,
    subtotal,
    isCartEmpty,
    isMinOrderMet,
    missingMinOrder,
    isFreeDeliveryMet,
    missingFreeDelivery,
    deliveryFee,
    total,
  };
}
