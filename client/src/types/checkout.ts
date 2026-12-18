export interface DeliverySlot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  startISO: string;
  endISO: string;
  capacity: number;
  remaining: number;
  isFull: boolean;
}

export interface DeliveryDay {
  date: string;
  label: string;
  slots: DeliverySlot[];
}

export interface DeliverySlotsResponse {
  timezone: string;
  generatedAt: string;
  rules: {
    minOrderAmount: number;
    freeDeliveryAbove: number;
    bufferHours: number;
    deliveryStartHour: number;
    deliveryEndHour: number;
    slotDurationMinutes: number;
  };
  days: DeliveryDay[];
}

export interface CouponSummary {
  code: string;
  description: string;
  minSubtotal: number;
}

export interface AppliedCoupon {
  code: string;
  discount: number;
  message: string;
}

export interface CouponValidationResponse {
  valid: boolean;
  code?: string;
  discount?: number;
  message: string;
}

export interface OrderItem {
  id: number;
  title: string;
  price: number;
  quantity: number;
  unit: string;
  thumbnail: string;
}

export interface OrderPayload {
  userId: number;
  customer: {
    name: string;
    phone: string;
    address: string;
  };
  deliverySlotId: string;
  couponCode?: string;
  paymentMethod: "cash_on_delivery";
  items: OrderItem[];
}

export interface Order {
  id: string;
  userId: number;
  customer: {
    name: string;
    phone: string;
    address: string;
  };
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  couponCode: string | null;
  deliverySlot: {
    id: string;
    label: string;
  };
  paymentMethod: string;
  status: string;
  createdAt: string;
}
