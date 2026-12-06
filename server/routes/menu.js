
import { Router } from "express";
import MenuItem from "../models/MenuItem.js";
import { auth, onlyOwner } from "../middleware/auth.js";
import { z } from "zod";

const menuSchema = z.object({
  name: z.string().min(2),
  basePricePerKg: z.number().positive()
});

const router = Router();

// READ
router.get("/", auth, async (req, res) => {
  res.json(await MenuItem.find());
});

// CREATE
router.post("/", auth, onlyOwner, async (req, res) => {
    const data = menuSchema.parse(req.body);

    const item = await MenuItem.create(data);
    res.status(201).json(item);
});

// UPDATE
router.put("/:id", auth, onlyOwner, async (req, res) => {
  const item = await MenuItem.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );

  res.json(item);
});

// DELETE
router.delete("/:id", auth, onlyOwner, async (req, res) => {
  await MenuItem.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default router;
