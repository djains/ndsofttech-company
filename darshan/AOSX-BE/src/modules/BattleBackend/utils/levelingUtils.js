// XP and Leveling System

// XP required per level (100 XP per level)
export const XP_PER_LEVEL = 500;

// Base stats increase per level
export const STATS_PER_LEVEL = {
    attack: 1,  // +2 attack per level
    defense: 1, // +2 defense per level
};

// Calculate level from XP
export const calculateLevel = (xp) => {
    return Math.floor(xp / XP_PER_LEVEL) + 1;
};

// Calculate XP needed for next level
export const getXPForNextLevel = (currentLevel) => {
    return currentLevel * XP_PER_LEVEL;
};

// Calculate base stats from level
export const getBaseStatsForLevel = (level) => {
    const baseAttack = 10; // Starting attack at level 1
    const baseDefense = 10; // Starting defense at level 1

    return {
        attack: baseAttack + (level - 1) * STATS_PER_LEVEL.attack,
        defense: baseDefense + (level - 1) * STATS_PER_LEVEL.defense,
    };
};

// Award XP and handle level up
export const awardXP = (player, xpAmount) => {
    const oldLevel = player.level;
    const oldXP = player.xp;

    // Add XP
    player.xp += xpAmount;

    // Calculate new level
    const newLevel = calculateLevel(player.xp);

    // Check if leveled up
    const leveledUp = newLevel > oldLevel;

    if (leveledUp) {
        player.level = newLevel;

        // Update base stats
        const newBaseStats = getBaseStatsForLevel(newLevel);

        // Calculate stat increase
        const attackIncrease = (newLevel - oldLevel) * STATS_PER_LEVEL.attack;
        const defenseIncrease = (newLevel - oldLevel) * STATS_PER_LEVEL.defense;

        // Update player's attack and defense (this will be recalculated with equipment)
        player.attack += attackIncrease;
        player.defense += defenseIncrease;

        console.log(`[LEVEL UP] Player ${player.walletId} leveled up from ${oldLevel} to ${newLevel}`);
        console.log(`[LEVEL UP] Stats increased - Attack: +${attackIncrease}, Defense: +${defenseIncrease}`);
    }

    return {
        leveledUp,
        oldLevel,
        newLevel,
        xpGained: xpAmount,
        totalXP: player.xp,
        nextLevelXP: getXPForNextLevel(newLevel),
    };
};

// XP rewards for different actions
export const XP_REWARDS = {
    BATTLE_PARTICIPATION: 5,  // XP for participating in a battle
    BATTLE_WIN: 20,            // Additional XP for winning
    BATTLE_LOSS: 5,           // XP for losing (participation + small bonus)
};

// Calculate XP reward for battle
export const getBattleXPReward = (result) => {
    switch (result) {
        case 'player_win':
            return XP_REWARDS.BATTLE_PARTICIPATION + XP_REWARDS.BATTLE_WIN;
        case 'bot_win':
            return XP_REWARDS.BATTLE_LOSS;
        case 'draw':
            return XP_REWARDS.BATTLE_PARTICIPATION;
        default:
            return 0;
    }
};
