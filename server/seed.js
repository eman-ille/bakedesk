
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcrypt";

import User from "./models/User.js";
import MenuItem from "./models/MenuItem.js";
import Ingredient from "./models/Ingredients.js";
import Recipe from "./models/Recipe.js";

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("Connected to MongoDB");

    // 1. Create or update the owner
    const email = process.env.SEED_OWNER_EMAIL || "owner@bakery.com";
    const password = process.env.SEED_OWNER_PASSWORD;

    if (!password || password.length < 8) {
      throw new Error(
        "Set SEED_OWNER_PASSWORD (8+ characters) in .env"
      );
    }

    await User.findOneAndUpdate(
      { email },
      {
        name: "Owner",
        email,
        password: await bcrypt.hash(password, 10),
        role: "owner"
      },
      { upsert: true, new: true }
    );

    console.log("Owner account created/updated");

    // 2. Create or update ingredients
    const ing = {};

    const ingredients = [
      { name: "Flour", unit: "g", stock: 10000, lowStockLevel: 2000 },
      { name: "Sugar", unit: "g", stock: 6000, lowStockLevel: 1500 },
      { name: "Butter", unit: "g", stock: 4000, lowStockLevel: 1000 },
      { name: "Cocoa powder", unit: "g", stock: 1500, lowStockLevel: 500 },
      { name: "Eggs", unit: "pcs", stock: 60, lowStockLevel: 12 }
    ];

    for (const x of ingredients) {
      ing[x.name] = await Ingredient.findOneAndUpdate(
        { name: x.name },
        x,
        { upsert: true, new: true }
      );
    }

    console.log("Ingredients created/updated");

    // 3. Create menu items and their recipes
    const menu = [
      {
        name: "Chocolate Cake",
        basePricePerKg: 2500,
        flavours: ["chocolate"],
        lines: {
          Flour: 400,
          Sugar: 300,
          Butter: 250,
          "Cocoa powder": 80,
          Eggs: 4
        }
      },
      {
        name: "Vanilla Cake",
        basePricePerKg: 2200,
        flavours: ["vanilla"],
        lines: {
          Flour: 420,
          Sugar: 300,
          Butter: 260,
          Eggs: 4
        }
      },
      {
        name: "Red Velvet",
        basePricePerKg: 2800,
        flavours: ["red velvet"],
        lines: {
          Flour: 400,
          Sugar: 320,
          Butter: 250,
          "Cocoa powder": 30,
          Eggs: 4
        }
      }
    ];

    for (const m of menu) {
      const { lines, ...data } = m;

      const item = await MenuItem.findOneAndUpdate(
        { name: m.name },
        data,
        { upsert: true, new: true }
      );

      await Recipe.findOneAndUpdate(
        { menuItem: item._id },
        {
          menuItem: item._id,
          lines: Object.entries(lines).map(([name, qtyPerKg]) => ({
            ingredient: ing[name]._id,
            qtyPerKg
          }))
        },
        { upsert: true, new: true }
      );
    }

    console.log("Menu items and recipes created/updated");
    console.log("Seeding completed successfully!");

  } catch (error) {
    console.error("Seeding failed:", error);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
  }
}

seed();
