import mongoose from "mongoose";

// A drafted message waiting for the owner to Send or Skip
const schema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
  customerName: String,
  phone: String,
  type: { type: String, enum: ["advance_due", "balance_due"], required: true },
  amount: Number,
  text: { type: String, required: true },
  status: { type: String, enum: ["waiting", "sent", "skipped"], default: "waiting" },
  sentAt: Date,
}, { timestamps: true });

export default mongoose.model("PendingMessage", schema);
