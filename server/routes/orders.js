
import { Router } from "express";
import { z } from "zod";
import Order from "../models/Order.js";
import PendingMessage from "../models/PendingMessage.js";
import MenuItem from "../models/MenuItem.js";
import { auth } from "../middleware/auth.js";
import { calculatePrice } from "../utils/price.js";
import { notifyOwnerOfDraft } from "../utils/email.js";
import { sendWhatsApp } from "../utils/whatsapp.js";
import { botOn } from "../utils/bot.js";
import { cleanPkMobile, PHONE_ERROR } from "../utils/phone.js";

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
  // The phone number is used for WhatsApp, so it must be a real mobile number
  const phone = cleanPkMobile(req.body?.customer?.phone);
  if (!phone) return res.status(400).json({ error: PHONE_ERROR });
  req.body.customer.phone = phone;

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

// EDIT ADDRESS AND DELIVERY TIME (owner only)
router.patch("/:id", auth, async (req, res) => {
  if (req.user.role !== "owner") return res.status(403).json({ error: "Owner only" });
  if (!/^[a-f0-9]{24}$/i.test(req.params.id)) return res.status(404).json({ error: "Order not found" });
  let phone;
  if (req.body?.phone !== undefined) {
    phone = cleanPkMobile(req.body.phone);
    if (!phone) return res.status(400).json({ error: PHONE_ERROR });
  }
  const data = z.object({
    address: z.string().trim().min(3).max(300).optional(),
    deliveryTime: z.coerce.date().optional(),
  }).parse(req.body);
  if (phone) data["customer.phone"] = phone;

  const order = await Order.findOneAndUpdate(
    { _id: req.params.id, status: { $nin: ["completed", "cancelled"] } },
    data,
    { returnDocument: "after" }
  );
  if (!order) return res.status(400).json({ error: "This order can no longer be edited" });
  res.json(order);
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

  // Money must be recorded before these steps
  const paid = order.advancePaid || 0;
  if (status === "advance_received" && paid <= 0) {
    return res.status(400).json({ error: "Use Record payment to enter the advance" });
  }
  if (status === "completed" && paid < order.total) {
    return res.status(400).json({ error: "Record the remaining payment before completing" });
  }

  const approved = order.status === "draft" && status === "confirmed";
  order.status = status;
  order.lastReminderAt = undefined;

  await order.save();

  // Old reminders no longer match the order
  await PendingMessage.updateMany(
    { orderId: order._id, status: "waiting" },
    { status: "skipped" }
  );

  // Tell the WhatsApp customer (not awaited, so approving stays quick)
  if (approved && order.source === "whatsapp" && botOn()) {
    sendWhatsApp(order.customer?.phone, `Your order is confirmed. Total: Rs ${order.total.toLocaleString("en-US")}. Thank you!`)
      .catch((err) => console.error("Confirmation not sent:", err.message));
  }

  res.json(order);
});

export default router;
