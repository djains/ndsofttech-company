import RewardClaim from '../modules/dailyRewards/models/claim.model.js';

export const getCurrentDayForUser = async (walletId) => {
  const cycleIndex = await calculateCycleIndex(walletId);

  const claims = await RewardClaim.find({
    walletId,
    cycleResetIndex: cycleIndex
  }).sort({ day: 1 });

  if (claims.length === 0) {
    return 1;
  }

  const lastClaimedDay = Math.max(...claims.map(c => c.day));

  if (lastClaimedDay >= 7) {
    return 1;
  }

  return lastClaimedDay + 1;
};

export const calculateCycleIndex = async (walletId) => {
  const totalClaims = await RewardClaim.countDocuments({ walletId });
  return Math.floor(totalClaims / 14);
};

export const determineStatus = (day, currentDay, isClaimed, isSubscribed, rewardType, claimedToday = false) => {
  if (isClaimed) {
    return 'claimed';
  }

  if (rewardType === 'pass' && !isSubscribed) {
    return 'locked';
  }

  if (day === currentDay) {
    // If already claimed today, lock until tomorrow
    if (claimedToday) {
      return 'locked';
    }
    return 'available';
  }

  return 'locked';
};
