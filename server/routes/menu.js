
import { Router } from "express";
import MenuItem from "../models/MenuItem.js";
import { auth, onlyOwner } from "../middleware/auth.js";
import { z } from "zod";

const base = z.object({
  name: z.string().min(2),
  basePricePerKg: z.number().positive(),
  flavours: z.array(z.string()),
  active: z.boolean(),
  imageUrl: z.string().url().startsWith("https://res.cloudinary.com/"),
});

const menuSchema = z.object({
  name: z.string().min(2),
  basePricePerKg: z.number().positive(),
  flavours: z.array(z.string()).optional(),
  imageUrl: z.string().url().startsWith("https://res.cloudinary.com/").optional(),
});

export const updateMenuSchema = base.partial();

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
  const data = updateMenuSchema.parse(req.body);

  const item = await MenuItem.findByIdAndUpdate(
    req.params.id,
    data,
    { new: true, runValidators: true }
  );

  if (!item) {
    return res.status(404).json({ error: "Menu item not found" });
  }

  res.json(item);
});

// DELETE
router.delete("/:id", auth, onlyOwner, async (req, res) => {
  await MenuItem.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default router;
