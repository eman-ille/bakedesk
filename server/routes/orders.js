
import { Router } from "express";
import Order from "../models/Order.js";
import MenuItem from "../models/MenuItem.js";
import { auth } from "../middleware/auth.js";
import { calculatePrice } from "../utils/price.js";

const router = Router();

// CREATE ORDER
router.post("/", auth, async (req, res) => {
  const {
    items,
    customer,
    deliveryTime,
    address
  } = req.body;

  let total = 0;
  const lines = [];

  for (const it of items) {

    const menu = await MenuItem.findById(it.menuItem);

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
    total
  });

  res.status(201).json(order);
});

// GET ALL ORDERS
router.get("/", auth, async (req, res) => {

  const filter = req.query.status
    ? { status: req.query.status }
    : {};

  res.json(
    await Order.find(filter).sort({ deliveryTime: 1 })
  );
});

// UPDATE ORDER STATUS
router.patch("/:id/status", auth, async (req, res) => {

  const allowed = [
    "draft",
    "confirmed",
    "advance_received",
    "ready",
    "balance_due",
    "completed",
    "cancelled"
  ];

  if (!allowed.includes(req.body.status)) {
    return res.status(400).json({
      error: "Bad status"
    });
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true }
  );

  res.json(order);
});

export default router;
