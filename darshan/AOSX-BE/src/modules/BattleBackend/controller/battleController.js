import Player from "../model/Player.js";
import Bot from "../model/Bot.js";
import BattleSession from "../model/BattleSession.js";
import { Profile } from "../../profileBackend/models/profile.model.js";
import {
    HEALTH_FULL_RECOVER_MS,
    STAMINA_FULL_RECOVER_MS,
    STAMINA_DAMAGE_RATIO,
    RANDOM_VARIANCE,
} from "../constant/battleConstants.js";
import {
    fetchUserNFTs,
    fetchUserNFTsByCategory,
    getNFTByAssetId,
    fetchRewardPool
} from "../utils/nftUtils.js";
import {
    DEFAULT_EQUIPMENT,
    generateDefaultEquipment,
    calculateEquipmentStats,
    getStatsBreakdown,
    generateRandomReward,
    calculateCoinsReward
} from "../utils/equipmentUtils.js";
import {
    awardXP,
    getBattleXPReward,
    getBaseStatsForLevel,
} from "../utils/levelingUtils.js";
import {
    checkAndResetWeeklyStats,
} from "../utils/weeklyResetUtils.js";

// Helper function to find player by walletId
async function findPlayer(walletId) {
    let player = await Player.findOne({ walletId });

    // Check and reset weekly stats if needed
    if (player) {
        player = checkAndResetWeeklyStats(player);
    }

    return player;
}

// Apply time-based recovery
function applyRecovery(player) {
    const now = Date.now();
    const last = player.lastRecoveryAt ? player.lastRecoveryAt.getTime() : 0;
    const elapsed = Math.max(0, now - last);

    if (elapsed <= 0) return player;

    const healthPerMs = player.maxHealth / HEALTH_FULL_RECOVER_MS;
    const stamPerMs = player.maxStamina / STAMINA_FULL_RECOVER_MS;

    const recoveredHealth = elapsed * healthPerMs;
    const recoveredStamina = elapsed * stamPerMs;

    const oldHealth = player.health;
    const oldStamina = player.stamina;

    player.health = Math.round(Math.min(player.maxHealth, player.health + recoveredHealth));
    player.stamina = Math.round(Math.min(
        player.maxStamina,
        player.stamina + recoveredStamina
    ));

    const elapsedSeconds = (elapsed / 1000).toFixed(1);
    console.log(`[RECOVERY] Time elapsed: ${elapsedSeconds}s`);
    console.log(`[RECOVERY] Health: ${oldHealth.toFixed(1)} -> ${player.health.toFixed(1)} (+${recoveredHealth.toFixed(1)})`);
    console.log(`[RECOVERY] Stamina: ${oldStamina.toFixed(1)} -> ${player.stamina.toFixed(1)} (+${recoveredStamina.toFixed(1)})`);

    player.lastRecoveryAt = new Date(now);
    return player;
}

// Initialize new player with default equipment from NFT pool
// ⚠️ IMPORTANT: This function is ONLY called ONCE when a new player is created
// Default equipment is set at creation and NEVER changed automatically
// The assigned NFTs are stored in the player's collection in MongoDB for persistence
async function initializePlayer(player) {
    // Get random NFTs from reward pool for default equipment
    const defaultEquipment = await generateDefaultEquipment();

    // Set equipment (ONLY ONCE - at player creation)
    player.equipment = defaultEquipment;

    // Store the default equipment in player's collection so they persist in MongoDB
    // This ensures the NFTs are available on next login
    player.collection = [];

    Object.keys(defaultEquipment).forEach(slot => {
        const item = defaultEquipment[slot];
        if (item) {
            player.collection.push({
                assetId: item.assetId,
                templateId: item.templateId,
                name: item.name,
                img: item.img,
                category: slot,
                schema: 'starter',
                rarity: item.rarity,
                tier: item.tier,
                ap: item.ap,
                dp: item.dp,
                wonAt: new Date()
            });
        }
    });

    player.totalCollectionItems = player.collection.length;

    // Calculate stats based on equipment
    const stats = calculateEquipmentStats(defaultEquipment, player.xp || 0);
    player.attack = stats.attack;
    player.defense = stats.defense;

    // Use avatar image if available
    player.img = defaultEquipment.avatar?.img || "https://api.dicebear.com/7.x/avataaars/png?seed=warrior";

    console.log(`[INITIALIZE PLAYER] Default equipment assigned and stored in MongoDB collection`);
    console.log(`[INITIALIZE PLAYER] Equipment: Avatar: ${defaultEquipment.avatar?.name}, Weapon: ${defaultEquipment.weapon?.name}`);
    console.log(`[INITIALIZE PLAYER] Collection size: ${player.collection.length} items stored`);

    return player;
}

// Check if player can start battle
function canStartBattle(player) {
    if (player.health <= 0) return { ok: false, reason: "health_zero" };
    if (player.stamina <= 0) return { ok: false, reason: "stamina_zero" };
    return { ok: true };
}

// Random variance for attack (±15%)
function randomVariance() {
    return 1 + (Math.random() * 2 - 1) * RANDOM_VARIANCE;
}

// Compute damage using combat effectiveness formula
function computeDamage(attacker, defender) {
    const effAttack = attacker.attack || 20;
    const effDefense = defender.defense || 15;

    // Combat effectiveness ratio (how strong attacker is vs defender)
    const attackRatio = effAttack / (effAttack + effDefense);

    // Base damage is a percentage of attacker's attack based on combat ratio
    // This ensures both sides always deal meaningful damage
    const baseDamagePercent = 0.3 + (attackRatio * 0.4); // 30-70% of attack

    // Apply random variance (±15%)
    const variance = randomVariance();

    // Calculate final damage
    const damage = Math.floor(effAttack * baseDamagePercent * variance);

    // Ensure minimum damage (at least 10% of attack, minimum 2 HP)
    const minDamage = Math.max(2, Math.floor(effAttack * 0.1));

    return Math.max(minDamage, damage);
}

