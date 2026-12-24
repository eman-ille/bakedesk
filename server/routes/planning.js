
import { Router } from "express";
import Order from "../models/Order.js";
import Recipe from "../models/Recipe.js";
import Ingredient from "../models/Ingredients.js";
import { serviceOrAuth } from "../middleware/service.js";
import { getPakistanDayRange } from "../utils/dates.js";
import { auth, onlyOwner } from "../middleware/auth.js";
import { sendEmail, buildShoppingEmail } from "../utils/email.js";

const router = Router();

async function buildTomorrowPlan() {
    // Get tomorrow's date in Pakistan
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Karachi",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(new Date());

    const dateParts = Object.fromEntries(
      parts.map(part => [part.type, part.value])
    );

    const today = new Date(Date.UTC(
      Number(dateParts.year),
      Number(dateParts.month) - 1,
      Number(dateParts.day)
    ));

    today.setUTCDate(today.getUTCDate() + 1);

    const tomorrow = today.toISOString().slice(0, 10);

    // Get the start and end of tomorrow
    const { start, end } = getPakistanDayRange(tomorrow);

    // Get tomorrow's orders, excluding cancelled ones
    const orders = await Order.find({
      deliveryTime: { $gte: start, $lt: end },
      status: { $nin: ["cancelled", "draft"] }
    }).sort({ deliveryTime: 1 });

    // Calculate total cake weight
    const usedKg = orders.reduce(
      (sum, order) =>
        sum + order.items.reduce(
          (itemSum, item) => itemSum + item.weightKg,
          0
        ),
      0
    );

    const maxKg = Number(process.env.MAX_KG_PER_DAY || 20);

    // Calculate ingredient requirements
    const needs = {};

    for (const order of orders) {
      for (const item of order.items) {
        const recipe = await Recipe.findOne({
          menuItem: item.menuItem
        });

        for (const line of recipe?.lines || []) {
          const id = String(line.ingredient);

          needs[id] =
            (needs[id] || 0) + line.qtyPerKg * item.weightKg;
        }
      }
    }

    // Compare required ingredients with available stock
    const warnings = [];
    const shopping = [];

    const ingredients = await Ingredient.find();

    for (const ing of ingredients) {
      const need = needs[String(ing._id)] || 0;

      shopping.push({
        ingredient: ing.name,
        unit: ing.unit,
        needed: need,
        available: ing.stock,
        shortage: Math.max(0, need - ing.stock)
      });

      if (need > ing.stock) {
        warnings.push(
          `Low stock: ${ing.name} need ${need}, have ${ing.stock}`
        );
      }
    }

    // Check daily baking capacity
    if (usedKg > maxKg) {
      warnings.push(
        `Over capacity: ${usedKg}kg of ${maxKg}kg`
      );
    }

    return {
      date: tomorrow,
      orders,
      usedKg,
      maxKg,
      shopping,
      warnings
    };
}

router.get("/tomorrow", serviceOrAuth, async (req, res) => {
  try {
    res.json(await buildTomorrowPlan());
  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

// Email the shopping list to the owner (owner only)
router.post("/email-list", auth, onlyOwner, async (req, res) => {
  try {
    if (!process.env.BREVO_API_KEY || !process.env.OWNER_EMAIL) {
      return res.status(503).json({ error: "Email is not set up on the server yet" });
    }
    const plan = await buildTomorrowPlan();
    await sendEmail({ to: process.env.OWNER_EMAIL, ...buildShoppingEmail(plan) });
    res.json({ sent: true });
  } catch (error) {
    console.error("Shopping list email failed:", error.message);
    res.status(502).json({ error: "The email could not be sent. Try again." });
  }
});

export default router;
