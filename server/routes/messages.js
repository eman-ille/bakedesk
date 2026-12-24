import { Router } from "express";
import Order from "../models/Order.js";
import PendingMessage from "../models/PendingMessage.js";
import { auth, onlyOwner } from "../middleware/auth.js";
import { serviceOrAuth } from "../middleware/service.js";
import { findDue, messageText } from "../utils/reminders.js";
import { sendWhatsApp } from "../utils/whatsapp.js";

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
    status: { $in: ["confirmed", "ready", "balance_due"] },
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

// Owner approves a message, and it goes to the customer on WhatsApp
router.post("/:id/send", auth, onlyOwner, async (req, res) => {
  // Claim it first, so a double click cannot send it twice
  const msg = await PendingMessage.findOneAndUpdate(
    { _id: req.params.id, status: "waiting" },
    { status: "sent", sentAt: new Date() },
    { returnDocument: "after" }
  );
  if (!msg) return res.status(400).json({ error: "This message was already handled" });

  try {
    await sendWhatsApp(msg.phone, msg.text);
  } catch (err) {
    // Not delivered, so put it back in the list
    await PendingMessage.updateOne({ _id: msg._id }, { status: "waiting", $unset: { sentAt: 1 } });
    return res.status(502).json({ error: err.message });
  }

  await Order.findByIdAndUpdate(msg.orderId, { lastReminderAt: new Date() });
  res.json(msg);
});

// Owner writes their own message to a customer
router.post("/custom", auth, onlyOwner, async (req, res) => {
  const orderId = String(req.body.orderId || "");
  const text = String(req.body.text || "").trim();
  if (!/^[a-f0-9]{24}$/i.test(orderId) || !text || text.length > 1000) {
    return res.status(400).json({ error: "Choose a customer and write up to 1000 characters" });
  }
  const order = await Order.findById(orderId);
  if (!order) return res.status(404).json({ error: "Order not found" });

  try {
    await sendWhatsApp(order.customer?.phone, text);
  } catch (err) {
    return res.status(502).json({ error: err.message });
  }
  res.json({ sent: true });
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
