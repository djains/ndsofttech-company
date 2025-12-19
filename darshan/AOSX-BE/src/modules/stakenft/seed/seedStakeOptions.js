import mongoose from "mongoose";
import dotenv from "dotenv";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import Constant from "../models/Constant.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const seedStakeOptions = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Read JSON file
    const stakeOptionsPath = join(__dirname, "stakeOptions.json");
    const stakeOptions = JSON.parse(readFileSync(stakeOptionsPath, "utf-8"));

    await Constant.updateOne(
      { key: "STAKE_OPTIONS" },
      { key: "STAKE_OPTIONS", value: stakeOptions },
      { upsert: true }
    );

    console.log("✅ Stake options seeded successfully");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding stake options:", error);
    process.exit(1);
  }
};

seedStakeOptions();
