import { Router } from "express";
import Order from "../models/Order.js";
import { serviceOrAuth } from "../middleware/service.js";
import { findDue } from "../utils/reminders.js";

const router = Router();

// Which orders need a payment reminder right now
router.get("/due", serviceOrAuth, async (req, res) => {
  const orders = await Order.find({
    remindersStopped: { $ne: true },
    status: { $in: ["confirmed", "ready", "advance_received"] },
  });

  res.json(findDue(orders));
});

export default router;
