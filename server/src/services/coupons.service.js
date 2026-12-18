// Mock database of coupons
const MOCK_COUPONS = [
  {
    code: "WELCOME50",
    type: "flat",
    value: 50,
    minSubtotal: 500,
    description: "৳50 off on your first order",
  },
  {
    code: "SAVE10",
    type: "percent",
    value: 10,
    maxDiscount: 100,
    minSubtotal: 800,
    description: "10% off up to ৳100",
  },
  {
    code: "BIG150",
    type: "flat",
    value: 150,
    minSubtotal: 1500,
    description: "৳150 off on large orders",
  },
];

export function getAvailableCoupons() {
  return MOCK_COUPONS.map(({ code, description, minSubtotal }) => ({
    code,
    description,
    minSubtotal,
  }));
}

export function validateCoupon(code, subtotal) {
  const coupon = MOCK_COUPONS.find(
    (c) => c.code.toLowerCase() === code.toLowerCase(),
  );

  if (!coupon) {
    return { valid: false, message: "Invalid coupon code." };
  }

  if (subtotal < coupon.minSubtotal) {
    return {
      valid: false,
      message: `Minimum subtotal of ৳${coupon.minSubtotal} required for this coupon.`,
    };
  }

  let discount = 0;

  if (coupon.type === "flat") {
    discount = coupon.value;
  } else if (coupon.type === "percent") {
    discount = (subtotal * coupon.value) / 100;
    if (coupon.maxDiscount && discount > coupon.maxDiscount) {
      discount = coupon.maxDiscount;
    }
  }

  // Round to nearest integer for clean BDT values
  discount = Math.round(discount);

  return {
    valid: true,
    code: coupon.code,
    discount,
    message: `Coupon applied! You saved ৳${discount}.`,
  };
}
