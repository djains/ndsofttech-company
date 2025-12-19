import UserMission from "../model/UserMission.js";

/**
 * Updates weekly coin missions when coins are earned from any source
 * @param {string} walletId - The user's wallet ID
 * @param {number} coinsEarned - Amount of coins earned
 * @param {string} source - Source of coins (e.g., 'battle_win', 'reward_claim', 'mission_claim')
 */
export async function updateWeeklyCoins(walletId, coinsEarned, source = 'unknown') {
    try {
        if (!walletId || coinsEarned <= 0) {
            return;
        }

        console.log(`[WEEKLY COINS] Adding ${coinsEarned} coins from ${source} for ${walletId}`);

        // Find all active weekly coin missions for this user
        const weeklyMissions = await UserMission.find({
            walletId,
            'missionDetails.type': 'weekly',
            'missionDetails.requirement.type': 'collect_coins',
            claimed: false
        });

        if (weeklyMissions.length === 0) {
            console.log(`[WEEKLY COINS] No active weekly coin missions found for ${walletId}`);
            return;
        }

        // Update each weekly coin mission
        for (const mission of weeklyMissions) {
            const now = new Date();
            let weeklyResetAt = mission.progressTracking?.weeklyCoinsResetAt;
            let totalWeeklyCoins = mission.progressTracking?.totalWeeklyCoinsCollected || 0;

            // Initialize weekly reset time if not set
            if (!weeklyResetAt) {
                weeklyResetAt = new Date(now);
                const daysUntilMonday = (8 - weeklyResetAt.getDay()) % 7 || 7;
                weeklyResetAt.setDate(weeklyResetAt.getDate() + daysUntilMonday);
                weeklyResetAt.setHours(0, 0, 0, 0);
            }

            // Check if weekly period has expired
            if (now >= new Date(weeklyResetAt)) {
                console.log(`[WEEKLY COINS] Weekly period expired for mission ${mission.missionDetails.title}, resetting weekly coins`);
                
                // Reset weekly coins to 0 for new week
                totalWeeklyCoins = 0;
                
                // Calculate next Monday
                const nextReset = new Date(now);
                const daysUntilMonday = (8 - nextReset.getDay()) % 7 || 7;
                nextReset.setDate(nextReset.getDate() + daysUntilMonday);
                nextReset.setHours(0, 0, 0, 0);
                weeklyResetAt = nextReset;
                
                console.log(`[WEEKLY COINS] New weekly period starts, next reset: ${weeklyResetAt}`);
            }

            // Add coins to weekly total
            totalWeeklyCoins += coinsEarned;
            const target = mission.missionDetails.requirement.target;
            const progress = Math.min(totalWeeklyCoins, target);
            const percentage = Math.round((progress / target) * 100);
            const completed = progress >= target;

            // Update the mission
            await UserMission.updateOne(
                { _id: mission._id },
                {
                    $set: {
                        'progressTracking.totalWeeklyCoinsCollected': totalWeeklyCoins,
                        'progressTracking.weeklyCoinsResetAt': weeklyResetAt,
                        'progressTracking.current': progress,
                        'progressTracking.percentage': percentage,
                        'progressTracking.lastUpdated': now,
                        completed: completed,
                        completedAt: completed && !mission.completed ? now : mission.completedAt,
                        updatedAt: now
                    },
                    $push: {
                        'progressTracking.history': {
                            amount: coinsEarned,
                            timestamp: now,
                            source: source
                        }
                    }
                }
            );

            console.log(`[WEEKLY COINS] Updated mission "${mission.missionDetails.title}": ${progress}/${target} (${percentage}%) - Weekly total: ${totalWeeklyCoins}`);
        }

    } catch (error) {
        console.error('[WEEKLY COINS] Error updating weekly coins:', error);
    }
}