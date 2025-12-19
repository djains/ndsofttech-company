import axios from "axios";
import { getApiBaseUrl } from "../config/api";

const API_BASE_URL = getApiBaseUrl();

/**
 * LEADERBOARD API SERVICE
 * 
 * This service handles all API calls to the leaderboard backend endpoints.
 * It fetches data from the three leaderboard categories and provides a unified interface.
 */

// Backend response interfaces (matching the backend API responses)
export interface TokensLeaderboardItem {
  name: string;
  walletId: string;
  battleTokens?: number;
  rewardTokens?: number;
  stakeTokens?: number;
  stakeNFTs?: number;
  missionTokens?: number;
  totalTokens: number;
}

export interface StakeAmountLeaderboardItem {
  name: string;
  walletId: string;
  totalStakedAmount: number;
}

export interface NFTLeaderboardItem {
  name: string;
  walletId: string;
  totalNFTs: number;
}

// Combined leaderboard data structure for the hook
export interface LeaderboardData {
  tokens: TokensLeaderboardItem[];
  stakeAmounts: StakeAmountLeaderboardItem[];
  nfts: NFTLeaderboardItem[];
}

/**
 * Fetch tokens leaderboard from backend
 * GET /api/leaderboard/tokens
 */
export const fetchTokensLeaderboard = async (): Promise<TokensLeaderboardItem[]> => {
  try {
    const url = `${API_BASE_URL}/leaderboard/tokens`;
    console.log('LeaderboardAPI: Fetching tokens leaderboard from:', url);
    console.log('LeaderboardAPI: API_BASE_URL:', API_BASE_URL);
    
    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('LeaderboardAPI: Tokens response status:', response.status);
    console.log('LeaderboardAPI: Tokens response:', response.data);
    return response.data.data || response.data;
  } catch (error: any) {
    console.error("LeaderboardAPI: Error fetching tokens leaderboard:", error);
    console.error("LeaderboardAPI: Error message:", error.message);
    if (error.response) {
      console.error("LeaderboardAPI: Response status:", error.response.status);
      console.error("LeaderboardAPI: Response data:", error.response.data);
    } else if (error.request) {
      console.error("LeaderboardAPI: No response received:", error.request);
    }
    throw error;
  }
};

/**
 * Fetch stake amounts leaderboard from backend
 * GET /api/leaderboard/stake-amounts
 */
export const fetchStakeAmountsLeaderboard = async (): Promise<StakeAmountLeaderboardItem[]> => {
  try {
    const url = `${API_BASE_URL}/leaderboard/stake-amounts`;
    console.log('LeaderboardAPI: Fetching stake amounts leaderboard from:', url);
    
    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('LeaderboardAPI: Stake amounts response status:', response.status);
    console.log('LeaderboardAPI: Stake amounts response:', response.data);
    return response.data.data || response.data;
  } catch (error: any) {
    console.error("LeaderboardAPI: Error fetching stake amounts leaderboard:", error);
    console.error("LeaderboardAPI: Error message:", error.message);
    if (error.response) {
      console.error("LeaderboardAPI: Response status:", error.response.status);
      console.error("LeaderboardAPI: Response data:", error.response.data);
    } else if (error.request) {
      console.error("LeaderboardAPI: No response received:", error.request);
    }
    throw error;
  }
};

/**
 * Fetch NFTs leaderboard from backend
 * GET /api/leaderboard/nfts
 */
export const fetchNFTsLeaderboard = async (): Promise<NFTLeaderboardItem[]> => {
  try {
    const url = `${API_BASE_URL}/leaderboard/nfts`;
    console.log('LeaderboardAPI: Fetching NFTs leaderboard from:', url);
    
    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('LeaderboardAPI: NFTs response status:', response.status);
    console.log('LeaderboardAPI: NFTs response:', response.data);
    return response.data.data || response.data;
  } catch (error: any) {
    console.error("LeaderboardAPI: Error fetching NFTs leaderboard:", error);
    console.error("LeaderboardAPI: Error message:", error.message);
    if (error.response) {
      console.error("LeaderboardAPI: Response status:", error.response.status);
      console.error("LeaderboardAPI: Response data:", error.response.data);
    } else if (error.request) {
      console.error("LeaderboardAPI: No response received:", error.request);
    }
    throw error;
  }
};

/**
 * Fetch all leaderboard data at once
 * This is the main function that will be called when the leaderboard screen opens
 */
export const fetchAllLeaderboardData = async (): Promise<LeaderboardData> => {
  try {
    console.log('LeaderboardAPI: Fetching all leaderboard data...');
    console.log('LeaderboardAPI: Base URL:', API_BASE_URL);
    
    // Make all three API calls simultaneously with individual error handling
    const results = await Promise.allSettled([
      fetchTokensLeaderboard(),
      fetchStakeAmountsLeaderboard(),
      fetchNFTsLeaderboard()
    ]);

    // Extract successful results and handle failures
    const tokensData = results[0].status === 'fulfilled' ? results[0].value : [];
    const stakeAmountsData = results[1].status === 'fulfilled' ? results[1].value : [];
    const nftsData = results[2].status === 'fulfilled' ? results[2].value : [];

    // Log any failures
    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        const endpoints = ['tokens', 'stake-amounts', 'nfts'];
        console.error(`LeaderboardAPI: Failed to fetch ${endpoints[index]}:`, result.reason);
      }
    });

    const result = {
      tokens: tokensData,
      stakeAmounts: stakeAmountsData,
      nfts: nftsData
    };

    console.log('LeaderboardAPI: All data fetched. Results:', {
      tokensCount: tokensData.length,
      stakeAmountsCount: stakeAmountsData.length,
      nftsCount: nftsData.length
    });
    
    return result;
  } catch (error) {
    console.error("LeaderboardAPI: Error fetching all leaderboard data:", error);
    throw error;
  }
};