// Resolve simultaneous battle tick
function resolveSimultaneousBattle(player, bot) {
    const can = canStartBattle(player);
    if (!can.ok) return { error: can.reason };

    const playerDealt = computeDamage(player, bot);
    const botDealt = computeDamage(bot, player);

    const playerStaminaDamage = Math.ceil(botDealt / STAMINA_DAMAGE_RATIO);

    player.health = Math.max(0, player.health - botDealt);
    player.stamina = Math.max(0, player.stamina - playerStaminaDamage);

    bot.health = Math.max(0, bot.health - playerDealt);

    const playerDead = player.health <= 0 || player.stamina <= 0;
    const botDead = bot.health <= 0;

    let result;
    if (playerDead && botDead) {
        result = "draw";
    } else if (botDead) {
        result = "player_win";
    } else if (playerDead) {
        result = "bot_win";
    } else {
        result = "ongoing";
    }

    return {
        result,
        playerDamage: playerDealt,
        botDamage: botDealt,
        playerStaminaDamage,
        botStaminaDamage: 0, // Bots don't have stamina
        player: {
            health: player.health,
            stamina: player.stamina,
            attack: player.attack,
            defense: player.defense,
            img: player.img,
        },
        bot: {
            name: bot.name,
            health: bot.health,
            stamina: 0, // Bots don't have stamina
            attack: bot.attack,
            defense: bot.defense,
            img: bot.img,
        },
    };
}

