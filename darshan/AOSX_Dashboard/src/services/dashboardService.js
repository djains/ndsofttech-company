import api, { endpoints } from '../config/api';

export const dashboardService = {
  // Get all wallets/users overview
  async getWalletsOverview() {
    try {
      const [profiles, stakes, tokenStakes] = await Promise.all([
        api.get('/profile/profiles').catch(() => ({ data: [] })),
        api.get(endpoints.stakes).catch(() => ({ data: [] })),
        api.get(endpoints.tokenStakes).catch(() => ({ data: [] })),
      ]);

      return {
        profiles: profiles.data || [],
        stakes: stakes.data || [],
        tokenStakes: tokenStakes.data || [],
      };
    } catch (error) {
      console.error('Error fetching wallets overview:', error);
      return { profiles: [], stakes: [], tokenStakes: [] };
    }
  },

  // Get wallet details
  async getWalletDetails(walletId) {
    try {
      const [profile, assets, missions, battles] = await Promise.all([
        api.get(endpoints.profile(walletId)).catch(() => ({ data: null })),
        api.get(endpoints.assets(walletId)).catch(() => ({ data: [] })),
        api.get(endpoints.userMissions(walletId)).catch(() => ({ data: [] })),
        api.get(`${endpoints.battles}?walletId=${walletId}`).catch(() => ({ data: [] })),
      ]);

      return {
        profile: profile.data,
        assets: assets.data || [],
        missions: missions.data || [],
        battles: battles.data || [],
      };
    } catch (error) {
      console.error('Error fetching wallet details:', error);
      throw error;
    }
  },

  // Get leaderboard data
  async getLeaderboards() {
    try {
      const [tokens, stakes, nfts] = await Promise.all([
        api.get(endpoints.leaderboardTokens).catch(() => ({ data: [] })),
        api.get(endpoints.leaderboardStakes).catch(() => ({ data: [] })),
        api.get(endpoints.leaderboardNFTs).catch(() => ({ data: [] })),
      ]);

      return {
        tokens: tokens.data || [],
        stakes: stakes.data || [],
        nfts: nfts.data || [],
      };
    } catch (error) {
      console.error('Error fetching leaderboards:', error);
      return { tokens: [], stakes: [], nfts: [] };
    }
  },

  // Get analytics data
  async getAnalytics() {
    try {
      const [stakes, tokenStakes, missions, battles] = await Promise.all([
        api.get(endpoints.stakes).catch(() => ({ data: [] })),
        api.get(endpoints.tokenStakes).catch(() => ({ data: [] })),
        api.get(endpoints.missions).catch(() => ({ data: [] })),
        api.get(endpoints.battles).catch(() => ({ data: [] })),
      ]);

      return {
        stakes: stakes.data || [],
        tokenStakes: tokenStakes.data || [],
        missions: missions.data || [],
        battles: battles.data || [],
      };
    } catch (error) {
      console.error('Error fetching analytics:', error);
      return { stakes: [], tokenStakes: [], missions: [], battles: [] };
    }
  },
};
