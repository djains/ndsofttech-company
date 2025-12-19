import { api, endpoints } from '../config/api';

/**
 * Leaderboard Service
 * Handles all leaderboard-related API calls
 */

export const leaderboardService = {
  /**
   * Fetch tokens leaderboard
   */
  async getTokensLeaderboard() {
    try {
      const response = await api.get(endpoints.leaderboardTokens);
      return response.data.data || response.data || [];
    } catch (error) {
      console.error('Error fetching tokens leaderboard:', error);
      throw new Error('Failed to fetch tokens leaderboard');
    }
  },

  /**
   * Fetch stakes leaderboard
   */
  async getStakesLeaderboard() {
    try {
      const response = await api.get(endpoints.leaderboardStakes);
      return response.data.data || response.data || [];
    } catch (error) {
      console.error('Error fetching stakes leaderboard:', error);
      throw new Error('Failed to fetch stakes leaderboard');
    }
  },

  /**
   * Fetch NFTs leaderboard
   */
  async getNFTsLeaderboard() {
    try {
      const response = await api.get(endpoints.leaderboardNFTs);
      return response.data.data || response.data || [];
    } catch (error) {
      console.error('Error fetching NFTs leaderboard:', error);
      throw new Error('Failed to fetch NFTs leaderboard');
    }
  },

  /**
   * Fetch all leaderboard data at once
   */
  async getAllLeaderboardData() {
    try {
      const [tokensData, stakesData, nftsData] = await Promise.allSettled([
        this.getTokensLeaderboard(),
        this.getStakesLeaderboard(),
        this.getNFTsLeaderboard()
      ]);

      return {
        tokens: tokensData.status === 'fulfilled' ? tokensData.value : [],
        stakes: stakesData.status === 'fulfilled' ? stakesData.value : [],
        nfts: nftsData.status === 'fulfilled' ? nftsData.value : []
      };
    } catch (error) {
      console.error('Error fetching all leaderboard data:', error);
      throw new Error('Failed to fetch leaderboard data');
    }
  },

  /**
   * Get leaderboard data by category
   */
  async getLeaderboardByCategory(category) {
    switch (category) {
      case 'tokens':
        return this.getTokensLeaderboard();
      case 'stakes':
        return this.getStakesLeaderboard();
      case 'nfts':
        return this.getNFTsLeaderboard();
      default:
        throw new Error(`Invalid category: ${category}`);
    }
  }
};

export default leaderboardService;