import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { auth, onlyOwner } from "../middleware/auth.js";
import User from "../models/User.js";

const router = Router();

// REGISTER API

// REGISTER API - Only an existing owner can register users
router.post("/register", auth, onlyOwner, async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      error: "Please provide all required fields"
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      error: "Password must be at least 8 characters"
    });
  }

  if (await User.findOne({ email })) {
    return res.status(409).json({
      error: "Email already registered"
    });
  }

  const hash = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email,
    password: hash,
    role: role === "owner" ? "owner" : "baker"
  });

  res.status(201).json({
    message: "User registered successfully",
    id: user._id
  });
});


// LOGIN API
router.post("/login", async (req, res) => {
  try {
    const user = await User.findOne({
      email: req.body.email
    });

    // Check password
    const ok = user &&
      (await bcrypt.compare(req.body.password, user.password));

    if (!ok) {
      return res.status(401).json({
        error: "Wrong email or password"
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({ token });

  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ error: "Login failed" });
  }
});

export default router;
