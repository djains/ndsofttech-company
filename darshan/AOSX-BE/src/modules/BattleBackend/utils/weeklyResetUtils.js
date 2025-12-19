// Weekly Stats Reset Utility

// Check if weekly reset is needed (every Sunday at midnight)
export const needsWeeklyReset = (lastResetDate) => {
    if (!lastResetDate) return true;
    
    const now = new Date();
    const lastReset = new Date(lastResetDate);
    
    // Get the most recent Sunday at midnight
    const lastSunday = new Date(now);
    lastSunday.setDate(now.getDate() - now.getDay()); // Go back to Sunday
    lastSunday.setHours(0, 0, 0, 0);
    
    // If last reset was before the most recent Sunday, reset is needed
    return lastReset < lastSunday;
};

// Reset weekly battle stats
export const resetWeeklyStats = (player) => {
    player.wins = 0;
    player.losses = 0;
    player.draws = 0;
    player.totalBattles = 0;
    player.totalDamageDealt = 0;
    player.weeklyStatsResetAt = new Date();
    
    console.log(`[WEEKLY RESET] Reset stats for player ${player.wallet}`);
    
    return player;
};

// Check and reset if needed
export const checkAndResetWeeklyStats = (player) => {
    if (needsWeeklyReset(player.weeklyStatsResetAt)) {
        return resetWeeklyStats(player);
    }
    return player;
};
