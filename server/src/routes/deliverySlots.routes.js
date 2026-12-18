import { Router } from "express";
import { getDeliverySlots } from "../services/deliverySlots.service.js";

const router = Router();

router.get("/", (req, res) => {
  try {
    res.json(getDeliverySlots());
  } catch (error) {
    res.status(500).json({
      error: "Failed to generate delivery slots",
    });
  }
});

export default router;
