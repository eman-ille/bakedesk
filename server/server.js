import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/auth.js";
import { auth } from "./middleware/auth.js";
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

const app = express();

app.use(helmet());

app.use(cors({ origin: process.env.CLIENT_URL }));

app.use(express.json());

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