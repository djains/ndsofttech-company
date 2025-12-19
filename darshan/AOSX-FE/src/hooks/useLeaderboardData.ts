/**
 * LEADERBOARD DATA HOOK
 * 
 * This hook manages all data fetching, sorting, and processing for the leaderboard.
 * It fetches data from the backend API once when the component mounts and stores it locally.
 * Category switching only changes the displayed data without making new API calls.
 * 
 * Features:
 * - Single API call on mount (fetches all three leaderboard types)
 * - Local data caching for instant category switching
 * - Error handling with fallback empty data
 * - Loading states for better UX
 * 
 * Usage:
 * const { topThree, restPlayers, getValue, isLoading, error } = useLeaderboardData(selectedCategory);
 */

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Category, PlayerData } from '../types/leaderboard';
import { 
  fetchAllLeaderboardData, 
  LeaderboardData,
  TokensLeaderboardItem,
  StakeAmountLeaderboardItem,
  NFTLeaderboardItem
} from '../services/leaderboardApi';

/**
 * Custom hook for leaderboard data management
 * 
 * @param selectedCategory - Current active category (COINS, STAKES, or NFT's)
 * @param currentUserWalletId - Wallet ID of the current logged-in user (optional)
 * @returns Object containing sorted player data, helper functions, loading state, and error
 */
export const useLeaderboardData = (selectedCategory: Category, currentUserWalletId?: string) => {
  // State for storing all leaderboard data
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Fetch all leaderboard data on component mount
   * This runs only once when the hook is first used
   */
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        console.log('useLeaderboardData: Fetching all leaderboard data...');
        
        const data = await fetchAllLeaderboardData();
        setLeaderboardData(data);
        console.log('useLeaderboardData: Data fetched successfully');
      } catch (err: any) {
        console.error('useLeaderboardData: Error fetching data:', err);
        setError(err.message || 'Failed to fetch leaderboard data');
        
        // Set fallback data to prevent blank screen
        setLeaderboardData({
          tokens: [],
          stakeAmounts: [],
          nfts: []
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []); // Empty dependency array - runs only once

  /**
   * Convert backend data to unified PlayerData format
   * This normalizes the different API response formats into a single interface
   */
  const normalizeData = useCallback((
    tokens: TokensLeaderboardItem[], 
    stakeAmounts: StakeAmountLeaderboardItem[], 
    nfts: NFTLeaderboardItem[],
    currentUserWalletId?: string
  ): PlayerData[] => {
    // Create a map to combine data from all three sources
    const playerMap = new Map<string, PlayerData>();

    // Add tokens data
    tokens.forEach(item => {
      const isCurrentUser = currentUserWalletId === item.walletId;
      playerMap.set(item.walletId, {
        name: isCurrentUser ? "You" : item.name,
        walletId: item.walletId,
        totalTokens: item.totalTokens,
        isCurrentUser,
      });
    });

    // Add stake amounts data
    stakeAmounts.forEach(item => {
      const existing = playerMap.get(item.walletId);
      const isCurrentUser = currentUserWalletId === item.walletId;
      if (existing) {
        existing.totalStakedAmount = item.totalStakedAmount;
        if (isCurrentUser) {
          existing.name = "You";
          existing.isCurrentUser = true;
        }
      } else {
        playerMap.set(item.walletId, {
          name: isCurrentUser ? "You" : item.name,
          walletId: item.walletId,
          totalStakedAmount: item.totalStakedAmount,
          isCurrentUser,
        });
      }
    });

    // Add NFTs data
    nfts.forEach(item => {
      const existing = playerMap.get(item.walletId);
      const isCurrentUser = currentUserWalletId === item.walletId;
      if (existing) {
        existing.totalNFTs = item.totalNFTs;
        if (isCurrentUser) {
          existing.name = "You";
          existing.isCurrentUser = true;
        }
      } else {
        playerMap.set(item.walletId, {
          name: isCurrentUser ? "You" : item.name,
          walletId: item.walletId,
          totalNFTs: item.totalNFTs,
          isCurrentUser,
        });
      }
    });

    return Array.from(playerMap.values());
  }, [currentUserWalletId]);

  /**
   * Get current category data and sort it
   * Uses the stored data and switches based on selected category
   */
  const sortedPlayers = useMemo(() => {
    if (!leaderboardData) return [];

    // Normalize all data into unified format
    const normalizedData = normalizeData(
      leaderboardData.tokens,
      leaderboardData.stakeAmounts,
      leaderboardData.nfts,
      currentUserWalletId
    );

    // Sort based on selected category
    if (selectedCategory === 'COINS') {
      return normalizedData.sort((a, b) => (b.totalTokens || 0) - (a.totalTokens || 0));
    } else if (selectedCategory === 'STAKES') {
      return normalizedData.sort((a, b) => (b.totalStakedAmount || 0) - (a.totalStakedAmount || 0));
    } else {
      return normalizedData.sort((a, b) => (b.totalNFTs || 0) - (a.totalNFTs || 0));
    }
  }, [leaderboardData, selectedCategory, normalizeData]);

  /**
   * Extract top 3 players for podium display
   */
  const topThree = useMemo(() => sortedPlayers.slice(0, 3), [sortedPlayers]);
  
  /**
   * Extract remaining players (rank 4+) for scrollable list
   */
  const restPlayers = useMemo(() => sortedPlayers.slice(3), [sortedPlayers]);

  /**
   * Helper function to get the correct value for current category
   * 
   * @param player - Player data object
   * @returns The value for the current category
   */
  const getValue = useCallback(
    (player: PlayerData) => {
      if (selectedCategory === 'COINS') return player.totalTokens;
      if (selectedCategory === 'STAKES') return player.totalStakedAmount;
      return player.totalNFTs;
    },
    [selectedCategory]
  );

  // Return all processed data, helper functions, and state
  return {
    sortedPlayers,  // All players sorted
    topThree,       // Top 3 for podium
    restPlayers,    // Rank 4+ for list
    getValue,       // Helper to get category value
    isLoading,      // Loading state
    error,          // Error message if any
  };
};
