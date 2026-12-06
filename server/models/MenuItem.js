import mongoose from "mongoose";
const schema = new mongoose.Schema({
  name: { type: String, required: true },
  basePricePerKg: { type: Number, required: true },
  flavours: [String],
  active: { type: Boolean, default: true },
  imageUrl: String,
}, { timestamps: true });
export default mongoose.model("MenuItem", schema);