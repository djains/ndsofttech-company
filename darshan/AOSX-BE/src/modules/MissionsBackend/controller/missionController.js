import Mission from "../model/Mission.js";
import UserMission from "../model/UserMission.js";
import Player from "../../BattleBackend/model/Player.js";
import BattleSession from "../../BattleBackend/model/BattleSession.js";
import RewardClaim from "../../dailyRewards/models/claim.model.js";

// Calculate expiry time for missions
function calculateExpiryTime(type) {
    const now = new Date();
    if (type === "daily") {
        // Check if we're in testing mode (set via environment variable)
        const isTestMode = process.env.MISSION_TEST_MODE === 'true';
        
        if (isTestMode) {
            // TESTING: Daily missions reset every 2 minutes
            return new Date(now.getTime() + 2 * 60 * 1000);
        } else {
            // PRODUCTION: Daily missions reset at midnight next day
            const tomorrow = new Date(now);
            tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(0, 0, 0, 0);
            return tomorrow;
        }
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

// Calculate current stats for baseline
async function calculateCurrentStats(walletId) {
    try {
        const [player, rewardClaimsCount, battleCoins, missionCoins, rewardCoins] = await Promise.all([
            Player.findOne({ walletId }).lean(),
            RewardClaim.countDocuments({ walletId, status: 'claimed' }),
            BattleSession.aggregate([
                { $match: { walletId, 'rewards.coins': { $exists: true, $gt: 0 } } },
                { $group: { _id: null, total: { $sum: '$rewards.coins' } } }
            ]).then(result => result[0]?.total || 0),
            UserMission.aggregate([
                { $match: { walletId, claimed: true, 'rewardsEarned.coins': { $exists: true, $gt: 0 } } },
                { $group: { _id: null, total: { $sum: '$rewardsEarned.coins' } } }
            ]).then(result => result[0]?.total || 0),
            RewardClaim.aggregate([
                { $match: { walletId, status: 'claimed', tokensAwarded: { $exists: true, $gt: 0 } } },
                { $group: { _id: null, total: { $sum: '$tokensAwarded' } } }
            ]).then(result => result[0]?.total || 0)
        ]);

        const totalCoins = (player?.totalCoins || 0) + battleCoins + missionCoins + rewardCoins;
        
        console.log(`[STATS] ${walletId} - Player: ${player?.totalCoins || 0}, Battle: ${battleCoins}, Mission: ${missionCoins}, Reward: ${rewardCoins}, Total: ${totalCoins}`);
        
        return {
            playerCoins: player?.totalCoins || 0,
            rewardClaims: rewardClaimsCount,
            battleCoins,
            missionCoins,
            rewardCoins,
            totalCoins,
            wins: player?.wins || 0,
            battles: player?.totalBattles || 0,
            damage: player?.totalDamageDealt || 0
        };
    } catch (error) {
        console.error('[STATS] Error calculating stats:', error);
        return {
            playerCoins: 0, rewardClaims: 0, battleCoins: 0, missionCoins: 0, rewardCoins: 0,
            totalCoins: 0, wins: 0, battles: 0, damage: 0
        };
    }
}

// Calculate mission progress
function calculateProgress(mission, userMission, stats) {
    const baseline = userMission.progressTracking?.baseline || 0;
    let currentValue = 0;
    let progress = 0;

    switch (mission.requirement.type) {
        case 'win_battles':
            currentValue = stats.wins;
            progress = Math.max(0, currentValue - baseline);
            break;
        case 'play_battles':
            currentValue = stats.battles;
            progress = Math.max(0, currentValue - baseline);
            break;
        case 'deal_damage':
            currentValue = stats.damage;
            progress = Math.max(0, currentValue - baseline);
            break;
        case 'claim_reward':
            currentValue = stats.rewardClaims;
            progress = Math.max(0, currentValue - baseline);
            break;
        case 'collect_coins':
            // For coin collection, use total coins from all sources
            currentValue = stats.totalCoins;
            
            if (mission.type === 'weekly') {
                // For weekly missions, use the dedicated totalWeeklyCoinsCollected field
                const now = new Date();
                let weeklyResetAt = userMission.progressTracking?.weeklyCoinsResetAt;
                let totalWeeklyCoins = userMission.progressTracking?.totalWeeklyCoinsCollected || 0;
                
                // Initialize weekly reset time if not set
                if (!weeklyResetAt) {
                    weeklyResetAt = new Date(now);
                    const daysUntilMonday = (8 - weeklyResetAt.getDay()) % 7 || 7;
                    weeklyResetAt.setDate(weeklyResetAt.getDate() + daysUntilMonday);
                    weeklyResetAt.setHours(0, 0, 0, 0);
                    
                    // Update the mission with the reset time
                    userMission.progressTracking = userMission.progressTracking || {};
                    userMission.progressTracking.weeklyCoinsResetAt = weeklyResetAt;
                }
                
                // Check if weekly period has expired (Monday reset)
                if (now >= new Date(weeklyResetAt)) {
                    console.log(`[WEEKLY COINS] Weekly period expired for ${mission.title}, resetting weekly coins`);
                    totalWeeklyCoins = 0;
                    
                    // Calculate next Monday
                    const nextReset = new Date(now);
                    const daysUntilMonday = (8 - nextReset.getDay()) % 7 || 7;
                    nextReset.setDate(nextReset.getDate() + daysUntilMonday);
                    nextReset.setHours(0, 0, 0, 0);
                    weeklyResetAt = nextReset;
                    
                    // Update the reset info in the mission
                    userMission.progressTracking.totalWeeklyCoinsCollected = 0;
                    userMission.progressTracking.weeklyCoinsResetAt = weeklyResetAt;
                }
                
                // IMPORTANT: Use the persistent totalWeeklyCoinsCollected field
                // This field is only updated by the updateWeeklyCoins function
                // and should NOT be recalculated here to avoid losing progress
                progress = totalWeeklyCoins;
                
                console.log(`[WEEKLY COINS] ${mission.title} - Weekly coins collected: ${totalWeeklyCoins} (preserved from tracking)`);
                
            } else {
                // For daily missions, calculate progress from baseline
                progress = Math.max(0, currentValue - baseline);
            }
            break;
        default:
            progress = userMission.progressTracking?.current || 0;
            currentValue = progress;
    }

    const completed = progress >= mission.requirement.target;

    return { progress, completed, currentValue };
}

// Internal function to get missions without sending response
async function getUserMissionsInternal(walletId, type = null) {
    const now = new Date();

    console.log(`[MISSIONS] Getting missions for ${walletId}, type: ${type || 'all'}`);

    // Validate input - prevent guest access
    if (!walletId?.trim()) {
        console.log(`[MISSIONS] Blocked: Empty walletId`);
        return null;
    }

    // Block guest accounts from accessing missions
    if (walletId === 'guest' || walletId === 'null' || walletId === 'undefined') {
        console.log(`[MISSIONS] Blocked: Guest user attempt - ${walletId}`);
        return null;
    }

    // Ensure walletId is a valid string (not null, undefined, or empty)
    if (typeof walletId !== 'string' || walletId.length < 3) {
        return null;
    }

    // Get missions from database
    const query = { isActive: true };
    if (type) query.type = type;

    const [missions, userMissions] = await Promise.all([
        Mission.find(query).sort({ order: 1 }).lean(),
        UserMission.find({ walletId }).lean()
    ]);

    console.log(`[MISSIONS] Found ${missions.length} missions, ${userMissions.length} user missions`);

    // Get current stats for progress calculation
    const stats = await calculateCurrentStats(walletId);
    console.log(`[MISSIONS] Current stats for ${walletId}:`, stats);

    // Process each mission (same logic as getUserMissions)
    const processedMissions = [];
    const bulkOps = [];

    for (const mission of missions) {
        let userMission = userMissions.find(um => um.missionId.toString() === mission._id.toString());

        // Create user mission if it doesn't exist
        if (!userMission) {
            console.log(`[MISSIONS] Creating new user mission: ${mission.title}`);
            
            let baseline = 0;
            switch (mission.requirement.type) {
                case 'win_battles': baseline = stats.wins; break;
                case 'play_battles': baseline = stats.battles; break;
                case 'deal_damage': baseline = stats.damage; break;
                case 'claim_reward': baseline = stats.rewardClaims; break;
                case 'collect_coins':
                    baseline = stats.totalCoins;
                    break;
            }

            userMission = {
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
                    baseline,
                    lastUpdated: now,
                    history: [],
                    // For weekly coin missions, initialize tracking
                    ...(mission.type === 'weekly' && mission.requirement.type === 'collect_coins' 
                        ? { 
                            weeklyCoinsAccumulator: 0,
                            lastKnownCoins: baseline,
                            totalWeeklyCoinsCollected: 0, // Start with 0 coins collected this week
                            weeklyCoinsResetAt: (() => {
                                const resetDate = new Date(now);
                                const daysUntilMonday = (8 - resetDate.getDay()) % 7 || 7;
                                resetDate.setDate(resetDate.getDate() + daysUntilMonday);
                                resetDate.setHours(0, 0, 0, 0);
                                return resetDate;
                            })()
                        } 
                        : {}),
                },
                completed: false,
                claimed: false,
                expiresAt: calculateExpiryTime(mission.type),
                createdAt: now,
                updatedAt: now,
                rewardsEarned: { coins: 0, xp: 0, nftClaimed: false }
            };

            bulkOps.push({
                insertOne: { document: userMission }
            });
        }
        // Check if mission expired and needs reset
        else if (userMission.expiresAt && now > new Date(userMission.expiresAt)) {
            console.log(`[MISSIONS] Mission expired: ${mission.title} (${mission.type})`);
            
            // Handle daily mission reset
            if (mission.type === 'daily') {
                console.log(`[MISSIONS] Resetting daily mission: ${mission.title}`);
                
                // Reset baseline for daily missions
                let newBaseline = 0;
                switch (mission.requirement.type) {
                    case 'win_battles': newBaseline = stats.wins; break;
                    case 'play_battles': newBaseline = stats.battles; break;
                    case 'deal_damage': newBaseline = stats.damage; break;
                    case 'claim_reward': newBaseline = stats.rewardClaims; break;
                    case 'collect_coins': newBaseline = stats.totalCoins; break;
                }

                const resetFields = {
                    'progressTracking.baseline': newBaseline,
                    'progressTracking.current': 0,
                    'progressTracking.percentage': 0,
                    'progressTracking.lastUpdated': now,
                    completed: false,
                    claimed: false,
                    completedAt: null,
                    claimedAt: null,
                    expiresAt: calculateExpiryTime(mission.type),
                    updatedAt: now,
                    'rewardsEarned.coins': 0,
                    'rewardsEarned.xp': 0,
                    'rewardsEarned.nftClaimed': false
                };

                bulkOps.push({
                    updateOne: {
                        filter: { walletId, missionId: mission._id },
                        update: { $set: resetFields }
                    }
                });

                // Update local object
                if (!userMission.progressTracking) userMission.progressTracking = {};
                userMission.progressTracking.baseline = newBaseline;
                userMission.progressTracking.current = 0;
                userMission.progressTracking.percentage = 0;
                userMission.completed = false;
                userMission.claimed = false;
                userMission.expiresAt = calculateExpiryTime(mission.type);
            } 
            // Handle weekly mission reset
            else if (mission.type === 'weekly') {
                console.log(`[MISSIONS] Weekly mission expired: ${mission.title}`);
                
                // For weekly missions, check if it's actually time to reset based on weekly period
                if (mission.requirement.type === 'collect_coins') {
                    const weeklyResetAt = userMission.progressTracking?.weeklyCoinsResetAt;
                    const shouldResetWeekly = weeklyResetAt && now >= new Date(weeklyResetAt);
                    
                    if (shouldResetWeekly) {
                        console.log(`[MISSIONS] Resetting weekly coin mission: ${mission.title}`);
                        
                        // Calculate next Monday
                        const nextReset = new Date(now);
                        const daysUntilMonday = (8 - nextReset.getDay()) % 7 || 7;
                        nextReset.setDate(nextReset.getDate() + daysUntilMonday);
                        nextReset.setHours(0, 0, 0, 0);
                        
                        const resetFields = {
                            'progressTracking.totalWeeklyCoinsCollected': 0,
                            'progressTracking.weeklyCoinsResetAt': nextReset,
                            'progressTracking.current': 0,
                            'progressTracking.percentage': 0,
                            'progressTracking.lastUpdated': now,
                            completed: false,
                            claimed: false,
                            completedAt: null,
                            claimedAt: null,
                            expiresAt: calculateExpiryTime(mission.type),
                            updatedAt: now,
                            'rewardsEarned.coins': 0,
                            'rewardsEarned.xp': 0,
                            'rewardsEarned.nftClaimed': false
                        };

                        bulkOps.push({
                            updateOne: {
                                filter: { walletId, missionId: mission._id },
                                update: { $set: resetFields }
                            }
                        });

                        // Update local object
                        userMission.progressTracking.totalWeeklyCoinsCollected = 0;
                        userMission.progressTracking.weeklyCoinsResetAt = nextReset;
                        userMission.progressTracking.current = 0;
                        userMission.progressTracking.percentage = 0;
                        userMission.completed = false;
                        userMission.claimed = false;
                        userMission.expiresAt = calculateExpiryTime(mission.type);
                    } else {
                        // Just update expiry time, preserve progress
                        console.log(`[MISSIONS] Extending weekly mission expiry: ${mission.title}`);
                        
                        const resetFields = {
                            expiresAt: calculateExpiryTime(mission.type),
                            updatedAt: now
                        };

                        bulkOps.push({
                            updateOne: {
                                filter: { walletId, missionId: mission._id },
                                update: { $set: resetFields }
                            }
                        });

                        userMission.expiresAt = calculateExpiryTime(mission.type);
                    }
                } else {
                    // For non-coin weekly missions, reset normally
                    const resetFields = {
                        'progressTracking.current': 0,
                        'progressTracking.percentage': 0,
                        'progressTracking.lastUpdated': now,
                        completed: false,
                        claimed: false,
                        completedAt: null,
                        claimedAt: null,
                        expiresAt: calculateExpiryTime(mission.type),
                        updatedAt: now,
                        'rewardsEarned.coins': 0,
                        'rewardsEarned.xp': 0,
                        'rewardsEarned.nftClaimed': false
                    };

                    bulkOps.push({
                        updateOne: {
                            filter: { walletId, missionId: mission._id },
                            update: { $set: resetFields }
                        }
                    });

                    // Update local object
                    userMission.progressTracking.current = 0;
                    userMission.progressTracking.percentage = 0;
                    userMission.completed = false;
                    userMission.claimed = false;
                    userMission.expiresAt = calculateExpiryTime(mission.type);
                }
            }
        }

        // Calculate current progress
        const { progress, completed, currentValue } = calculateProgress(mission, userMission, stats);
        const existingProgress = userMission.progressTracking?.current || 0;

        // For weekly coin missions, don't update progress here - it's managed by updateWeeklyCoins
        const shouldUpdateProgress = !(mission.type === 'weekly' && mission.requirement.type === 'collect_coins');
        
        // Update progress if changed (but skip weekly coin missions)
        if (shouldUpdateProgress && (progress !== existingProgress || completed !== userMission.completed)) {
            console.log(`[MISSIONS] Updating ${mission.title}: ${existingProgress} -> ${progress}`);
            
            const finalProgress = Math.min(progress, mission.requirement.target);
            const percentage = Math.round((finalProgress / mission.requirement.target) * 100);
            
            const updateFields = {
                'progressTracking.current': finalProgress,
                'progressTracking.percentage': percentage,
                'progressTracking.lastUpdated': now,
                completed,
                completedAt: completed && !userMission.completed ? now : userMission.completedAt,
                updatedAt: now
            };
            
            bulkOps.push({
                updateOne: {
                    filter: { walletId, missionId: mission._id },
                    update: { $set: updateFields }
                }
            });

            // Update local object
            if (!userMission.progressTracking) userMission.progressTracking = {};
            userMission.progressTracking.current = finalProgress;
            userMission.progressTracking.percentage = percentage;
            userMission.completed = completed;
        } else if (mission.type === 'weekly' && mission.requirement.type === 'collect_coins') {
            // For weekly coin missions, just update completion status if needed
            const weeklyProgress = userMission.progressTracking?.totalWeeklyCoinsCollected || 0;
            const weeklyCompleted = weeklyProgress >= mission.requirement.target;
            
            if (weeklyCompleted !== userMission.completed) {
                console.log(`[MISSIONS] Updating completion status for weekly coin mission ${mission.title}: ${weeklyCompleted}`);
                
                const updateFields = {
                    completed: weeklyCompleted,
                    completedAt: weeklyCompleted && !userMission.completed ? now : userMission.completedAt,
                    updatedAt: now
                };
                
                bulkOps.push({
                    updateOne: {
                        filter: { walletId, missionId: mission._id },
                        update: { $set: updateFields }
                    }
                });
                
                userMission.completed = weeklyCompleted;
            }
        }

        // Build response object
        const currentProgress = userMission.progressTracking?.current || 0;
        const progressPercentage = userMission.progressTracking?.percentage || 0;
        
        processedMissions.push({
            id: mission._id,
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
            progress: currentProgress,
            progressPercentage: progressPercentage,
            completed: userMission.completed,
            claimed: userMission.claimed,
            expiresAt: userMission.expiresAt,
            rewardsEarned: userMission.rewardsEarned
        });
    }

    // Execute bulk operations
    if (bulkOps.length > 0) {
        await UserMission.bulkWrite(bulkOps);
        console.log(`[MISSIONS] Executed ${bulkOps.length} database operations`);
    }

    return {
        success: true,
        missions: processedMissions,
        count: processedMissions.length
    };
}

// Get missions for a user
export const getUserMissions = async (req, res) => {
    try {
        const { walletId } = req.params;
        const { type } = req.query;

        // Validate input - prevent guest access
        if (!walletId?.trim()) {
            console.log(`[MISSIONS] Blocked: Empty walletId`);
            return res.status(400).json({ success: false, error: "WalletId is required" });
        }

        // Block guest accounts from accessing missions
        if (walletId === 'guest' || walletId === 'null' || walletId === 'undefined') {
            console.log(`[MISSIONS] Blocked: Guest user attempt - ${walletId}`);
            return res.status(403).json({ 
                success: false, 
                error: "Guest accounts cannot access missions. Please log in with a valid wallet." 
            });
        }

        // Ensure walletId is a valid string (not null, undefined, or empty)
        if (typeof walletId !== 'string' || walletId.length < 3) {
            return res.status(400).json({ 
                success: false, 
                error: "Invalid walletId format. Must be a valid wallet address." 
            });
        }

        const result = await getUserMissionsInternal(walletId, type);
        
        if (!result) {
            return res.status(400).json({ 
                success: false, 
                error: "Failed to get missions" 
            });
        }

        res.json(result);

    } catch (error) {
        console.error('[MISSIONS] Error:', error);
        res.status(500).json({ 
            success: false, 
            error: "Failed to get missions",
            details: error.message 
        });
    }
};

// Claim mission reward
export const claimMissionReward = async (req, res) => {
    try {
        const { walletId, missionId } = req.body;

        // Validate walletId - prevent guest access
        if (!walletId?.trim()) {
            return res.status(400).json({ success: false, error: "WalletId is required" });
        }

        if (walletId === 'guest' || walletId === 'null' || walletId === 'undefined') {
            return res.status(403).json({ 
                success: false, 
                error: "Guest accounts cannot claim mission rewards. Please log in with a valid wallet." 
            });
        }

        if (typeof walletId !== 'string' || walletId.length < 3) {
            return res.status(400).json({ 
                success: false, 
                error: "Invalid walletId format. Must be a valid wallet address." 
            });
        }

        const [mission, userMission] = await Promise.all([
            Mission.findById(missionId),
            UserMission.findOne({ walletId, missionId })
        ]);

        if (!mission) {
            return res.status(404).json({ success: false, error: "Mission not found" });
        }

        if (!userMission) {
            return res.status(404).json({ success: false, error: "User mission not found" });
        }

        if (!userMission.completed) {
            return res.status(400).json({ success: false, error: "Mission not completed" });
        }

        if (userMission.claimed) {
            return res.status(400).json({ success: false, error: "Reward already claimed" });
        }

        // Update mission as claimed
        await UserMission.updateOne(
            { walletId, missionId },
            {
                $set: {
                    claimed: true,
                    claimedAt: new Date(),
                    updatedAt: new Date(),
                    'rewardsEarned.coins': mission.rewardCoins,
                    'rewardsEarned.xp': mission.rewardXP,
                    'rewardsEarned.nftClaimed': mission.hasNFTReward
                }
            }
        );

        // If this is a coin reward, update weekly coin missions
        if (mission.rewardCoins > 0) {
            try {
                const { updateWeeklyCoins } = await import('../utils/updateWeeklyCoins.js');
                await updateWeeklyCoins(walletId, mission.rewardCoins, 'mission_claim');
            } catch (error) {
                console.error('[MISSIONS] Error updating weekly coins after claim:', error);
            }
        }

        // Award XP to player if exists
        try {
            const { awardXP } = await import('../../BattleBackend/utils/levelingUtils.js');
            const player = await Player.findOne({ walletId });
            if (player && mission.rewardXP > 0) {
                const levelingResult = awardXP(player, mission.rewardXP);
                await player.save();
                console.log(`[MISSIONS] Awarded ${mission.rewardXP} XP to ${walletId}`);
            }
        } catch (xpError) {
            console.error('[MISSIONS] XP award error:', xpError);
        }

        const reward = {
            coins: mission.rewardCoins,
            xp: mission.rewardXP
        };

        if (mission.type === "weekly" && mission.weeklyNFTReward) {
            reward.nftImage = mission.weeklyNFTReward;
        }

        res.json({
            success: true,
            reward,
            message: "Reward claimed successfully"
        });
        
        // Trigger a mission progress update for this user to ensure all missions are up to date
        console.log(`[MISSIONS] Triggering mission progress update after reward claim`);
        try {
            // This will recalculate all mission progress including the updated coin totals
            await getUserMissionsInternal(walletId);
        } catch (error) {
            console.error('[MISSIONS] Error updating mission progress after claim:', error);
        }

    } catch (error) {
        console.error('[MISSIONS] Claim error:', error);
        res.status(500).json({ 
            success: false, 
            error: "Failed to claim reward" 
        });
    }
};

// Get all missions (admin)
export const getAllMissions = async (req, res) => {
    try {
        const missions = await Mission.find({ isActive: true }).sort({ order: 1 });
        res.json({ success: true, missions, count: missions.length });
    } catch (error) {
        console.error('[MISSIONS] Get all error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// Add coins to weekly missions (can be called by other modules)
export const addCoinsToWeeklyMissions = async (req, res) => {
    try {
        const { walletId, coins, source } = req.body;
        
        if (!walletId || !coins || coins <= 0) {
            return res.status(400).json({ 
                success: false, 
                error: "walletId and coins (> 0) are required" 
            });
        }

        // Validate walletId - prevent guest access
        if (walletId === 'guest' || walletId === 'null' || walletId === 'undefined') {
            return res.status(403).json({ 
                success: false, 
                error: "Guest accounts cannot earn coins for missions" 
            });
        }

        const { updateWeeklyCoins } = await import('../utils/updateWeeklyCoins.js');
        await updateWeeklyCoins(walletId, coins, source || 'external');
        
        res.json({
            success: true,
            message: `Added ${coins} coins to weekly missions for ${walletId}`
        });
    } catch (error) {
        console.error('[MISSIONS] Add coins error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// Seed missions
export const seedMissions = async (req, res) => {
    try {
        const { default: seedFunction } = await import('../seed/seedMissions.js');
        await seedFunction();
        
        const missions = await Mission.find({});
        const dailyCount = missions.filter(m => m.type === 'daily').length;
        const weeklyCount = missions.filter(m => m.type === 'weekly').length;
        
        res.json({
            success: true,
            message: "Missions seeded successfully",
            total: missions.length,
            daily: dailyCount,
            weekly: weeklyCount
        });
    } catch (error) {
        console.error('[MISSIONS] Seed error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};