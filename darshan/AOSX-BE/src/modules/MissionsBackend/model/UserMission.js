import mongoose from "mongoose";

const UserMissionSchema = new mongoose.Schema({
    walletId: { type: String, required: true, index: true },
    missionId: { type: mongoose.Schema.Types.ObjectId, ref: "Mission", required: true },

    // Embedded mission details for faster queries (denormalized)
    missionDetails: {
        title: { type: String, required: true },
        subtitle: { type: String },
        description: { type: String },
        type: { type: String, enum: ["daily", "weekly"], required: true },
        stars: { type: Number, min: 1, max: 3 },
        image: { type: String },
        nftRewardImage: { type: String },
        hasNFTReward: { type: Boolean, default: false },
        rewardCoins: { type: Number, default: 0 },
        rewardXP: { type: Number, default: 0 },
        requirement: {
            type: { type: String, required: true },
            target: { type: Number, required: true },
        },
    },

    // Progress tracking with detailed history
    progressTracking: {
        current: { type: Number, default: 0 },
        target: { type: Number, required: true },
        percentage: { type: Number, default: 0 }, // Calculated field
        baseline: { type: Number, default: 0 }, // Starting point for daily missions (e.g., player's total battles when mission started)
        lastUpdated: { type: Date, default: Date.now },
        history: [{
            amount: { type: Number },
            timestamp: { type: Date, default: Date.now },
            source: { type: String }, // e.g., "battle_win", "login", etc.
        }],
        
        // Weekly coin tracking (only for weekly coin missions)
        weeklyCoinsAccumulator: { type: Number, default: 0 },
        lastKnownCoins: { type: Number, default: 0 },
        totalWeeklyCoinsCollected: { type: Number, default: 0 }, // Persistent weekly total
        weeklyCoinsResetAt: { type: Date }, // When weekly coins should reset
        weeklyBaseline: { type: Number, default: 0 }, // Baseline coins at start of weekly period
    },

    // Status flags
    completed: { type: Boolean, default: false },
    claimed: { type: Boolean, default: false },

    // Timestamps
    completedAt: { type: Date },
    claimedAt: { type: Date },
    expiresAt: { type: Date }, // For daily/weekly reset
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },

    // Rewards tracking
    rewardsEarned: {
        coins: { type: Number, default: 0 },
        xp: { type: Number, default: 0 },
        nftClaimed: { type: Boolean, default: false },
    },
});

// Compound index for efficient queries
UserMissionSchema.index({ walletId: 1, missionId: 1 }, { unique: true });
UserMissionSchema.index({ walletId: 1, "missionDetails.type": 1 });
UserMissionSchema.index({ walletId: 1, completed: 1, claimed: 1 });
UserMissionSchema.index({ expiresAt: 1 });

// Virtual for backward compatibility
UserMissionSchema.virtual('progress').get(function() {
    return this.progressTracking?.current || 0;
});

// Method to update progress
UserMissionSchema.methods.updateProgress = function(amount, source = 'manual') {
    this.progressTracking.current = Math.min(
        this.progressTracking.current + amount,
        this.progressTracking.target
    );

    this.progressTracking.percentage = Math.round(
        (this.progressTracking.current / this.progressTracking.target) * 100
    );

    this.progressTracking.lastUpdated = new Date();

    // Add to history
    this.progressTracking.history.push({
        amount,
        timestamp: new Date(),
        source,
    });

    // Check if completed
    if (this.progressTracking.current >= this.progressTracking.target && !this.completed) {
        this.completed = true;
        this.completedAt = new Date();
    }

    this.updatedAt = new Date();
    return this.save();
};

// Method to claim rewards
UserMissionSchema.methods.claimRewards = function() {
    if (!this.completed) {
        throw new Error('Mission not completed');
    }
    if (this.claimed) {
        throw new Error('Rewards already claimed');
    }

    this.claimed = true;
    this.claimedAt = new Date();
    this.rewardsEarned.coins = this.missionDetails.rewardCoins;
    this.rewardsEarned.xp = this.missionDetails.rewardXP;
    this.rewardsEarned.nftClaimed = this.missionDetails.hasNFTReward;
    this.updatedAt = new Date();

    return this.save();
};

// Static method to create from Mission
UserMissionSchema.statics.createFromMission = function(walletId, mission) {
    return this.create({
        walletId,
        missionId: mission._id,
        missionDetails: {
            title: mission.title,
            subtitle: mission.subtitle,
            description: mission.description,
            type: mission.type,
            stars: mission.stars,
            image: mission.image,
            nftRewardImage: mission.nftRewardImage,
            hasNFTReward: mission.hasNFTReward,
            rewardCoins: mission.rewardCoins,
            rewardXP: mission.rewardXP,
            requirement: mission.requirement,
        },
        progressTracking: {
            current: 0,
            target: mission.requirement.target,
            percentage: 0,
            lastUpdated: new Date(),
            history: [],
        },
        expiresAt: mission.type === 'daily'
            ? new Date(Date.now() + 2 * 60 * 1000) // TESTING: 2 minutes for daily missions
            : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Weekly missions stay 7 days
    });
};

// Ensure virtuals are included in JSON
UserMissionSchema.set('toJSON', { virtuals: true });
UserMissionSchema.set('toObject', { virtuals: true });

export default mongoose.model("UserMission", UserMissionSchema);
