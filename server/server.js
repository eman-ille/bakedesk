import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/auth.js";
import { auth } from "./middleware/auth.js";


const app = express();

app.use(helmet());

app.use(cors({ origin: process.env.CLIENT_URL }));

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
  console.log("Health check OK");
});

app.use("/api/auth", authRoutes);
app.get("/api/me", auth, (req, res) => res.json(req.user));

// keep this after all routes
app.use((err, req, res, next) => res.status(400).json({ error: err.message }));

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("DB connected"))
  .catch((e) => console.error("DB error:", e.message));

app.listen(process.env.PORT || 1350, () => {
  console.log("API running");
});
