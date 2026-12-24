import { Router } from "express";
import { z } from "zod";
import Order from "../models/Order.js";
import PendingMessage from "../models/PendingMessage.js";
import { auth, onlyOwner } from "../middleware/auth.js";

const router = Router();

// Owner records a payment: POST /api/orders/:id/payments  { "amount": 2500 }
router.post("/:id/payments", auth, onlyOwner, async (req, res) => {
  const { amount } = z.object({ amount: z.number().positive() }).parse(req.body);

  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });

  if (!["confirmed", "advance_received", "ready", "balance_due"].includes(order.status)) {
    return res.status(400).json({
      error: `Cannot record a payment for a ${order.status} order`,
    });
  }

  const remaining = order.total - order.advancePaid;
  if (amount > remaining) {
    return res.status(400).json({ error: `Payment is more than the remaining Rs ${remaining}` });
  }

  order.advancePaid += amount;
  const fullyPaid = order.advancePaid >= order.total;

  if (order.status === "confirmed") {
    order.status = "advance_received";
  } else if (fullyPaid && ["ready", "balance_due"].includes(order.status)) {
    order.status = "completed";
  }

  if (fullyPaid) {
    order.remindersStopped = true;
  }

  // A waiting reminder now has the wrong amount, so drop it
  await PendingMessage.updateMany(
    { orderId: order._id, status: "waiting" },
    { status: "skipped" }
  );
  order.lastReminderAt = undefined;

  await order.save();
  res.json(order);
});

export default router;
