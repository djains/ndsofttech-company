import mongoose from "mongoose";

const BotSchema = new mongoose.Schema({
    name: { type: String, required: true },
    level: { type: Number, required: true, default: 1 },
    health: { type: Number, required: true, default: 100 },
    attack: { type: Number, required: true },
    defense: { type: Number, required: true },
    rarity: {
        type: String,
        enum: ["common", "rare", "epic", "legendary"],
        default: "common",
    },
    img: { type: String },
    createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Bot", BotSchema);
