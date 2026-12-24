import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import authRoutes from "./routes/auth.js";
import { auth, onlyOwner } from "./middleware/auth.js";
import menuRoutes from "./routes/menu.js";
import ingredientRoutes from "./routes/ingredients.js";
import recipeRoutes from "./routes/recipes.js";
import orderRoutes from "./routes/orders.js";
import capacityRoutes from "./routes/capacity.js";
import planningRoutes from "./routes/planning.js";
import reminderRoutes from "./routes/reminders.js";
import messageRoutes from "./routes/messages.js";
import paymentRoutes from "./routes/payments.js";
import assistantRoutes from "./routes/assistant.js";
import userRoutes from "./routes/users.js";
import uploadRoutes from "./routes/uploads.js";
import whatsappRoutes from "./routes/whatsapp.js";

const app = express();

// Render and Vercel sit behind a proxy, so trust the first one (needed for rate limiting)
app.set("trust proxy", 1);

app.use(helmet());

app.use(cors({ origin: process.env.CLIENT_URL }));

// Photos arrive as base64 text, so this route gets a bigger limit (owner only).
// It must come before the normal express.json() below.
app.use("/api/uploads", auth, onlyOwner, express.json({ limit: "6mb" }), uploadRoutes);

// WhatsApp payloads can be large, so this route also gets its own limit
app.use("/api/whatsapp", express.json({ limit: "2mb" }), whatsappRoutes);

app.use(express.json());

// Rate limiting: slows down password guessing and request floods
app.use("/api/auth", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many login attempts. Please try again in a few minutes." },
}));
app.use("/api", rateLimit({
  windowMs: 60 * 1000,
  limit: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please slow down." },
}));

app.use("/api/auth", authRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/ingredients", ingredientRoutes);
app.use("/api/recipes", recipeRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/capacity", capacityRoutes);
app.use("/api/planning", planningRoutes);
app.use("/api/reminders", reminderRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/orders", paymentRoutes);
app.use("/api/assistant", assistantRoutes);
app.use("/api/users", userRoutes);
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
  console.log("Health check OK");
});

app.get("/api/me", auth, (req, res) => {
  res.json(req.user)
});

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("DB connected");

    app.listen(process.env.PORT || 5000, () => {
      console.log("API running");
    });
  })
  .catch((error) => {
    console.error("DB connection failed:", error.message);
  });
  


app.use((err, req, res, next) => {
  res.status(400).json({
    error: err.message
  });
});