// Get all bots
export const getAllBots = async (req, res) => {
    try {
        const bots = await Bot.find().sort({ level: 1 });
        res.json({ success: true, bots });
    } catch (error) {
        console.error('Get all bots error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// Debug: Get active battle sessions
export const getActiveSessions = async (req, res) => {
    try {
        const sessions = await BattleSession.find().populate('botId');
        res.json({ success: true, count: sessions.length, sessions });
    } catch (error) {
        console.error('Get active sessions error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// Debug: Get battle session for user
export const getUserSession = async (req, res) => {
    try {
        const { walletId } = req.params;
        const session = await BattleSession.findOne({ walletId }).populate('botId');
        res.json({ success: true, session });
    } catch (error) {
        console.error('Get user session error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// Get user's ongoing battle session
export const getUserOngoingSession = async (req, res) => {
    try {
        const { walletId } = req.params;
        const session = await BattleSession.findOne({ walletId: walletId, status: "ongoing" }).populate('botId');
        res.json({ success: true, session });
    } catch (error) {
        console.error('Get user ongoing session error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// Get user's battle history
export const getUserBattleHistory = async (req, res) => {
    try {
        const { walletId } = req.params;
        const { limit = 20, page = 1 } = req.query;

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const sessions = await BattleSession.find({
            walletId,
            status: "finished"
        })
            .populate('botId')
            .sort({ finishedAt: -1 })
            .limit(parseInt(limit))
            .skip(skip);

        const total = await BattleSession.countDocuments({ walletId, status: "finished" });

        res.json({
            success: true,
            sessions,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Get user battle history error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// Get all battle sessions for admin dashboard
export const getAllBattleSessions = async (req, res) => {
    try {
        console.log('[GET ALL BATTLE SESSIONS] Request received:', req.query);

        const { limit = 50, page = 1, status, result, walletId } = req.query;

        const skip = (parseInt(page) - 1) * parseInt(limit);

        // Build filter query
        const filter = {};
        if (status && status !== '') filter.status = status;
        if (result && result !== '') filter.result = result;
        if (walletId && walletId !== '') filter.walletId = { $regex: walletId, $options: 'i' };

        console.log('[GET ALL BATTLE SESSIONS] Filter:', filter);

        // Get sessions with error handling for populate
        let sessions = [];
        try {
            sessions = await BattleSession.find(filter)
                .populate('botId')
                .sort({ createdAt: -1 })
                .limit(parseInt(limit))
                .skip(skip);
        } catch (populateError) {
            console.warn('[GET ALL BATTLE SESSIONS] Populate failed, getting sessions without bot data:', populateError.message);
            sessions = await BattleSession.find(filter)
                .sort({ createdAt: -1 })
                .limit(parseInt(limit))
                .skip(skip);
        }

        const total = await BattleSession.countDocuments(filter);

        console.log('[GET ALL BATTLE SESSIONS] Found sessions:', sessions.length, 'Total:', total);

        // Get battle statistics with better error handling
        let stats = {
            totalBattles: 0,
            ongoingBattles: 0,
            finishedBattles: 0,
            playerWins: 0,
            botWins: 0,
            draws: 0,
            surrenders: 0,
            totalDamageDealt: 0,
            totalDamageTaken: 0,
            avgBattleDuration: 0
        };

        try {
            // Check if there are any documents first
            const totalCount = await BattleSession.countDocuments();
            console.log('[GET ALL BATTLE SESSIONS] Total documents in collection:', totalCount);

            if (totalCount > 0) {
                const aggregateResult = await BattleSession.aggregate([
                    {
                        $group: {
                            _id: null,
                            totalBattles: { $sum: 1 },
                            ongoingBattles: {
                                $sum: { $cond: [{ $eq: ["$status", "ongoing"] }, 1, 0] }
                            },
                            finishedBattles: {
                                $sum: { $cond: [{ $eq: ["$status", "finished"] }, 1, 0] }
                            },
                            playerWins: {
                                $sum: { $cond: [{ $eq: ["$result", "player_win"] }, 1, 0] }
                            },
                            botWins: {
                                $sum: { $cond: [{ $eq: ["$result", "bot_win"] }, 1, 0] }
                            },
                            draws: {
                                $sum: { $cond: [{ $eq: ["$result", "draw"] }, 1, 0] }
                            },
                            surrenders: {
                                $sum: { $cond: [{ $eq: ["$result", "surrendered"] }, 1, 0] }
                            },
                            totalDamageDealt: { $sum: { $ifNull: ["$totalDamageDealt", 0] } },
                            totalDamageTaken: { $sum: { $ifNull: ["$totalDamageTaken", 0] } },
                            avgBattleDuration: {
                                $avg: {
                                    $cond: [
                                        { $and: [{ $ne: ["$finishedAt", null] }, { $ne: ["$createdAt", null] }] },
                                        { $subtract: ["$finishedAt", "$createdAt"] },
                                        0
                                    ]
                                }
                            }
                        }
                    }
                ]);

                if (aggregateResult && aggregateResult.length > 0) {
                    stats = { ...stats, ...aggregateResult[0] };
                    delete stats._id; // Remove the _id field from aggregation
                }
            }
        } catch (aggregateError) {
            console.warn('[GET ALL BATTLE SESSIONS] Aggregation failed, using default stats:', aggregateError.message);
        }

        console.log('[GET ALL BATTLE SESSIONS] Final stats:', stats);

        res.json({
            success: true,
            sessions,
            stats,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('[GET ALL BATTLE SESSIONS] Error:', error);
        res.status(500).json({
            success: false,
            error: error.message,
            details: 'Failed to fetch battle sessions. Check server logs for details.'
        });
    }
};

// Create or initialize player
export const createPlayer = async (req, res) => {
    try {
        const { walletId, name } = req.body;

        console.log(`[CREATE PLAYER] walletId: ${walletId}, name: ${name}`);

        // Check if player already exists
        let player = await findPlayer(walletId);

        if (player) {
            console.log(`[CREATE PLAYER] Player already exists for wallet: ${player.walletId}`);
            return res.json({ success: true, player, created: false });
        }

        // Create new player with walletId as primary identifier
        player = new Player({
            walletId: walletId
        });

        // Initialize with default equipment (ONLY ONCE)
        await initializePlayer(player);
        await player.save();

        console.log(`[CREATE PLAYER] New player created with walletId: ${player.walletId}`);
        console.log(`[CREATE PLAYER] Default equipment set - Attack: ${player.attack}, Defense: ${player.defense}`);
        res.json({ success: true, player, created: true });
    } catch (error) {
        console.error('[CREATE PLAYER] Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// Get player stats
export const getPlayerStats = async (req, res) => {
    try {
        const { walletId } = req.params;

        if (!walletId) {
            return res.status(400).json({ success: false, error: "walletId is required" });
        }

        let player = await findPlayer(walletId);

        if (!player) {
            // Return null if player doesn't exist - frontend should handle creation
            console.log(`[GET PLAYER] Player not found: ${walletId}`);
            return res.json({ success: true, player: null, exists: false });
        }

        // Apply recovery for existing players
        applyRecovery(player);
        await player.save();

        console.log(`[GET PLAYER] Player found - Wallet: ${player.wallet}, Equipment: ${Object.keys(player.equipment).filter(k => player.equipment[k]).length} items`);
        res.json({ success: true, player, exists: true });
    } catch (error) {
        console.error('[GET PLAYER] Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// Delete player (for testing/reset)
export const deletePlayer = async (req, res) => {
    try {
        const { walletId } = req.params;

        const result = await Player.deleteOne({ walletId });

        if (result.deletedCount === 0) {
            console.log(`[DELETE PLAYER] Player not found: ${walletId}`);
            return res.json({ success: true, message: "Player not found", deleted: false });
        }

        console.log(`[DELETE PLAYER] Player deleted: ${walletId}`);
        res.json({ success: true, message: "Player deleted successfully", deleted: true });
    } catch (error) {
        console.error('[DELETE PLAYER] Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// Start battle
export const startBattle = async (req, res) => {
    try {
        const { walletId, botId } = req.body;

        console.log(`[START BATTLE] Received request - walletId: "${walletId}", botId: "${botId}"`);
        console.log(`[START BATTLE] walletId type: ${typeof walletId}, value: ${JSON.stringify(walletId)}`);

        if (!walletId || !botId) {
            console.error(`[START BATTLE] Missing required fields`);
            return res.status(400).json({ success: false, error: "walletId and botId are required" });
        }

        console.log(`[START BATTLE] Searching for existing player with walletId: "${walletId}"`);
        let player = await findPlayer(walletId);

        if (!player) {
            console.log(`[START BATTLE] Player not found, creating new player for walletId: "${walletId}"`);
            player = new Player({ walletId: walletId });
            console.log(`[START BATTLE] Player instance created, walletId set to: "${player.walletId}"`);

            // Initialize with default equipment (ONLY ONCE - at creation)
            await initializePlayer(player);
            console.log(`[START BATTLE] Player initialized, saving to database...`);

            await player.save();
            console.log(`[START BATTLE] ✅ Player saved successfully - WalletId: "${player.walletId}", ID: ${player._id}, Attack: ${player.attack}, Defense: ${player.defense}`);
        } else {
            console.log(`[START BATTLE] Existing player found - WalletId: ${player.walletId}, Equipment preserved`);
        }

        const bot = await Bot.findById(botId);
        if (!bot) {
            console.log(`[START BATTLE] Bot not found: ${botId}`);
            return res.status(404).json({ success: false, error: "Bot not found" });
        }

        console.log(`[START BATTLE] Player before recovery - Health: ${player.health}, Stamina: ${player.stamina}`);
        applyRecovery(player);
        console.log(`[START BATTLE] Player after recovery - Health: ${player.health}, Stamina: ${player.stamina}`);

        const eligibility = canStartBattle(player);
        if (!eligibility.ok) {
            console.log(`[START BATTLE] Player cannot start battle: ${eligibility.reason}`);
            return res.status(400).json({ success: false, error: eligibility.reason });
        }

        // Mark any existing ongoing sessions as finished (abandoned)
        await BattleSession.updateMany(
            { walletId: walletId, status: "ongoing" },
            {
                status: "finished",
                result: "abandoned",
                finishedAt: new Date()
            }
        );
        console.log(`[START BATTLE] Marked existing ongoing sessions as finished`);

        const battleSession = new BattleSession({
            walletId: player.walletId,
            botId: bot._id,
            playerCurrentHealth: player.health,
            playerCurrentStamina: player.stamina,
            botCurrentHealth: bot.health,
            botCurrentStamina: 0, // Bots don't have stamina
            totalDamageDealt: 0,
            totalDamageTaken: 0,
            status: "ongoing",
        });
        await battleSession.save();
        console.log(`[START BATTLE] Battle session created:`, battleSession._id);

        // Save player with updated recovery time
        await player.save();

        res.json({
            success: true,
            session: {
                sessionId: battleSession._id,
                player: {
                    health: player.health,
                    stamina: player.stamina,
                    attack: player.attack,
                    defense: player.defense,
                    img: player.img,
                    equipment: player.equipment,
                    stats: {
                        wins: player.wins,
                        losses: player.losses,
                        totalBattles: player.totalBattles,
                        totalCoins: player.totalCoins
                    }
                },
                bot: {
                    name: bot.name,
                    level: bot.level,
                    health: bot.health,
                    stamina: 0, // Bots don't have stamina
                    attack: bot.attack,
                    defense: bot.defense,
                    img: bot.img,
                    rarity: bot.rarity
                },
            },
        });
    } catch (error) {
        console.error('[START BATTLE] Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// Surrender battle
export const surrender = async (req, res) => {
    try {
        const { walletId, botId } = req.body;

        console.log(`[SURRENDER] walletId: ${walletId}, botId: ${botId}`);

        if (!walletId || !botId) {
            return res.status(400).json({ success: false, error: "walletId and botId are required" });
        }

        const player = await findPlayer(walletId);
        if (!player) {
            console.log(`[SURRENDER] Player not found: ${walletId}`);
            return res.status(404).json({ success: false, error: "Player not found" });
        }

        const battleSession = await BattleSession.findOne({ walletId, botId });
        if (!battleSession) {
            console.log(`[SURRENDER] No active battle session found`);
            return res.status(404).json({ success: false, error: "No active battle session found" });
        }

        // Update player stats - count as loss
        player.totalBattles += 1;
        player.losses += 1;

        // Set health and stamina from session (player keeps current battle state)
        player.health = battleSession.playerCurrentHealth;
        player.stamina = battleSession.playerCurrentStamina;
        player.lastBattleAt = new Date();

        // Reset recovery timer - recovery starts from NOW
        player.lastRecoveryAt = new Date();

        await player.save();
        console.log(`[SURRENDER] Player stats updated - Losses: ${player.losses}`);

        // Mark battle session as finished (surrendered)
        battleSession.status = "finished";
        battleSession.result = "surrendered";
        battleSession.finishedAt = new Date();
        await battleSession.save();
        console.log(`[SURRENDER] Battle session marked as finished`);

        res.json({
            success: true,
            result: "surrendered",
            playerStats: {
                wins: player.wins,
                losses: player.losses,
                draws: player.draws,
                totalBattles: player.totalBattles,
                totalCoins: player.totalCoins,
                totalCollectionItems: player.totalCollectionItems
            }
        });
    } catch (error) {
        console.error('[SURRENDER] Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// Attack in ongoing battle
export const attack = async (req, res) => {
    try {
        const { walletId, botId } = req.body;

        console.log(`[ATTACK] Received request - walletId: "${walletId}", botId: "${botId}"`);
        console.log(`[ATTACK] walletId type: ${typeof walletId}, value: ${JSON.stringify(walletId)}`);

        if (!walletId || !botId) {
            console.error(`[ATTACK] Missing required fields - walletId: ${walletId}, botId: ${botId}`);
            return res.status(400).json({ success: false, error: "walletId and botId are required" });
        }

        console.log(`[ATTACK] Searching for player with walletId: "${walletId}"`);
        const player = await findPlayer(walletId);

        if (!player) {
            console.error(`[ATTACK] Player not found for walletId: "${walletId}"`);
            // Try to find any player to debug
            const allPlayers = await Player.find({}).limit(5);
            console.log(`[ATTACK] Sample players in DB:`, allPlayers.map(p => ({ walletId: p.walletId, id: p._id })));
            return res.status(404).json({ success: false, error: "Player not found" });
        }

        console.log(`[ATTACK] Player found - walletId: ${player.walletId}, health: ${player.health}`);

        const bot = await Bot.findById(botId);
        if (!bot) {
            console.log(`[ATTACK] Bot not found: ${botId}`);
            return res.status(404).json({ success: false, error: "Bot not found" });
        }

        const battleSession = await BattleSession.findOne({ walletId, botId });
        if (!battleSession) {
            console.log(`[ATTACK] No active battle session found for walletId: ${walletId}, botId: ${botId}`);
            return res.status(404).json({ success: false, error: "No active battle session found" });
        }

        console.log(`[ATTACK] Battle session found - Player H:${battleSession.playerCurrentHealth} S:${battleSession.playerCurrentStamina}, Bot H:${battleSession.botCurrentHealth} S:${battleSession.botCurrentStamina}`);

        // REMOVED: applyRecovery(player) - Don't recover during battle!

        // Use session data for both player and bot to maintain state
        const playerInBattle = {
            ...player.toObject(),
            health: battleSession.playerCurrentHealth,
            stamina: battleSession.playerCurrentStamina,
        };

        const tempBot = {
            ...bot.toObject(),
            health: battleSession.botCurrentHealth,
        };

        console.log(`[ATTACK] Before battle - Player: A:${playerInBattle.attack} D:${playerInBattle.defense} H:${playerInBattle.health} S:${playerInBattle.stamina}`);
        console.log(`[ATTACK] Before battle - Bot: A:${tempBot.attack} D:${tempBot.defense} H:${tempBot.health}`);

        const outcome = resolveSimultaneousBattle(playerInBattle, tempBot);

        if (outcome.error) {
            console.log(`[ATTACK] Battle error: ${outcome.error}`);
            return res.status(400).json({ success: false, error: outcome.error });
        }

        console.log(`[ATTACK] Damage dealt - Player dealt: ${outcome.playerDamage}, Bot dealt: ${outcome.botDamage}`);
        console.log(`[ATTACK] Battle outcome: ${outcome.result}, Player H:${outcome.player.health} S:${outcome.player.stamina}, Bot H:${outcome.bot.health}`);

        // Update player's current health and stamina from battle outcome
        player.health = outcome.player.health;
        player.stamina = outcome.player.stamina;
        player.lastBattleAt = new Date();

        // Reset recovery timer - recovery starts from NOW
        player.lastRecoveryAt = new Date();

        // Track damage dealt
        player.totalDamageDealt = (player.totalDamageDealt || 0) + outcome.playerDamage;
        battleSession.totalDamageDealt = (battleSession.totalDamageDealt || 0) + outcome.playerDamage;
        battleSession.totalDamageTaken = (battleSession.totalDamageTaken || 0) + outcome.botDamage;

        let reward = null;

        // Update battle session with both player and bot states
        battleSession.playerCurrentHealth = outcome.player.health;
        battleSession.playerCurrentStamina = outcome.player.stamina;
        battleSession.botCurrentHealth = outcome.bot.health;
        battleSession.botCurrentStamina = 0; // Bots don't have stamina
        battleSession.updatedAt = new Date();

        // Handle battle end
        if (outcome.result !== "ongoing") {
            console.log(`[ATTACK] Battle ended with result: ${outcome.result}`);
            player.totalBattles += 1;

            // Award XP based on battle result
            const xpReward = getBattleXPReward(outcome.result);
            const levelingResult = awardXP(player, xpReward);
            console.log(`[ATTACK] XP awarded: ${xpReward}, Total XP: ${levelingResult.totalXP}, Level: ${levelingResult.newLevel}`);

            if (outcome.result === "player_win") {
                player.wins += 1;

                // Calculate coins reward
                const coinsEarned = calculateCoinsReward(bot.level, bot.rarity);
                player.totalCoins += coinsEarned;
                console.log(`[ATTACK] Player won! Coins earned: ${coinsEarned}`);

                // Generate random NFT reward
                const rewardPool = await fetchRewardPool();
                const randomNFT = generateRandomReward(rewardPool);

                if (randomNFT) {
                    // Add to player collection
                    player.collection.push({
                        assetId: `reward_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
                        name: randomNFT.name,
                        img: randomNFT.img,
                        category: randomNFT.category,
                        schema: randomNFT.schema,
                        rarity: randomNFT.rarity,
                        tier: randomNFT.tier,
                        wonAt: new Date()
                    });
                    player.totalCollectionItems += 1;
                    console.log(`[ATTACK] NFT reward added: ${randomNFT.name}`);

                    reward = {
                        coins: coinsEarned,
                        xp: xpReward,
                        levelingResult,
                        nft: {
                            ...randomNFT,
                            ap: randomNFT.ap || "0",
                            dp: randomNFT.dp || "0",
                            xp: randomNFT.xp || "0"
                        }
                    };
                } else {
                    reward = {
                        coins: coinsEarned,
                        xp: xpReward,
                        levelingResult,
                        nft: null
                    };
                }

                // Store rewards in session
                battleSession.rewards = reward;
            } else if (outcome.result === "bot_win") {
                player.losses += 1;
                console.log(`[ATTACK] Player lost`);
            } else if (outcome.result === "draw") {
                player.draws += 1;
                console.log(`[ATTACK] Battle ended in draw`);
            }

            // Mark battle session as finished
            battleSession.status = "finished";
            battleSession.result = outcome.result;
            battleSession.finishedAt = new Date();

            // Save both player and battle session
            const [savedPlayer, savedSession] = await Promise.all([
                player.save(),
                battleSession.save()
            ]);
            console.log(`[ATTACK] Battle finished - Player H:${savedPlayer.health} S:${savedPlayer.stamina} Wins:${savedPlayer.wins} Losses:${savedPlayer.losses}`);
            console.log(`[ATTACK] Battle session marked as finished with result: ${savedSession.result}`);
        } else {
            // Save both player and battle session if ongoing
            const [savedPlayer, savedSession] = await Promise.all([
                player.save(),
                battleSession.save()
            ]);
            console.log(`[ATTACK] Ongoing battle saved - Player H:${savedPlayer.health} S:${savedPlayer.stamina}, Session H:${savedSession.playerCurrentHealth} S:${savedSession.playerCurrentStamina}`);
        }

        res.json({
            success: true,
            outcome,
            reward,
            playerStats: {
                wins: player.wins,
                losses: player.losses,
                draws: player.draws,
                totalBattles: player.totalBattles,
                totalCoins: player.totalCoins,
                totalCollectionItems: player.totalCollectionItems
            }
        });
    } catch (error) {
        console.error('[ATTACK] Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// Get user's NFTs from collection
export const getUserNFTs = async (req, res) => {
    try {
        const { walletId } = req.params;
        const { collection, category } = req.query;

        if (!walletId) {
            return res.status(400).json({ success: false, error: 'Wallet ID is required' });
        }

        const nfts = await fetchUserNFTs(walletId, collection || 'agesofswords');

        let filteredNFTs = nfts;
        if (category) {
            filteredNFTs = nfts.filter(nft => nft.category === category.toLowerCase());
        }

        res.json({ success: true, nfts: filteredNFTs, count: filteredNFTs.length });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Get user's NFTs categorized by type
export const getUserNFTsCategorized = async (req, res) => {
    try {
        const { walletId } = req.params;
        const { collection, walletOnly } = req.query;

        if (!walletId || walletId === 'undefined' || walletId === 'null') {
            console.error(`[GET NFTs] Invalid walletId received: ${walletId}`);
            return res.status(400).json({ success: false, error: 'Valid Wallet ID is required' });
        }

        console.log(`[GET NFTs] Fetching NFTs for wallet: ${walletId}, walletOnly: ${walletOnly}`);

        // 1. Fetch NFTs from user's blockchain wallet
        const categorized = await fetchUserNFTsByCategory(walletId, collection || 'agesofswords');
        console.log(`[GET NFTs] Fetched from blockchain:`, Object.keys(categorized).map(k => `${k}: ${categorized[k].length}`).join(', '));

        // If walletOnly is true, skip adding starter NFTs and only return wallet NFTs
        if (walletOnly === 'true') {
            console.log(`[GET NFTs] Wallet-only mode: returning only blockchain NFTs`);
            const total = Object.values(categorized).reduce((sum, arr) => sum + arr.length, 0);
            console.log(`[GET NFTs] Wallet-only final count:`, Object.keys(categorized).map(k => `${k}: ${categorized[k].length}`).join(', '));

            return res.json({
                success: true,
                wallet: walletId,
                total,
                categories: categorized,
                walletOnly: true
            });
        }

        // 2. Get or create profile to check for starter NFTs (only if not wallet-only mode)
        let profile = await Profile.findOne({ walletId: walletId });

        // If no profile exists, create a basic one without starter NFTs
        // Let the profile controller handle starter NFT assignment properly
        if (!profile) {
            console.log(`[GET NFTs] Profile not found, creating basic profile for walletId: ${walletId}`);
            try {
                profile = new Profile({
                    walletId: walletId,
                    level: 1,
                    xp: 0,
                    attack: 20,
                    defense: 16,
                    maxHealth: 100,
                    health: 100,
                    maxStamina: 100,
                    stamina: 100,
                    wins: 0,
                    losses: 0,
                    draws: 0,
                    totalBattles: 0,
                    totalDamageDealt: 0,
                    totalCoins: 0,
                    totalCollectionItems: 0,
                    equipment: {
                        avatar: null,
                        weapon: null,
                        armor: null,
                        helmet: null,
                        shield: null,
                        boots: null
                    },
                    collection: [],
                    loginMethod: 'email', // Default to email for non-wallet users
                    hasStarterNFTs: false
                });

                await profile.save();
                console.log(`[GET NFTs] Basic profile created for walletId: ${walletId}`);
            } catch (createError) {
                console.error(`[GET NFTs] Error creating profile:`, createError);
                // If creation fails due to duplicate key, try to find existing profile
                if (createError.code === 11000) {
                    profile = await Profile.findOne({ walletId: walletId });
                    console.log(`[GET NFTs] Found existing profile after duplicate error`);
                }
            }
        }

        // Check if profile needs starter NFTs and add them if missing
        if (profile && !profile.hasStarterNFTs && profile.loginMethod !== 'wallet') {
            console.log(`[GET NFTs] Profile exists but missing starter NFTs, adding them`);
            try {
                const STARTER_NFTS = {
                    avatar: {
                        assetId: 'starter_avatar_001',
                        templateId: '659836',
                        name: 'Soul Of The Hero',
                        img: 'https://ipfs.io/ipfs/bafybeic3sa272vkbdsvtkvqwos6yd7yjjcxidw437pexmzekxr545f2asy',
                        category: 'avatar',
                        schema: 'starter',
                        rarity: 'Legendary',
                        tier: 'Bronze',
                        ap: '5',
                        dp: '5',
                        about: 'Soul of the Hero: A mystical avatar that channels the essence of legendary heroes, empowering its wielder with the strength and will to overcome any challenge.'
                    },
                    weapon: {
                        assetId: 'starter_weapon_001',
                        templateId: '659835',
                        name: 'Gold Sword',
                        img: 'https://ipfs.io/ipfs/bafybeiaizwxzb7a3slgmnav3ibtmm4gbwxglf2t3jro5kkul4okdmz5zte',
                        category: 'weapon',
                        schema: 'starter',
                        rarity: 'Epic',
                        tier: 'Bronze',
                        ap: '15',
                        dp: '2',
                        about: 'Falcon\'s Fang: A lightweight, curved blade that mimics the swift and deadly strike of a falcon in flight.'
                    },
                    armor: {
                        assetId: 'starter_armor_001',
                        templateId: '661194',
                        name: 'Mythic Ranger Armor',
                        img: 'https://ipfs.io/ipfs/QmQ6v8S1QmpgEfpAYwr1QHikWQHTxub1TGVnt2pNm7Jfz5',
                        category: 'armor',
                        schema: 'starter',
                        rarity: 'Mythic',
                        tier: 'Bronze',
                        ap: '0',
                        dp: '16',
                        about: 'Weathered star-metal armor that heals you in natural terrain, honoring the fallen defender Moonleaf'
                    },
                    helmet: {
                        assetId: 'starter_helmet_001',
                        templateId: '661201',
                        name: 'Arcane Ranger Helm',
                        img: 'https://ipfs.io/ipfs/QmPkXFmC9EuDXAiGpLsrm7EZqqx8wL6ZZsqrNZoD5ifcJL',
                        category: 'helmet',
                        schema: 'starter',
                        rarity: 'Arcane',
                        tier: 'Bronze',
                        ap: '0',
                        dp: '5',
                        about: 'Starlight-woven hood with antlers, granting heightened perception and the ability to communicate with creatures.'
                    },
                    shield: {
                        assetId: 'starter_shield_001',
                        templateId: '661203',
                        name: 'Basic Ranger Shield',
                        img: 'https://ipfs.io/ipfs/QmWrKV2T5HZYx3CAzdtNQjFrDjfmiPqqg219WcBNHaVjbm',
                        category: 'shield',
                        schema: 'starter',
                        rarity: 'Basic',
                        tier: 'Bronze',
                        ap: '1',
                        dp: '3',
                        about: 'Vined star-metal shield that harnesses the forest\'s strength to protect and trap enemies.'
                    },
                    boots: {
                        assetId: 'starter_boots_001',
                        templateId: '661196',
                        name: 'Common Trail Boots',
                        img: 'https://ipfs.io/ipfs/QmebbTg5RG26AgNKVHayRGUNDeZCyaKfxCBQ3KiUjjLiHQ',
                        category: 'boots',
                        schema: 'starter',
                        rarity: 'Common',
                        tier: 'Bronze',
                        ap: '0',
                        dp: '3',
                        about: 'Mossy star-metal boots that boost speed and stealth, letting you move through nature unseen.'
                    }
                };

                // Check if starter NFTs already exist in Player collection (prevent duplicates)
                let starterPlayer = await Player.findOne({ walletId: walletId });
                if (!starterPlayer) {
                    starterPlayer = new Player({
                        walletId: walletId,
                        name: profile.name || 'Wanderer',
                        collection: []
                    });
                }

                const existingAssetIds = new Set((starterPlayer.collection || []).map(item => item.assetId));
                const starterNFTs = Object.values(STARTER_NFTS)
                    .filter(nft => !existingAssetIds.has(nft.assetId))
                    .map(nft => ({
                        ...nft,
                        wonAt: new Date()
                    }));

                if (starterNFTs.length > 0) {
                    // Ensure collection is an array
                    if (!Array.isArray(starterPlayer.collection)) {
                        starterPlayer.collection = [];
                    }
                    starterPlayer.collection = [...starterPlayer.collection, ...starterNFTs];
                    await starterPlayer.save();
                    console.log(`[GET NFTs] Added ${starterNFTs.length} starter NFTs to Player collection`);
                }

                // Update profile flags
                profile.hasStarterNFTs = true;
                await profile.save();
                console.log(`[GET NFTs] Marked profile as having starter NFTs`);
            } catch (updateError) {
                console.error(`[GET NFTs] Error adding starter NFTs to profile:`, updateError);
            }
        }

        // 3. Get or create battle player (separate from profile)
        let player = await findPlayer(walletId);
        if (!player) {
            console.log(`[GET NFTs] Battle player not found, creating for walletId: ${walletId}`);
            try {
                player = new Player({ walletId: walletId });
                await initializePlayer(player);
                await player.save();
                console.log(`[GET NFTs] Battle player created successfully`);
            } catch (saveError) {
                console.error(`[GET NFTs] Error creating battle player:`, saveError);
                throw saveError;
            }
        }

        // 4. Add starter NFTs from Player model (for Google/email users)
        const playerWithCollection = await Player.findOne({ walletId: walletId });
        if (playerWithCollection && Array.isArray(playerWithCollection.collection) && playerWithCollection.collection.length > 0) {
            console.log(`[GET NFTs] Adding ${playerWithCollection.collection.length} NFTs from Player collection`);

            playerWithCollection.collection.forEach(item => {
                const category = item.category || 'other';
                if (categorized[category]) {
                    // Check if item already exists (avoid duplicates by assetId)
                    const exists = categorized[category].some(nft => nft.assetId === item.assetId);
                    if (!exists) {
                        categorized[category].push({
                            assetId: item.assetId,
                            templateId: item.templateId,
                            name: item.name,
                            img: item.img,
                            category: item.category,
                            schema: item.schema || 'starter',
                            rarity: item.rarity,
                            tier: item.tier,
                            ap: item.ap || '0',
                            dp: item.dp || '0'
                        });
                        console.log(`[GET NFTs] Added profile ${category}: ${item.name} (${item.assetId})`);
                    } else {
                        console.log(`[GET NFTs] Skipped duplicate profile ${category}: ${item.name} (${item.assetId})`);
                    }
                }
            });
        }

        // 5. Add battle player's collection NFTs (won items from battles)
        if (player && player.collection && player.collection.length > 0) {
            console.log(`[GET NFTs] Adding ${player.collection.length} NFTs from Battle player collection`);

            player.collection.forEach(item => {
                const category = item.category || 'other';
                if (categorized[category]) {
                    // Check if item already exists (avoid duplicates by assetId)
                    const exists = categorized[category].some(nft => nft.assetId === item.assetId);
                    if (!exists) {
                        categorized[category].push({
                            assetId: item.assetId,
                            templateId: item.templateId,
                            name: item.name,
                            img: item.img,
                            category: item.category,
                            schema: item.schema || 'battle',
                            rarity: item.rarity,
                            tier: item.tier,
                            ap: item.ap || '0',
                            dp: item.dp || '0'
                        });
                        console.log(`[GET NFTs] Added battle ${category}: ${item.name} (${item.assetId})`);
                    } else {
                        console.log(`[GET NFTs] Skipped duplicate battle ${category}: ${item.name} (${item.assetId})`);
                    }
                }
            });
        }

        // 6. Remove duplicates within each category (by assetId) - Final cleanup
        Object.keys(categorized).forEach(category => {
            const seen = new Set();
            categorized[category] = categorized[category].filter(nft => {
                if (seen.has(nft.assetId)) {
                    console.log(`[DUPLICATE REMOVED] ${category}: ${nft.name} (${nft.assetId})`);
                    return false;
                }
                seen.add(nft.assetId);
                return true;
            });
        });

        // 7. Validate starter NFT completeness for non-wallet users
        if (profile && profile.loginMethod !== 'wallet') {
            const starterNFTIds = [
                'starter_avatar_001',
                'starter_weapon_001',
                'starter_armor_001',
                'starter_helmet_001',
                'starter_shield_001',
                'starter_boots_001'
            ];

            const allNFTs = Object.values(categorized).flat();
            const foundStarterIds = allNFTs
                .filter(nft => nft.schema === 'starter')
                .map(nft => nft.assetId);

            const missingStarters = starterNFTIds.filter(id => !foundStarterIds.includes(id));

            if (missingStarters.length > 0) {
                console.log(`[STARTER VALIDATION] Missing starter NFTs: ${missingStarters.join(', ')}`);
            } else {
                console.log(`[STARTER VALIDATION] All starter NFTs present for non-wallet user`);
            }

            // Count starter NFTs per category
            const starterCounts = {};
            Object.keys(categorized).forEach(category => {
                starterCounts[category] = categorized[category].filter(nft => nft.schema === 'starter').length;
            });
            console.log(`[STARTER VALIDATION] Starter NFT counts:`, starterCounts);
        }

        const total = Object.values(categorized).reduce((sum, arr) => sum + arr.length, 0);
        console.log(`[GET NFTs] Final count:`, Object.keys(categorized).map(k => `${k}: ${categorized[k].length}`).join(', '));

        res.json({
            success: true,
            wallet: walletId,
            total,
            categories: categorized
        });
    } catch (error) {
        console.error('[GET NFTs] Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// Get player's won collection
export const getPlayerCollection = async (req, res) => {
    try {
        const { walletId } = req.params;

        if (!walletId) {
            return res.status(400).json({ success: false, error: "walletId is required" });
        }

        const player = await findPlayer(walletId);
        if (!player) {
            return res.status(404).json({ success: false, error: "Player not found" });
        }

        res.json({
            success: true,
            collection: player.collection,
            totalItems: player.totalCollectionItems
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Equip item from collection
export const equipItem = async (req, res) => {
    try {
        const { walletId, itemId, slot } = req.body;

        if (!walletId || !itemId || !slot) {
            return res.status(400).json({ success: false, error: "walletId, itemId, and slot are required" });
        }

        const player = await findPlayer(walletId);
        if (!player) {
            return res.status(404).json({ success: false, error: "Player not found" });
        }

        const item = player.collection.find(i => i._id.toString() === itemId);
        if (!item) {
            return res.status(404).json({ success: false, error: "Item not found in collection" });
        }

        const validSlots = ['avatar', 'weapon', 'armor', 'helmet', 'shield', 'boots'];
        if (!validSlots.includes(slot)) {
            return res.status(400).json({ success: false, error: "Invalid equipment slot" });
        }

        if (item.category !== slot) {
            return res.status(400).json({
                success: false,
                error: `Cannot equip ${item.category} in ${slot} slot`
            });
        }

        player.equipment[slot] = {
            assetId: item.assetId,
            name: item.name,
            img: item.img,
            rarity: item.rarity,
            tier: item.tier,
            ap: item.ap || "0",
            dp: item.dp || "0",
            xp: item.xp || "0"
        };

        const stats = calculateEquipmentStats(player.equipment, player.xp || 0);
        player.attack = stats.attack;
        player.defense = stats.defense;
        player.level = stats.level;

        await player.save();

        const breakdown = getStatsBreakdown(player.equipment, player.xp || 0);

        res.json({
            success: true,
            equipment: player.equipment,
            stats: { attack: player.attack, defense: player.defense },
            breakdown
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Calculate stats preview for selected equipment
export const calculateStatsPreview = async (req, res) => {
    try {
        const { walletId, equipment } = req.body;

        let playerXP = 0;

        // Get player XP if player exists
        const player = await findPlayer(walletId);
        if (player) {
            playerXP = player.xp || 0;
        }

        // Calculate stats breakdown
        const breakdown = getStatsBreakdown(equipment, playerXP);

        res.json({
            success: true,
            breakdown
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Unequip all items
export const unequipAllItems = async (req, res) => {
    try {
        const { walletId } = req.body;

        if (!walletId) {
            return res.status(400).json({ success: false, error: "walletId is required" });
        }

        const player = await findPlayer(walletId);
        if (!player) {
            return res.status(404).json({ success: false, error: "Player not found" });
        }

        // Clear all equipment slots
        player.equipment = {
            avatar: null,
            weapon: null,
            armor: null,
            helmet: null,
            shield: null,
            boots: null
        };

        // Reset to base stats (considering XP level)
        const stats = calculateEquipmentStats(player.equipment, player.xp || 0);
        player.attack = stats.attack;
        player.defense = stats.defense;

        await player.save();

        res.json({
            success: true,
            message: "All equipment unequipped",
            equipment: player.equipment,
            stats: { attack: player.attack, defense: player.defense }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Select NFT for player (legacy)
export const selectPlayerNFT = async (req, res) => {
    try {
        const { walletId, assetId } = req.body;

        let player = await findPlayer(walletId);
        if (!player) {
            player = new Player({
                walletId: walletId
            });
            await initializePlayer(player);
        }

        const nft = await getNFTByAssetId(assetId);
        if (!nft) {
            return res.status(404).json({ success: false, error: "NFT not found" });
        }

        player.selectedNFT = assetId;
        player.img = nft.img;

        if (nft.attack) player.attack = nft.attack;
        if (nft.defense) player.defense = nft.defense;
        if (nft.health) {
            player.maxHealth = nft.health;
            player.health = nft.health;
        }
        if (nft.stamina) {
            player.maxStamina = nft.stamina;
            player.stamina = nft.stamina;
        }

        await player.save();

        res.json({ success: true, player, nft });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
