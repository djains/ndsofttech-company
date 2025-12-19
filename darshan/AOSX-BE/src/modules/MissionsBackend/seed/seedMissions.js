import mongoose from "mongoose";
import Mission from "../model/Mission.js";
import dotenv from "dotenv";

dotenv.config();

const MISSION_DATA = [
    // Daily Missions
    {
        title: "Win 5 Battles",
        subtitle: "Daily Quest",
        description: "Win 5 battles to complete this mission",
        type: "daily",
        stars: 2,
        image: "https://res.cloudinary.com/dyco3soqf/image/upload/v1765275800/win_5_battles_h0khjg.png",
        rewardCoins: 200,
        rewardXP: 50,
        requirement: {
            type: "win_battles",
            target: 5,
        },
        order: 1,
    },
    {
        title: "Play 10 Battles",
        subtitle: "Daily Quest",
        description: "Participate in 10 battles",
        type: "daily",
        stars: 1,
        image: "https://res.cloudinary.com/dyco3soqf/image/upload/v1765275799/10_battle_hv3fqg.png",
        rewardCoins: 100,
        rewardXP: 25,
        requirement: {
            type: "play_battles",
            target: 10,
        },
        order: 2,
    },
    {
        title: "Claim a Daily Reward",
        subtitle: "Daily Quest",
        description: "Claim your daily reward",
        type: "daily",
        stars: 1,
        image: "https://res.cloudinary.com/dyco3soqf/image/upload/v1765275800/daily_reward_xbgewb.png",
        rewardCoins: 100,
        rewardXP: 15,
        requirement: {
            type: "claim_reward",
            target: 1,
        },
        order: 3,
    },
    {
        title: "Win Battle with Less than 20% Health",
        subtitle: "Daily Quest",
        description: "Win a battle while having less than 20% health remaining",
        type: "daily",
        stars: 3,
        image: "https://res.cloudinary.com/dyco3soqf/image/upload/v1765275799/20_health_wzt1un.png",
        rewardCoins: 300,
        rewardXP: 100,
        requirement: {
            type: "low_health_win",
            target: 1,
        },
        order: 4,
    },
    {
        title: "Coins Collection 1000",
        subtitle: "Daily Quest",
        description: "Collect 1000 coins",
        type: "daily",
        stars: 2,
        image: "https://res.cloudinary.com/dyco3soqf/image/upload/v1765275799/1000coins_xbvulz.png",
        rewardCoins: 200,
        rewardXP: 75,
        requirement: {
            type: "collect_coins",
            target: 1000,
        },
        order: 5,
    },

    // Weekly Challenges
    {
        title: "Deal 1000 Damage in Total",
        subtitle: "Weekly Challenge",
        description: "Deal a total of 1000 damage across all battles",
        type: "weekly",
        stars: 2,
        image: "https://res.cloudinary.com/dyco3soqf/image/upload/v1765275800/damag_dealt_q9zgwa.png",
        nftRewardImage: "https://ipfs.io/ipfs/QmSampleNFT1",
        rewardCoins: 500,
        rewardXP: 150,
        hasNFTReward: false,
        requirement: {
            type: "deal_damage",
            target: 1000,
        },
        order: 1,
    },
    {
        title: "Play 30 Battles",
        subtitle: "Weekly Challenge",
        description: "Participate in 30 battles this week",
        type: "weekly",
        stars: 2,
        image: "https://res.cloudinary.com/dyco3soqf/image/upload/v1765275798/30_battle_tgtxrt.png",
        rewardCoins: 500,
        rewardXP: 125,
        hasNFTReward: false,
        requirement: {
            type: "play_battles",
            target: 30,
        },
        order: 2,
    },
    {
        title: "Login 7 Days in a Row",
        subtitle: "Weekly Challenge",
        description: "Login to the game for 7 consecutive days",
        type: "weekly",
        stars: 3,
        image: "https://res.cloudinary.com/dyco3soqf/image/upload/v1765275800/7dayslogin_jqwvpi.png",
        rewardCoins: 0,
        rewardXP: 250,
        hasNFTReward: true,
        requirement: {
            type: "login_streak",
            target: 7,
        },
        order: 3,
    },
    {
        title: "Reach Top 10 in Leaderboard",
        subtitle: "Weekly Challenge",
        description: "Climb to the top 10 in the leaderboard",
        type: "weekly",
        stars: 3,
        image: "https://res.cloudinary.com/dyco3soqf/image/upload/v1765275801/top10_thr1fp.png",
        rewardCoins: 0,
        rewardXP: 300,
        hasNFTReward: true,
        requirement: {
            type: "leaderboard_rank",
            target: 10,
        },
        order: 4,
    },
    {
        title: "Coin Collection 5000",
        subtitle: "Weekly Challenge",
        description: "Collect 5000 coins this week",
        type: "weekly",
        stars: 2,
        image: "https://res.cloudinary.com/dyco3soqf/image/upload/v1765275799/5000coins_hf4q1q.png",
        rewardCoins: 500,
        rewardXP: 200,
        hasNFTReward: false,
        requirement: {
            type: "collect_coins",
            target: 5000,
        },
        order: 5,
    },
];

async function seedMissions() {
    try {
        // Clear existing missions
        await Mission.deleteMany({});
        console.log("Cleared existing missions");

        // Insert new missions
        await Mission.insertMany(MISSION_DATA);
        console.log(`Successfully inserted ${MISSION_DATA.length} missions`);

        return { success: true, count: MISSION_DATA.length };
    } catch (error) {
        console.error("Error seeding missions:", error);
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
        await seedMissions();
        await mongoose.disconnect();
        console.log("Disconnected from MongoDB");
        process.exit(0);
    })
    .catch((err) => {
        console.error("MongoDB connection error:", err);
        process.exit(1);
    });

export default seedMissions;
