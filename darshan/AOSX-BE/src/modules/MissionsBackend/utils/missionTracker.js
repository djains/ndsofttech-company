import Mission from "../model/Mission.js";
import UserMission from "../model/UserMission.js";

/**
 * Helper: Calculate expiry time for missions
 */
function calculateExpiryTime(type) {
    const now = new Date();
    if (type === "daily") {
        // TESTING: Daily missions reset every 2 minutes for testing
        const expiry = new Date(now.getTime() + 2 * 60 * 1000); // 2 minutes from now
        return expiry;
        
        // PRODUCTION: Uncomment below for normal 24-hour reset
        // const tomorrow = new Date(now);
        // tomorrow.setDate(tomorrow.getDate() + 1);
        // tomorrow.setHours(0, 0, 0, 0);
        // return tomorrow;
    } else if (type === "weekly") {
        // Weekly missions reset on Monday at midnight
        const nextWeek = new Date(now);
        const daysUntilMonday = (8 - nextWeek.getDay()) % 7 || 7;
        nextWeek.setDate(nextWeek.getDate() + daysUntilMonday);
        nextWeek.setHours(0, 0, 0, 0);
        return nextWeek;
    }
    return null;
}

/**
 * Track mission progress for a user
 * @param {string} walletId - Wallet address
 * @param {string} requirementType - Type of mission requirement (win_battles, play_battles, etc.)
 * @param {number} increment - Amount to increment (default 1)
 * @param {object} additionalData - Additional data for specific mission types
 */
export async function trackMissionProgress(walletId, requirementType, increment = 1, additionalData = {}) {
    try {
        console.log(`[MISSION TRACKER] Tracking progress for ${walletId}, type: ${requirementType}, increment: ${increment}`);

        // Find all active missions with this requirement type
        const missions = await Mission.find({
            'requirement.type': requirementType,
            isActive: true
        });

        if (missions.length === 0) {
            console.log(`[MISSION TRACKER] No active missions found for requirement type: ${requirementType}`);
            return;
        }

        console.log(`[MISSION TRACKER] Found ${missions.length} missions to update`);

        for (const mission of missions) {
            // Get or create user mission
            let userMission = await UserMission.findOne({
                walletId,
                missionId: mission._id
            });

            const now = new Date();

            if (!userMission) {
                // Create new user mission
                userMission = new UserMission({
                    walletId,
                    missionId: mission._id,
                    progress: 0,
                    expiresAt: calculateExpiryTime(mission.type)
                });
                console.log(`[MISSION TRACKER] Created new user mission for: ${mission.title}`);
            }

            // Check if mission expired and auto-reset
            if (userMission.expiresAt && now > userMission.expiresAt) {
                console.log(`[MISSION TRACKER] Mission expired, resetting: ${mission.title}`);
                userMission.progress = 0;
                userMission.completed = false;
                userMission.claimed = false;
                userMission.completedAt = null;
                userMission.claimedAt = null;
                userMission.expiresAt = calculateExpiryTime(mission.type);
            }

            // Skip if already completed and claimed
            if (userMission.completed && userMission.claimed) {
                console.log(`[MISSION TRACKER] Mission already claimed, skipping: ${mission.title}`);
                continue;
            }

            // Handle special mission types
            let shouldIncrement = true;

            // For low_health_win missions, check if player won with less than 20% health
            if (requirementType === 'low_health_win' && additionalData.playerHealth && additionalData.playerMaxHealth) {
                const healthPercent = (additionalData.playerHealth / additionalData.playerMaxHealth) * 100;
                shouldIncrement = healthPercent < 20;
                console.log(`[MISSION TRACKER] Low health win check: ${healthPercent.toFixed(1)}% health, shouldIncrement: ${shouldIncrement}`);
            }

            // For leaderboard_rank missions, check if user is in top N
            if (requirementType === 'leaderboard_rank' && additionalData.userRank) {
                shouldIncrement = additionalData.userRank <= mission.requirement.target;
                console.log(`[MISSION TRACKER] Leaderboard rank check: rank ${additionalData.userRank}, target: ${mission.requirement.target}, shouldIncrement: ${shouldIncrement}`);
            }

            if (!shouldIncrement) {
                continue;
            }

            // Update progress
            const oldProgress = userMission.progress;
            userMission.progress = Math.min(
                userMission.progress + increment,
                mission.requirement.target
            );
            userMission.updatedAt = now;

            // Check if completed
            if (userMission.progress >= mission.requirement.target && !userMission.completed) {
                userMission.completed = true;
                userMission.completedAt = now;
                console.log(`[MISSION TRACKER] ✅ Mission completed: ${mission.title} (${oldProgress} -> ${userMission.progress}/${mission.requirement.target})`);
            } else {
                console.log(`[MISSION TRACKER] Progress updated: ${mission.title} (${oldProgress} -> ${userMission.progress}/${mission.requirement.target})`);
            }

            await userMission.save();
        }

        console.log(`[MISSION TRACKER] Finished tracking progress for ${walletId}`);
    } catch (error) {
        console.error('[MISSION TRACKER] Error:', error);
        // Don't throw error - mission tracking should not break main functionality
    }
}

/**
 * Track battle-related missions
 */
export async function trackBattleMissions(walletId, battleResult, playerStats) {
    try {
        // Track "play battles" mission
        await trackMissionProgress(walletId, 'play_battles', 1);

        // Track "win battles" mission if player won
        if (battleResult === 'player_win') {
            await trackMissionProgress(walletId, 'win_battles', 1);

            // Track "low health win" if applicable
            if (playerStats.health && playerStats.maxHealth) {
                await trackMissionProgress(walletId, 'low_health_win', 1, {
                    playerHealth: playerStats.health,
                    playerMaxHealth: playerStats.maxHealth
                });
            }
        }

        // Track damage dealt if provided
        if (playerStats.totalDamageDealt) {
            await trackMissionProgress(walletId, 'deal_damage', playerStats.totalDamageDealt);
        }
    } catch (error) {
        console.error('[MISSION TRACKER] Error tracking battle missions:', error);
    }
}

/**
 * Track reward claim missions
 */
export async function trackRewardClaimMissions(walletId) {
    try {
        await trackMissionProgress(walletId, 'claim_reward', 1);
    } catch (error) {
        console.error('[MISSION TRACKER] Error tracking reward claim:', error);
    }
}

/**
 * Track coin collection missions
 */
export async function trackCoinCollectionMissions(walletId, coinsEarned) {
    try {
        await trackMissionProgress(walletId, 'collect_coins', coinsEarned);
    } catch (error) {
        console.error('[MISSION TRACKER] Error tracking coin collection:', error);
    }
}

/**
 * Track login streak missions
 */
export async function trackLoginStreakMissions(walletId, currentStreak) {
    try {
        await trackMissionProgress(walletId, 'login_streak', currentStreak);
    } catch (error) {
        console.error('[MISSION TRACKER] Error tracking login streak:', error);
    }
}

/**
 * Track leaderboard rank missions
 */
export async function trackLeaderboardMissions(walletId, userRank) {
    try {
        await trackMissionProgress(walletId, 'leaderboard_rank', 1, { userRank });
    } catch (error) {
        console.error('[MISSION TRACKER] Error tracking leaderboard:', error);
    }
}
