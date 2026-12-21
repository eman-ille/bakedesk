
import { Router } from "express";
import { z } from "zod";
import Order from "../models/Order.js";
import MenuItem from "../models/MenuItem.js";
import { auth } from "../middleware/auth.js";
import { calculatePrice } from "../utils/price.js";
import { notifyOwnerOfDraft } from "../utils/email.js";

const router = Router();

// Allowed next statuses
const NEXT = {
  draft: ["confirmed", "cancelled"],
  confirmed: ["advance_received", "ready", "cancelled"],
  advance_received: ["ready", "cancelled"],
  ready: ["balance_due", "completed"],
  balance_due: ["completed"],
  completed: [],
  cancelled: [],
};

// Validate incoming order
const createSchema = z.object({
  items: z.array(z.object({
    menuItem: z.string().length(24),
    weightKg: z.number().positive().max(50),
    flavour: z.string().max(40).optional(),
    cakeMessage: z.string().max(100).optional(),
  })).min(1),

  customer: z.object({
    name: z.string().min(1),
    phone: z.string().optional()
  }),

  deliveryTime: z.coerce.date(),
  address: z.string().min(3),
});

// CREATE ORDER
router.post("/", auth, async (req, res) => {
  const { items, customer, deliveryTime, address } =
    createSchema.parse(req.body);

  let total = 0;
  const lines = [];

  for (const it of items) {
    const menu = await MenuItem.findById(it.menuItem);

    if (!menu) {
      return res.status(404).json({
        error: "Menu item not found"
      });
    }

    const price = calculatePrice(
      menu.basePricePerKg,
      it.weightKg
    );

    total += price;

    lines.push({
      ...it,
      name: menu.name,
      price
    });
  }

  const order = await Order.create({
    items: lines,
    customer,
    deliveryTime,
    address,
    total,
    source: "manual"
  });

  // Email the owner that a draft is waiting (never blocks the order)
  if (order.status === "draft") notifyOwnerOfDraft(order);

  res.status(201).json(order);
});

// GET ORDERS WITH FILTERS
router.get("/", auth, async (req, res) => {
  const filter = {};

  if (req.query.status) {
    filter.status = req.query.status;
  }

  if (req.query.from || req.query.to) {
    filter.deliveryTime = {};

    if (req.query.from) {
      filter.deliveryTime.$gte = new Date(req.query.from);
    }

    if (req.query.to) {
      filter.deliveryTime.$lt = new Date(req.query.to);
    }
  }

  res.json(
    await Order.find(filter).sort({ deliveryTime: 1 })
  );
});

// UPDATE ORDER STATUS
router.patch("/:id/status", auth, async (req, res) => {
  const { status } = z.object({
    status: z.enum([
      "draft",
      "confirmed",
      "advance_received",
      "ready",
      "balance_due",
      "completed",
      "cancelled"
    ])
  }).parse(req.body);

  // Only owner can confirm or cancel
  if (
    ["confirmed", "cancelled"].includes(status) &&
    req.user.role !== "owner"
  ) {
    return res.status(403).json({
      error: "Owner only"
    });
  }

  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({
      error: "Order not found"
    });
  }

  // Check whether the transition is allowed
  if (!NEXT[order.status].includes(status)) {
    return res.status(400).json({
      error: `Cannot go from ${order.status} to ${status}`
    });
  }

  order.status = status;

  await order.save();

  res.json(order);
});

export default router;
