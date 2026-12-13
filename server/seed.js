
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import MenuItem from "./models/MenuItem.js";
import Ingredient from "./models/Ingredients.js";
import Recipe from "./models/Recipe.js";
import User from "./models/User.js";

await mongoose.connect(process.env.MONGODB_URI);

// Clear old demo data
await Recipe.deleteMany({});
await Ingredient.deleteMany({});
await MenuItem.deleteMany({});

// 1. Create menu items
const menuItems = await MenuItem.insertMany([
  {
    name: "Chocolate Cake",
    basePricePerKg: 2500,
    flavours: ["chocolate"]
  },
  {
    name: "Vanilla Cake",
    basePricePerKg: 2200,
    flavours: ["vanilla"]
  },
  {
    name: "Red Velvet",
    basePricePerKg: 2800,
    flavours: ["red velvet"]
  }
]);

// 2. Create ingredients
const ingredients = await Ingredient.insertMany([
  { name: "Flour", unit: "g", stock: 5000, lowStockLevel: 1000 },
  { name: "Sugar", unit: "g", stock: 4000, lowStockLevel: 1000 },
  { name: "Butter", unit: "g", stock: 2000, lowStockLevel: 500 },
  { name: "Cocoa Powder", unit: "g", stock: 1000, lowStockLevel: 200 },
  { name: "Milk", unit: "ml", stock: 3000, lowStockLevel: 500 },
  { name: "Eggs", unit: "pcs", stock: 30, lowStockLevel: 6 }
]);

// 3. Create recipes
await Recipe.insertMany([
  {
    menuItem: menuItems[0]._id,
    lines: [
      { ingredient: ingredients[0]._id, qtyPerKg: 300 },
      { ingredient: ingredients[1]._id, qtyPerKg: 200 },
      { ingredient: ingredients[2]._id, qtyPerKg: 150 },
      { ingredient: ingredients[3]._id, qtyPerKg: 100 },
      { ingredient: ingredients[4]._id, qtyPerKg: 200 },
      { ingredient: ingredients[5]._id, qtyPerKg: 2 }
    ]
  },
  {
    menuItem: menuItems[1]._id,
    lines: [
      { ingredient: ingredients[0]._id, qtyPerKg: 300 },
      { ingredient: ingredients[1]._id, qtyPerKg: 200 },
      { ingredient: ingredients[2]._id, qtyPerKg: 150 },
      { ingredient: ingredients[4]._id, qtyPerKg: 200 },
      { ingredient: ingredients[5]._id, qtyPerKg: 2 }
    ]
  },
  {
    menuItem: menuItems[2]._id,
    lines: [
      { ingredient: ingredients[0]._id, qtyPerKg: 300 },
      { ingredient: ingredients[1]._id, qtyPerKg: 200 },
      { ingredient: ingredients[2]._id, qtyPerKg: 150 },
      { ingredient: ingredients[3]._id, qtyPerKg: 80 },
      { ingredient: ingredients[4]._id, qtyPerKg: 200 },
      { ingredient: ingredients[5]._id, qtyPerKg: 2 }
    ]
  }
]);

// 4. Create owner account if it doesn't exist
const hashedPassword = await bcrypt.hash("ChangeThisPassword123!", 10);

await User.findOneAndUpdate(
  { email: "owner@bakedesk.local" },
  {
    name: "BakeDesk Owner",
    email: "owner@bakedesk.local",
    password: hashedPassword,
    role: "owner"
  },
  { upsert: true, new: true, setDefaultsOnInsert: true }
);

console.log("BakeDesk demo data seeded successfully!");

await mongoose.disconnect();
