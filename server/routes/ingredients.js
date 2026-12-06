
import { Router } from "express";
import Ingredients from "../models/Ingredients.js";
import { auth, onlyOwner } from "../middleware/auth.js";

const router = Router();

// READ
router.get("/", auth, async (req, res) => {
  res.json(await Ingredients.find());
});

// CREATE
router.post("/", auth, onlyOwner, async (req, res) => {
  const item = await Ingredients.create(req.body);
  res.status(201).json(item);
});

// UPDATE
router.put("/:id", auth, onlyOwner, async (req, res) => {
  const item = await Ingredients.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );

  res.json(item);
});

// DELETE
router.delete("/:id", auth, onlyOwner, async (req, res) => {
  await Ingredients.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default router;
