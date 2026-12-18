import { Router } from "express";
import { createOrder, getOrders } from "../services/orders.service.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const orders = await getOrders(req.query.userId);

    res.json(orders);
  } catch {
    res.status(500).json({
      error: "Failed to fetch orders",
    });
  }
});

router.post("/", async (req, res) => {
  try {
    const order = await createOrder(req.body);

    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({
      error: error.message,
    });
  }
});

export default router;
