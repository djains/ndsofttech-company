export const SECONDS_PER_YEAR = 365 * 24 * 3600;

/**
 * Discrete APY compounding: reward = P * ( (1+apy)^(t/S) - 1 )
 */
export function calculateReward(principal, apy, elapsedSec) {
  if (elapsedSec <= 0) return 0;
  
  const factor = Math.pow(1 + apy, elapsedSec / SECONDS_PER_YEAR);
  return principal * (factor - 1);
}
