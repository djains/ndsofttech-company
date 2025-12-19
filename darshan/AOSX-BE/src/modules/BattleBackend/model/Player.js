import mongoose from "mongoose";

const EquipmentSchema = new mongoose.Schema({
    assetId: { type: String },
    name: { type: String },
    img: { type: String },
    rarity: { type: String },
    tier: { type: String },
    ap: { type: String, default: "0" },
    dp: { type: String, default: "0" },
}, { _id: false });

const PlayerSchema = new mongoose.Schema({
    walletId: { type: String, required: true },
    name: { type: String }, // Player name

    // Stats
    maxHealth: { type: Number, default: 100 },
    health: { type: Number, default: 100 },
    maxStamina: { type: Number, default: 100 },
    stamina: { type: Number, default: 100 },
    attack: { type: Number, default: 20 },
    defense: { type: Number, default: 15 },

    // Equipment (default items)
    equipment: {
        avatar: { type: EquipmentSchema, default: null },
        weapon: { type: EquipmentSchema, default: null },
        armor: { type: EquipmentSchema, default: null },
        helmet: { type: EquipmentSchema, default: null },
        shield: { type: EquipmentSchema, default: null },
        boots: { type: EquipmentSchema, default: null },
    },

    // NFT Collection (won items + starter items)
    collection: [{
        assetId: { type: String },
        templateId: { type: String },
        name: { type: String },
        img: { type: String },
        category: { type: String },
        schema: { type: String },
        rarity: { type: String },
        tier: { type: String },
        ap: { type: String },
        dp: { type: String },
        wonAt: { type: Date, default: Date.now },
    }],

    // Battle Stats (Weekly - resets every week)
    wins: { type: Number, default: 0 },
    losses: { type: Number, default: 0 },
    draws: { type: Number, default: 0 },
    totalBattles: { type: Number, default: 0 },
    totalDamageDealt: { type: Number, default: 0 },
    weeklyStatsResetAt: { type: Date, default: Date.now },

    // Permanent Stats
    totalCoins: { type: Number, default: 0 },
    totalCollectionItems: { type: Number, default: 0 },
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },

    // Legacy fields
    selectedNFT: { type: String },
    img: { type: String },
    lastRecoveryAt: { type: Date, default: Date.now },
    lastBattleAt: { type: Date },
    createdAt: { type: Date, default: Date.now },
}, {
    suppressReservedKeysWarning: true // Suppress warning for 'collection' field
});

PlayerSchema.index({ walletId: 1 }, { unique: true });

export default mongoose.model("Player", PlayerSchema);
