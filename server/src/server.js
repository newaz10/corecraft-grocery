import express from "express";
import cors from "cors";
import deliverySlotsRouter from "./routes/deliverySlots.routes.js";
import couponsRouter from "./routes/coupons.routes.js";
import ordersRouter from "./routes/orders.routes.js";

const app = express();

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "corecraft-grocery-api",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/delivery-slots", deliverySlotsRouter);
app.use("/api/coupons", couponsRouter);
app.use("/api/orders", ordersRouter);

app.listen(PORT, () => {
  console.log(`API running at http://localhost:${PORT}`);
});
