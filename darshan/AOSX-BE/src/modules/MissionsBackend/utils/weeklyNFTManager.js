import Mission from "../model/Mission.js";
import { fetchRewardPool } from "../../BattleBackend/utils/nftUtils.js";
import { generateRandomReward } from "../../BattleBackend/utils/equipmentUtils.js";

/**
 * Calculate the next Monday at midnight (weekly reset time)
 */
export function getNextWeeklyReset() {
    const now = new Date();
    const nextWeek = new Date(now);
    const daysUntilMonday = (8 - nextWeek.getDay()) % 7 || 7;
    nextWeek.setDate(nextWeek.getDate() + daysUntilMonday);
    nextWeek.setHours(0, 0, 0, 0);
    return nextWeek;
}

/**
 * Check if a weekly NFT reward needs to be refreshed
 */
export function needsNFTRefresh(mission) {
    if (!mission || mission.type !== "weekly" || !mission.hasNFTReward) {
        return false;
    }

    const now = new Date();
    
    // Needs refresh if:
    // 1. No NFT reward set
    // 2. No expiry date set
    // 3. Expiry date has passed
    return !mission.weeklyNFTReward || 
           !mission.weeklyNFTRewardExpiry || 
           now > new Date(mission.weeklyNFTRewardExpiry);
}

/**
 * Assign a new random NFT reward to a weekly mission
 */
export async function assignWeeklyNFTReward(missionId) {
    try {
        const rewardPool = await fetchRewardPool();
        const randomNFT = generateRandomReward(rewardPool);
        const nftImage = randomNFT?.img || null;
        const nextExpiry = getNextWeeklyReset();

        await Mission.findByIdAndUpdate(missionId, {
            $set: {
                weeklyNFTReward: nftImage,
                weeklyNFTRewardExpiry: nextExpiry
            }
        });

        console.log(`[WEEKLY NFT] Assigned new NFT to mission ${missionId}: ${nftImage}`);
        console.log(`[WEEKLY NFT] Expires at: ${nextExpiry}`);

        return { nftImage, expiresAt: nextExpiry };
    } catch (error) {
        console.error(`[WEEKLY NFT] Error assigning NFT to mission ${missionId}:`, error);
        throw error;
    }
}

/**
 * Refresh all expired weekly NFT rewards
 */
export async function refreshExpiredWeeklyNFTs() {
    try {
        const now = new Date();
        
        // Find all weekly missions with expired or missing NFT rewards
        const expiredMissions = await Mission.find({
            type: "weekly",
            hasNFTReward: true,
            isActive: true,
            $or: [
                { weeklyNFTReward: { $exists: false } },
                { weeklyNFTReward: null },
                { weeklyNFTRewardExpiry: { $exists: false } },
                { weeklyNFTRewardExpiry: null },
                { weeklyNFTRewardExpiry: { $lt: now } }
            ]
        });

        if (expiredMissions.length === 0) {
            console.log("[WEEKLY NFT] All weekly NFT rewards are up to date");
            return { updated: 0, missions: [] };
        }

        console.log(`[WEEKLY NFT] Refreshing ${expiredMissions.length} expired NFT rewards`);

        const rewardPool = await fetchRewardPool();
        const nextExpiry = getNextWeeklyReset();
        const updatedMissions = [];

        for (const mission of expiredMissions) {
            const randomNFT = generateRandomReward(rewardPool);
            const nftImage = randomNFT?.img || null;

            await Mission.findByIdAndUpdate(mission._id, {
                $set: {
                    weeklyNFTReward: nftImage,
                    weeklyNFTRewardExpiry: nextExpiry
                }
            });

            updatedMissions.push({
                missionId: mission._id,
                title: mission.title,
                nftImage,
                expiresAt: nextExpiry
            });

            console.log(`[WEEKLY NFT] Updated "${mission.title}" with NFT: ${nftImage}`);
        }

        console.log(`[WEEKLY NFT] ✅ Successfully refreshed ${updatedMissions.length} NFT rewards`);

        return {
            updated: updatedMissions.length,
            missions: updatedMissions,
            nextExpiry
        };
    } catch (error) {
        console.error("[WEEKLY NFT] Error refreshing expired NFTs:", error);
        throw error;
    }
}

/**
 * Get the current weekly NFT reward for a mission
 */
export async function getCurrentWeeklyNFT(missionId) {
    try {
        const mission = await Mission.findById(missionId);
        
        if (!mission || mission.type !== "weekly" || !mission.hasNFTReward) {
            return null;
        }

        // Check if needs refresh
        if (needsNFTRefresh(mission)) {
            const result = await assignWeeklyNFTReward(missionId);
            return result.nftImage;
        }

        return mission.weeklyNFTReward;
    } catch (error) {
        console.error(`[WEEKLY NFT] Error getting current NFT for mission ${missionId}:`, error);
        throw error;
    }
}

/**
 * Get time remaining until next weekly reset
 */
export function getTimeUntilReset() {
    const now = new Date();
    const nextReset = getNextWeeklyReset();
    const timeLeft = nextReset - now;
    
    const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    
    return {
        milliseconds: timeLeft,
        days,
        hours,
        minutes,
        nextReset
    };
}
