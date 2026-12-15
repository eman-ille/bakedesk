import { Router } from "express";
import Order from "../models/Order.js";
import PendingMessage from "../models/PendingMessage.js";
import { auth, onlyOwner } from "../middleware/auth.js";
import { serviceOrAuth } from "../middleware/service.js";
import { findDue, messageText } from "../utils/reminders.js";

const router = Router();

// List messages (waiting ones by default)
router.get("/", auth, async (req, res) => {
  const status = req.query.status || "waiting";
  res.json(await PendingMessage.find({ status }).sort({ createdAt: 1 }));
});

// Draft messages for every order that needs a reminder.
// The owner presses a button, or n8n calls this once a day.
router.post("/generate", serviceOrAuth, async (req, res) => {
  const orders = await Order.find({
    remindersStopped: { $ne: true },
    status: { $in: ["confirmed", "ready", "advance_received"] },
  });

  const created = [];

  for (const d of findDue(orders)) {
    // Do not draft the same reminder twice
    const exists = await PendingMessage.findOne({
      orderId: d.orderId,
      type: d.type,
      status: "waiting",
    });
    if (exists) continue;

    created.push(
      await PendingMessage.create({
        ...d,
        text: messageText(d.type, d.customerName, d.amount),
      })
    );
  }

  res.json({ created: created.length, messages: created });
});

// Owner approves a message.
// TODO: deliver it through n8n and Chatwoot. For now it is only marked as sent.
router.post("/:id/send", auth, onlyOwner, async (req, res) => {
  const msg = await PendingMessage.findById(req.params.id);
  if (!msg) return res.status(404).json({ error: "Message not found" });
  if (msg.status !== "waiting") {
    return res.status(400).json({ error: "This message was already handled" });
  }

  msg.status = "sent";
  msg.sentAt = new Date();
  await msg.save();

  await Order.findByIdAndUpdate(msg.orderId, { lastReminderAt: new Date() });
  res.json(msg);
});

// Owner decides not to send it
router.post("/:id/skip", auth, onlyOwner, async (req, res) => {
  const msg = await PendingMessage.findById(req.params.id);
  if (!msg) return res.status(404).json({ error: "Message not found" });
  if (msg.status !== "waiting") {
    return res.status(400).json({ error: "This message was already handled" });
  }

  msg.status = "skipped";
  await msg.save();

  // Counts as a reminder so the same one does not come back right away
  await Order.findByIdAndUpdate(msg.orderId, { lastReminderAt: new Date() });
  res.json(msg);
});

export default router;
