import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { BUSINESS_RULES } from "../constants/businessRules.js";
import { validateCoupon } from "./coupons.service.js";
import { getDeliverySlots } from "./deliverySlots.service.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ORDERS_FILE = path.join(__dirname, "../data/orders.json");

async function readOrders() {
  try {
    const rawOrders = await fs.readFile(ORDERS_FILE, "utf8");
    return JSON.parse(rawOrders);
  } catch {
    return [];
  }
}

async function writeOrders(orders) {
  await fs.writeFile(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf8");
}

function sanitizeItems(items) {
  return items.map((item, index) => {
    const id = Number(item.id);
    const title = String(item.title || "").trim();
    const price = Math.round(Number(item.price));
    const quantity = Number(item.quantity);
    const unit = String(item.unit || "pc").trim();
    const thumbnail = String(item.thumbnail || "").trim();

    if (!Number.isFinite(id)) {
      throw new Error(`Item at position ${index + 1} is missing a valid id.`);
    }

    if (!title) {
      throw new Error(`Item at position ${index + 1} is missing a title.`);
    }

    if (!Number.isFinite(price) || price <= 0) {
      throw new Error(`Item at position ${index + 1} has an invalid price.`);
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error(`Item at position ${index + 1} has an invalid quantity.`);
    }

    return {
      id,
      title,
      price,
      quantity,
      unit,
      thumbnail,
    };
  });
}

function validateSlot(deliverySlotId) {
  const slotId = String(deliverySlotId || "").trim();

  if (!slotId) {
    throw new Error("Delivery slot is required.");
  }

  const slotsResponse = getDeliverySlots();
  const allSlots = slotsResponse.days.flatMap((day) => day.slots);

  const slot = allSlots.find((item) => item.id === slotId);

  if (!slot) {
    throw new Error("Delivery slot not found.");
  }

  if (slot.isFull) {
    throw new Error("Delivery slot is full. Please choose another slot.");
  }

  return slot;
}

export async function createOrder(payload) {
  const userId = Number(payload.userId);

  if (!Number.isFinite(userId)) {
    throw new Error("userId is required.");
  }

  const customer = payload.customer || {};

  const name = String(customer.name || "").trim();
  const phone = String(customer.phone || "").trim();
  const address = String(customer.address || "").trim();

  if (!name || !phone || !address) {
    throw new Error("Customer name, phone, and address are required.");
  }

  if (!Array.isArray(payload.items) || payload.items.length === 0) {
    throw new Error("At least one item is required.");
  }

  const items = sanitizeItems(payload.items);

  const subtotal = Math.round(
    items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  );

  if (subtotal < BUSINESS_RULES.minOrderAmount) {
    throw new Error(
      `Minimum order amount is ৳${BUSINESS_RULES.minOrderAmount}.`,
    );
  }

  const slot = validateSlot(payload.deliverySlotId);

  let discount = 0;
  let couponCode = null;

  if (payload.couponCode) {
    const couponResult = validateCoupon(payload.couponCode, subtotal);

    if (!couponResult.valid) {
      throw new Error(couponResult.message);
    }

    discount = couponResult.discount;
    couponCode = couponResult.code;
  }

  const deliveryFee =
    subtotal >= BUSINESS_RULES.freeDeliveryAbove
      ? 0
      : BUSINESS_RULES.deliveryFee;

  const total = Math.max(0, subtotal - discount + deliveryFee);

  const orders = await readOrders();

  const newOrder = {
    id: `ORD-${randomUUID().slice(0, 8).toUpperCase()}`,
    userId,
    customer: {
      name,
      phone,
      address,
    },
    items,
    subtotal,
    discount,
    deliveryFee,
    total,
    couponCode,
    deliverySlot: {
      id: slot.id,
      label: `${slot.date} ${slot.startTime} - ${slot.endTime}`,
    },
    paymentMethod: "cash_on_delivery",
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  orders.unshift(newOrder);

  await writeOrders(orders);

  return newOrder;
}

export async function getOrders(userId) {
  const orders = await readOrders();

  const sortedOrders = [...orders].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  );

  if (userId === undefined || userId === "") {
    return sortedOrders;
  }

  const numericUserId = Number(userId);

  if (!Number.isFinite(numericUserId)) {
    return sortedOrders;
  }

  return sortedOrders.filter((order) => order.userId === numericUserId);
}
