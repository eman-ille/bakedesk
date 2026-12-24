
import { Router } from "express";
import Order from "../models/Order.js";
import { serviceOrAuth } from "../middleware/service.js";
import { getPakistanDayRange } from "../utils/dates.js";

const router = Router();

router.get("/", serviceOrAuth, async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({
        error: "Please provide a date in YYYY-MM-DD format"
      });
    }

    const { start, end } = getPakistanDayRange(date);

    const orders = await Order.find({
      deliveryTime: { $gte: start, $lt: end },
      status: { $nin: ["cancelled", "draft"] }
    });

    const usedKg = orders.reduce(
      (sum, order) =>
        sum + order.items.reduce(
          (itemSum, item) => itemSum + item.weightKg,
          0
        ),
      0
    );

    const maxKg = Number(process.env.MAX_KG_PER_DAY || 20);

    res.json({
      date,
      usedKg,
      maxKg,
      freeKg: maxKg - usedKg
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

export default router;
