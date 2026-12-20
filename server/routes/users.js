import { Router } from "express";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { z } from "zod";
import User from "../models/User.js";
import { auth, onlyOwner } from "../middleware/auth.js";

const router = Router();

// Everything here is for the owner only.
// New baker accounts are created with POST /api/auth/register.
router.use(auth, onlyOwner);

// GET /api/users  -> all staff (never includes passwords)
router.get("/", async (req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: 1 });
  res.json(users);
});

// Find a baker by id, or answer with an error and return null
async function findBaker(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404).json({ error: "User not found" });
    return null;
  }
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return null;
  }
  if (user.role !== "baker") {
    res.status(403).json({ error: "Only baker accounts can be changed here" });
    return null;
  }
  return user;
}

// PATCH /api/users/:id/password   { password }
router.patch("/:id/password", async (req, res) => {
  const parsed = z.object({ password: z.string().min(8).max(100) }).safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Password must be at least 8 characters" });
  }
  const user = await findBaker(req, res);
  if (!user) return;
  user.password = await bcrypt.hash(parsed.data.password, 10);
  await user.save();
  res.json({ message: "Password changed" });
});

// DELETE /api/users/:id
router.delete("/:id", async (req, res) => {
  const user = await findBaker(req, res);
  if (!user) return;
  await user.deleteOne();
  res.json({ message: "Account removed" });
});

export default router;
