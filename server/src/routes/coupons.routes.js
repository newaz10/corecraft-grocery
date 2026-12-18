import { Router } from "express";
import {
  getAvailableCoupons,
  validateCoupon,
} from "../services/coupons.service.js";

const router = Router();

router.get("/", (req, res) => {
  res.json(getAvailableCoupons());
});

router.post("/validate", (req, res) => {
  const { code, subtotal } = req.body;

  if (!code || typeof subtotal !== "number") {
    return res.status(400).json({
      valid: false,
      message: "Coupon code and numeric subtotal are required.",
    });
  }

  const result = validateCoupon(code, subtotal);

  // Return 200 OK even if invalid, the frontend will handle the UI state
  res.json(result);
});

export default router;
