
import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  customer: {
    name: String,
    phone: String
  },

  items: [
    {
      menuItem: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "MenuItem"
      },
      name: String,
      flavour: String,
      weightKg: Number,
      cakeMessage: String,
      price: Number
    }
  ],

  deliveryTime: Date,
  address: String,

  status: {
    type: String,
    enum: [
      "draft",
      "confirmed",
      "advance_received",
      "ready",
      "balance_due",
      "completed",
      "cancelled"
    ],
    default: "draft"
  },

  total: Number,
  advancePaid: {
    type: Number,
    default: 0
  },

  source: String,
  rawMessage: String
});

export default mongoose.model("Order", orderSchema);
