
import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";

const app = express();

app.use(helmet());

app.use(cors({ origin: process.env.CLIENT_URL }));

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("DB connected"))
  .catch((e) => console.error("DB error:", e.message));

app.listen(process.env.PORT || 5000, () => {
  console.log("API running");
});
