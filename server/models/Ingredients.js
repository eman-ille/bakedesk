import mongoose from "mongoose";
const schema = new mongoose.Schema({
  name: { type: String, required: true },
  unit: { type: String, enum: ["g", "ml", "pcs"], required: true },
  stock: { type: Number, default: 0 },
  lowStockLevel: { type: Number, default: 0 },
}, { timestamps: true });
export default mongoose.model("Ingredient", schema);