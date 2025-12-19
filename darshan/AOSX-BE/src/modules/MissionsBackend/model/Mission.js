import mongoose from "mongoose";

const MissionSchema = new mongoose.Schema({
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    description: { type: String },
    type: { 
        type: String, 
        enum: ["daily", "weekly"], 
        required: true 
    },
    stars: { 
        type: Number, 
        required: true, 
        min: 1, 
        max: 3 
    },
    image: { type: String, required: true },
    nftRewardImage: { type: String }, // NFT reward image for weekly missions
    hasNFTReward: { type: Boolean, default: false }, // True for 3-star weekly missions
    rewardCoins: { type: Number, default: 0 },
    rewardXP: { type: Number, default: 0 },
    requirement: {
        type: { type: String, required: true }, // "win_battles", "play_battles", "claim_reward", "collect_coins", "deal_damage", "login_streak", "leaderboard_rank"
        target: { type: Number, required: true },
    },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    weeklyNFTReward: { type: String }, // Stores the NFT reward for the current week
    weeklyNFTRewardExpiry: { type: Date }, // When the weekly NFT reward expires
    createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Mission", MissionSchema);
