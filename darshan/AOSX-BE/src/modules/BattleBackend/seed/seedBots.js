import mongoose from "mongoose";
import Bot from "../model/Bot.js";
import dotenv from "dotenv";

dotenv.config();

const BOT_DATA = [
    {
        name: "Durn the Blade",
        level: 1,
        health: 100,
        attack: 18,
        defense: 12,
        rarity: "common",
        img: "https://res.cloudinary.com/djcierone/image/upload/v1763715368/profile_character_ydvv0s.png",
    },
    {
        name: "Fangfoot Ranger",
        level: 2,
        health: 110,
        attack: 22,
        defense: 14,
        rarity: "common",
        img: "https://res.cloudinary.com/djcierone/image/upload/v1763715368/profile_character_ydvv0s.png",
    },
    {
        name: "Iron-Skulled Guard",
        level: 3,
        health: 120,
        attack: 26,
        defense: 18,
        rarity: "common",
        img: "https://res.cloudinary.com/djcierone/image/upload/v1763715368/profile_character_ydvv0s.png",
    },
    {
        name: "Crimson Sellsword",
        level: 4,
        health: 130,
        attack: 30,
        defense: 22,
        rarity: "rare",
        img: "https://res.cloudinary.com/djcierone/image/upload/v1763715368/profile_character_ydvv0s.png",
    },
    {
        name: "Stonehide Veteran",
        level: 5,
        health: 140,
        attack: 34,
        defense: 26,
        rarity: "rare",
        img: "https://res.cloudinary.com/djcierone/image/upload/v1763715368/profile_character_ydvv0s.png",
    },
    {
        name: "Wyrmblade Initiate",
        level: 6,
        health: 150,
        attack: 38,
        defense: 28,
        rarity: "rare",
        img: "https://res.cloudinary.com/djcierone/image/upload/v1763715368/profile_character_ydvv0s.png",
    },
    {
        name: "Nightwind Assassin",
        level: 7,
        health: 140,
        attack: 48,
        defense: 24,
        rarity: "epic",
        img: "https://res.cloudinary.com/djcierone/image/upload/v1763715368/profile_character_ydvv0s.png",
    },
    {
        name: "Aegis Paladin",
        level: 8,
        health: 170,
        attack: 42,
        defense: 38,
        rarity: "epic",
        img: "https://res.cloudinary.com/djcierone/image/upload/v1763715368/profile_character_ydvv0s.png",
    },
    {
        name: "Ravenous Warlord",
        level: 9,
        health: 180,
        attack: 52,
        defense: 36,
        rarity: "epic",
        img: "https://res.cloudinary.com/djcierone/image/upload/v1763715368/profile_character_ydvv0s.png",
    },
    {
        name: "Elder Ironmaw",
        level: 10,
        health: 200,
        attack: 58,
        defense: 42,
        rarity: "legendary",
        img: "https://res.cloudinary.com/djcierone/image/upload/v1763715368/profile_character_ydvv0s.png",
    },
    {
        name: "Shadowbane Champion",
        level: 11,
        health: 220,
        attack: 64,
        defense: 46,
        rarity: "legendary",
        img: "https://res.cloudinary.com/djcierone/image/upload/v1763715368/profile_character_ydvv0s.png",
    },
    {
        name: "Dragonheart Overlord",
        level: 12,
        health: 250,
        attack: 72,
        defense: 52,
        rarity: "legendary",
        img: "https://res.cloudinary.com/djcierone/image/upload/v1763715368/profile_character_ydvv0s.png",
    },
];

async function seedBots() {
    try {
        // Clean old bots
        await Bot.deleteMany({});
        console.log("Cleared existing bots");

        // Insert new bots
        await Bot.insertMany(BOT_DATA);
        console.log(`Successfully inserted ${BOT_DATA.length} bots`);

        return { success: true, count: BOT_DATA.length };
    } catch (error) {
        console.error("Error seeding bots:", error);
        throw error;
    }
}

// Run seed if executed directly
const MONGO_URI =
    process.env.MONGO_URI || process.env.MONGODB_URI || "mongodb://localhost:27017/age-of-swords";

mongoose
    .connect(MONGO_URI)
    .then(async () => {
        console.log("Connected to MongoDB");
        await seedBots();
        await mongoose.disconnect();
        console.log("Disconnected from MongoDB");
        process.exit(0);
    })
    .catch((err) => {
        console.error("MongoDB connection error:", err);
        process.exit(1);
    });

export default seedBots;
