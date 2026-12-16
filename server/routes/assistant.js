import { Router } from "express";
import { z } from "zod";
import Order from "../models/Order.js";
import Ingredient from "../models/Ingredients.js";
import { auth, onlyOwner } from "../middleware/auth.js";
import { getPakistanDayRange } from "../utils/dates.js";
import { summariseOrder, answerWithRules, askGemini } from "../utils/assistant.js";

const router = Router();
const bodySchema = z.object({ question: z.string().trim().min(1).max(500) });

// YYYY-MM-DD in Pakistan, `offset` days from today
function pakistanDate(offset = 0) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit" })
      .formatToParts(new Date()).map((x) => [x.type, x.value])
  );
  const d = new Date(Date.UTC(+p.year, +p.month - 1, +p.day));
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}

async function ordersOn(date) {
  const { start, end } = getPakistanDayRange(date);
  return Order.find({ deliveryTime: { $gte: start, $lt: end }, status: { $nin: ["cancelled", "draft"] } })
    .sort({ deliveryTime: 1 });
}

// Everything the chatbot is allowed to know. No phones, no addresses.
async function getBakeryFacts() {
  const todayDate = pakistanDate(0);
  const tomorrowDate = pakistanDate(1);
  const [todayOrders, tomorrowOrders, ingredients, openOrders, draftCount] = await Promise.all([
    ordersOn(todayDate),
    ordersOn(tomorrowDate),
    Ingredient.find(),
    Order.find({ status: { $in: ["confirmed", "advance_received", "ready", "balance_due"] } }),
    Order.countDocuments({ status: "draft" }),
  ]);

  const kg = (orders) => orders.reduce((s, o) => s + o.items.reduce((t, i) => t + (i.weightKg || 0), 0), 0);

  return {
    todayDate,
    tomorrowDate,
    today: todayOrders.map(summariseOrder),
    tomorrow: tomorrowOrders.map(summariseOrder),
    tomorrowKg: kg(tomorrowOrders),
    maxKg: Number(process.env.MAX_KG_PER_DAY || 20),
    lowStock: ingredients
      .filter((i) => i.stock <= i.lowStockLevel)
      .map((i) => ({ name: i.name, stock: i.stock, unit: i.unit, lowStockLevel: i.lowStockLevel })),
    unpaid: openOrders.map(summariseOrder).filter((o) => o.balance > 0),
    draftCount,
  };
}

// POST /api/assistant   { question }   (owner only)
router.post("/", auth, onlyOwner, async (req, res) => {
  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Please type a question (max 500 characters)" });
  const { question } = parsed.data;

  try {
    const facts = await getBakeryFacts();
    const key = process.env.GEMINI_API_KEY;

    if (key) {
      try {
        const answer = await askGemini(question, facts, key);
        return res.json({ answer, mode: "gemini" });
      } catch (err) {
        // Never print the key. Fall back to simple answers.
        console.error("Gemini failed:", err.message);
      }
    }
    res.json({ answer: answerWithRules(question, facts), mode: "rules" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
