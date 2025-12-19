import mongoose from "mongoose";

const BattleSessionSchema = new mongoose.Schema({
    walletId: { type: String, required: true },
    botId: { type: mongoose.Schema.Types.ObjectId, ref: "Bot", required: true },

    // Player current state
    playerCurrentHealth: { type: Number, required: true },
    playerCurrentStamina: { type: Number, required: true },

    // Bot current state
    botCurrentHealth: { type: Number, required: true },
    botCurrentStamina: { type: Number, required: true },

    // Battle tracking
    totalDamageDealt: { type: Number, default: 0 },
    totalDamageTaken: { type: Number, default: 0 },

    status: {
        type: String,
        enum: ["ongoing", "finished"],
        default: "ongoing",
    },
    result: {
        type: String,
        enum: ["player_win", "bot_win", "draw", "surrendered", "abandoned", null],
        default: null,
    },
    // Rewards earned (if player won)
    rewards: {
        coins: { type: Number, default: 0 },
        nft: { type: Object, default: null }
    },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
    finishedAt: { type: Date, default: null },
});

// Auto-delete finished sessions after 24 hours
BattleSessionSchema.index({ finishedAt: 1 }, { expireAfterSeconds: 86400, partialFilterExpression: { finishedAt: { $ne: null } } });

export default mongoose.model("BattleSession", BattleSessionSchema);
