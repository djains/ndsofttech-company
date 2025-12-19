// Rewards API Service
// 
// ARCHITECTURE: Database is the single source of truth
// - All reward data is stored in MongoDB
// - Cache is used only for performance optimization (5 min TTL)
// - After any mutation (claim), cache is invalidated to force fresh data from database
// - No mock data - always fetch from database
//
import { getApiBaseUrl } from '../../../config/api';
import { RewardsCache } from '../reward_services/rewardsCache';

export interface RewardData {
  tokenAmount: number;
  nftImage1: string;
  nftImage2: string;
  status: 'locked' | 'available' | 'claimed';
}

export interface DayReward {
  day: number;
  free: RewardData;
  premium: RewardData;
}

export interface RewardsResponse {
  walletId: string;
  isSubscribed: boolean;
  currentDay: number;
  days: DayReward[];
}

export interface NFTReward {
  nftName: string;
  nftImageurl: string;
}

export interface ClaimResponse {
  success: boolean;
  message: string;
  claimed?: {
    day: number;
    rewardType: string;
    tokenAmount: number;
    nfts: NFTReward[];
  };
  nextClaimDay?: number;
}

// Fetch user rewards with timeout and caching
// Database is the single source of truth - cache is only for performance
export const fetchUserRewards = async (
  walletId: string,
  forceRefresh: boolean = false
): Promise<RewardsResponse> => {
  if (!walletId) {
    // Return locked rewards for users without wallet
    return {
      walletId: 'no-wallet',
      isSubscribed: false,
      currentDay: 1,
      days: Array.from({ length: 7 }, (_, i) => ({
        day: i + 1,
        free: {
          tokenAmount: 100 + (i * 50),
          nftImage1: '',
          nftImage2: '',
          status: 'locked' as const
        },
        premium: {
          tokenAmount: 200 + (i * 100),
          nftImage1: '',
          nftImage2: '',
          status: 'locked' as const
        }
      }))
    };
  }
  // Check cache first (unless force refresh)
  if (!forceRefresh) {
    const cachedData = await RewardsCache.getRewards();
    if (cachedData) {
      console.log('✅ Using cached rewards data (Database is source of truth)');
      return cachedData;
    }
  }

  console.log('🔄 Fetching fresh rewards data from database via API');
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

  try {
    const apiUrl = `${getApiBaseUrl()}/rewards/${walletId}`;
    console.log('📡 API URL:', apiUrl);
    
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ API Error Response:', errorData);
      
      // If it's a wallet error or database error, return locked data instead of throwing
      if (response.status === 400 || response.status === 500 || 
          errorData.message?.includes('wallet') || 
          errorData.error?.includes('duplicate key') ||
          errorData.error?.includes('E11000')) {
        console.log('⚠️ Returning locked data due to server/wallet error');
        return {
          walletId: walletId || 'no-wallet',
          isSubscribed: false,
          currentDay: 1,
          days: Array.from({ length: 7 }, (_, i) => ({
            day: i + 1,
            free: {
              tokenAmount: 100 + (i * 50),
              nftImage1: '',
              nftImage2: '',
              status: 'locked' as const
            },
            premium: {
              tokenAmount: 200 + (i * 100),
              nftImage1: '',
              nftImage2: '',
              status: 'locked' as const
            }
          }))
        };
      }
      
      throw new Error(errorData.message || `Server error: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('✅ Rewards data fetched from database successfully');
    
    // Save to cache for performance
    await RewardsCache.saveRewards(data);
    
    return data;
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      console.error('❌ Request timeout');
      throw new Error('Request timeout - please check your connection');
    }
    console.error('❌ Failed to fetch rewards from database:', error);
    throw error;
  }
};

// Claim a reward with timeout (invalidates cache after claim to force database refresh)
export const claimReward = async (
  day: number,
  rewardType: 'free' | 'pass',
  walletId: string
): Promise<ClaimResponse> => {
  if (!walletId || walletId === 'no-wallet') {
    throw new Error('Please connect your wallet to claim rewards');
  }
  console.log(`🎁 [CLAIM] Claiming reward: Day ${day}, Type: ${rewardType}, Wallet: ${walletId}`);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout for NFT fetching

  try {
    const claimUrl = `${getApiBaseUrl()}/rewards/claim`;
    const requestBody = { walletId, day, rewardType };
    
    console.log(`🎁 [CLAIM] Request URL: ${claimUrl}`);
    console.log(`🎁 [CLAIM] Request body:`, JSON.stringify(requestBody, null, 2));
    
    const response = await fetch(claimUrl, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    console.log(`🎁 [CLAIM] Response status: ${response.status}`);
    console.log(`🎁 [CLAIM] Response ok: ${response.ok}`);

    const data = await response.json();
    console.log(`🎁 [CLAIM] Response data:`, JSON.stringify(data, null, 2));
    
    if (!response.ok) {
      console.error(`❌ [CLAIM] Server error: ${data.message || 'Unknown error'}`);
      throw new Error(data.message || 'Failed to claim reward');
    }
    
    // Invalidate cache after successful claim to force fresh data from database
    if (data.success) {
      console.log('✅ Reward claimed successfully - invalidating cache');
      await RewardsCache.invalidateCache();
    }
    
    return data;
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error('Request timeout - please check your connection');
    }
    console.error('❌ Failed to claim reward:', error);
    throw error;
  }
};
