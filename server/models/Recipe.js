import mongoose from "mongoose";
const schema = new mongoose.Schema({
  menuItem: { type: mongoose.Schema.Types.ObjectId, ref: "MenuItem", required: true },
  lines: [{
    ingredient: { type: mongoose.Schema.Types.ObjectId, ref: "Ingredient", required: true },
    qtyPerKg: { type: Number, required: true },
  }],
}, { timestamps: true });
export default mongoose.model("Recipe", schema);