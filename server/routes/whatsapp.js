// WAHA calls this for every incoming WhatsApp message.
// It only creates DRAFT orders. The owner still approves them.
import { Router } from "express";
import Order from "../models/Order.js";
import MenuItem from "../models/MenuItem.js";
import { phoneFromChat } from "../utils/whatsapp.js";
import { readOrder, buildDraft } from "../utils/orderReader.js";
import { notifyOwnerOfDraft } from "../utils/email.js";
import { reply, menuText, askText, draftText } from "../utils/bot.js";

const router = Router();
const seen = new Set();   // WAHA may deliver the same message twice
const recent = new Map(); // phone -> messages that are not an order yet
let queue = Promise.resolve(); // one message at a time, so no double drafts

async function handle(msg) {
  const phone = await phoneFromChat(msg.from);
  if (!phone) return;

  // Details sent earlier that were not enough for an order yet (last 2 hours)
  const old = recent.get(phone);
  let text = [old && Date.now() - old.at < 2 * 36e5 ? old.text : "", msg.body]
    .filter(Boolean).join("\n").slice(-2000);

  const menu = await MenuItem.find({ active: true });
  let read = await readOrder(text, menu, process.env.GEMINI_API_KEY);
  let draft = buildDraft(read, menu);

  if (!draft && read?.wantsMenu) return reply(msg.from, menuText(menu));
  if (!draft && read?.greeting) {
    return reply(msg.from, `Assalam o alaikum! Welcome to our bakery.\n\n${menuText(menu)}`);
  }

  // A complete order always gets its own draft. A message with no cake name
  // (an address, a time, "make it 3 kg") changes the latest open draft.
  if (!draft && !read?.cake) {
    const open = await Order.findOne({
      status: "draft",
      source: "whatsapp",
      "customer.phone": phone,
      updatedAt: { $gt: new Date(Date.now() - 2 * 36e5) },
    }).sort({ createdAt: -1 });

    if (open) {
      text = (open.rawMessage + "\n" + msg.body).slice(-2000);
      read = await readOrder(text, menu, process.env.GEMINI_API_KEY);
      draft = buildDraft(read, menu);
      if (!draft) return;
      recent.delete(phone);
      // Do not overwrite a draft the owner approved while Gemini was reading
      await Order.updateOne({ _id: open._id, status: "draft" }, { ...draft, rawMessage: text });
      // Stay quiet after "ok" or "thanks", when nothing changed
      if (draftText(draft) !== draftText(open)) await reply(msg.from, draftText(draft));
      return;
    }
  }

  if (!draft) {
    recent.set(phone, { text, at: Date.now() });
    console.log("WhatsApp message read, but no cake and weight yet");
    if (read?.isOrder) await reply(msg.from, askText(read, menu));
    return;
  }
  recent.delete(phone);

  const order = await Order.create({
    ...draft,
    rawMessage: text,
    customer: { name: read.name || msg._data?.notifyName || msg._data?.pushName || phone, phone },
    source: "whatsapp",
  });
  notifyOwnerOfDraft(order);
  await reply(msg.from, draftText(draft));
}

router.post("/webhook", (req, res) => {
  const key = process.env.SERVICE_API_KEY;
  if (!key || req.query.key !== key) return res.status(401).json({ error: "Wrong key" });
  res.json({ ok: true }); // answer at once, then work

  const { event, payload: msg } = req.body || {};
  if (event !== "message" || !msg?.body || msg.fromMe) return;
  if (!/@(c\.us|s\.whatsapp\.net|lid)$/.test(msg.from || "")) return; // no groups or statuses
  if (seen.has(msg.id)) return;
  seen.add(msg.id);
  if (seen.size > 1000) seen.delete(seen.values().next().value);

  if (!process.env.GEMINI_API_KEY) {
    return console.error("WhatsApp order ignored: GEMINI_API_KEY is missing");
  }
  queue = queue.then(() => handle(msg)).catch((err) => console.error("WhatsApp order failed:", err.message));
});

export default router;
