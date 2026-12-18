import { create } from "zustand";
import type { AppliedCoupon } from "../types/checkout";

interface CheckoutState {
  selectedSlotId: string | null;
  coupon: AppliedCoupon | null;
  setSlot: (slotId: string | null) => void;
  setCoupon: (coupon: AppliedCoupon) => void;
  clearCoupon: () => void;
  resetCheckout: () => void;
}

/**
 * Deliberately not persisted: delivery slots expire and coupon eligibility
 * depends on the live cart, so stale selections must never survive a reload.
 */
export const useCheckoutStore = create<CheckoutState>((set) => ({
  selectedSlotId: null,
  coupon: null,

  setSlot: (slotId) => set({ selectedSlotId: slotId }),

  setCoupon: (coupon) => set({ coupon }),

  clearCoupon: () => set({ coupon: null }),

  resetCheckout: () => set({ selectedSlotId: null, coupon: null }),
}));
