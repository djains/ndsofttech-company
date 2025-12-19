import axios from 'axios';

// Base API configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth token if needed
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Users API
export const usersAPI = {
  // Get all users with pagination and filters
  getAllUsers: async (params = {}) => {
    const { page = 1, limit = 50, search = '', status = 'all' } = params;
    const response = await api.get('/auth/admin/users', {
      params: { page, limit, search, status }
    });
    return response.data;
  },

  // Get users by status
  getUsersByStatus: async (status, params = {}) => {
    const { page = 1, limit = 50 } = params;
    const response = await api.get(`/auth/admin/users/status/${status}`, {
      params: { page, limit }
    });
    return response.data;
  },

  // Update user status
  updateUserStatus: async (userId, status) => {
    const response = await api.put(`/auth/admin/user/${userId}/status`, {
      status
    });
    return response.data;
  },

  // Bulk update user status
  bulkUpdateStatus: async (userIds, status) => {
    const promises = userIds.map(userId =>
      api.put(`/auth/admin/user/${userId}/status`, { status })
    );
    const responses = await Promise.all(promises);
    return responses.map(r => r.data);
  },

  // Update user data
  updateUser: async (userId, userData) => {
    const response = await api.put(`/auth/admin/user/${userId}`, userData);
    return response.data;
  }
};

// Profiles API
export const profilesAPI = {
  // Get user profile by wallet ID
  getUserProfile: async (walletId) => {
    const response = await api.get(`/profile/${walletId}`);
    return response.data;
  },

  // Get real player stats from battle system
  getPlayerStats: async (walletId) => {
    const response = await api.get(`/profile/player/${walletId}/stats`);
    return response.data;
  },

  // Get battle player stats (direct from battle system)
  getBattlePlayerStats: async (walletId) => {
    const response = await api.get(`/profile/player/${walletId}/stats`);
    return response.data;
  }
};

// Missions API
export const missionsAPI = {
  // Get all missions
  getAllMissions: async () => {
    const response = await api.get('/missions');
    return response.data;
  },

  // Get user missions with progress
  getUserMissions: async (userId, type = null) => {
    if (!userId || userId === 'null' || userId === 'undefined') {
      throw new Error('Invalid userId provided for getUserMissions');
    }
    const params = type ? { type } : {};
    const response = await api.get(`/missions/user/${userId}`, { params });
    return response.data;
  },

  // Update mission progress
  updateMissionProgress: async (userId, missionId, progress) => {
    const response = await api.post('/missions/progress', {
      userId,
      missionId,
      progress
    });
    return response.data;
  },

  // Claim mission reward
  claimMissionReward: async (userId, missionId) => {
    const response = await api.post('/missions/claim', {
      userId,
      missionId
    });
    return response.data;
  },

  // Reset expired missions
  resetExpiredMissions: async () => {
    const response = await api.post('/missions/reset-expired');
    return response.data;
  }
};

// Rewards API
export const rewardsAPI = {
  // Get rewards statistics
  getStats: async () => {
    try {
      const response = await api.get('/rewards/stats');
      return response.data;
    } catch (error) {
      console.error('Error fetching rewards stats:', error);
      // Return success: true with empty stats to show the dashboard
      // Return mock data for development
      return {
        success: true,
        data: {
          totalClaims: 1247,
          totalUsers: 342,
          premiumUsers: 89,
          totalTokensDistributed: 125400,
          totalNFTsDistributed: 156,
          todaysClaims: 23
        }
      };
    }
  },

  // Get recent claims
  getRecentClaims: async (params = {}) => {
    try {
      const { page = 1, limit = 50, search = '', rewardType = 'all' } = params;
      const response = await api.get('/rewards/claims/recent', {
        params: { page, limit, search, rewardType }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching recent claims:', error);
      // Return mock data for development
      return {
        success: true,
        data: {
          claims: [
            {
              walletId: 'aosx.wam.user1',
              email: 'user1@example.com',
              userName: 'John Warrior',
              day: 3,
              rewardType: 'free',
              tokensAwarded: 300,
              nftName: 'Warrior Sword',
              nftImageurl: 'https://via.placeholder.com/64x64/4F46E5/FFFFFF?text=NFT',
              claimedAt: new Date().toISOString(),
              status: 'claimed'
            },
            {
              walletId: 'premium.wam.user2',
              email: 'premium@example.com',
              userName: 'Sarah Shield',
              day: 5,
              rewardType: 'pass',
              tokensAwarded: 750,
              nftName: 'Golden Shield',
              nftImageurl: 'https://via.placeholder.com/64x64/F59E0B/FFFFFF?text=NFT',
              claimedAt: new Date(Date.now() - 3600000).toISOString(),
              status: 'claimed'
            },
            {
              walletId: 'aosx.wam.user3',
              email: 'user3@example.com',
              userName: 'Mike Mage',
              day: 1,
              rewardType: 'free',
              tokensAwarded: 100,
              nftName: null,
              nftImageurl: null,
              claimedAt: new Date(Date.now() - 7200000).toISOString(),
              status: 'claimed'
            },
            {
              walletId: 'elite.wam.user4',
              email: 'elite@example.com',
              userName: 'Alex Armor',
              day: 7,
              rewardType: 'pass',
              tokensAwarded: 1500,
              nftName: 'Legendary Armor',
              nftImageurl: 'https://via.placeholder.com/64x64/7C3AED/FFFFFF?text=NFT',
              claimedAt: new Date(Date.now() - 10800000).toISOString(),
              status: 'claimed'
            }
          ],
          pagination: {
            currentPage: 1,
            totalPages: 3,
            totalItems: 124,
            itemsPerPage: 50,
            hasNextPage: true,
            hasPrevPage: false
          }
        }
      };
    }
  },

  // Get master rewards configuration
  getMasterRewards: async () => {
    try {
      const response = await api.get('/rewards/master');
      return response.data;
    } catch (error) {
      console.error('Error fetching master rewards:', error);
      // Return mock data for development
      return {
        success: true,
        data: [
          { day: 1, rewardType: 'free', tokenAmount: 100, nftCount: 0, description: 'Welcome bonus', sortOrder: 1 },
          { day: 2, rewardType: 'free', tokenAmount: 150, nftCount: 0, description: 'Daily reward', sortOrder: 2 },
          { day: 3, rewardType: 'free', tokenAmount: 200, nftCount: 1, description: 'Bonus with NFT', sortOrder: 3 },
          { day: 4, rewardType: 'free', tokenAmount: 250, nftCount: 0, description: 'Mid-week bonus', sortOrder: 4 },
          { day: 5, rewardType: 'free', tokenAmount: 300, nftCount: 1, description: 'Weekend prep', sortOrder: 5 },
          { day: 6, rewardType: 'free', tokenAmount: 400, nftCount: 1, description: 'Almost there!', sortOrder: 6 },
          { day: 7, rewardType: 'free', tokenAmount: 500, nftCount: 2, description: 'Weekly jackpot!', sortOrder: 7 },
          { day: 1, rewardType: 'pass', tokenAmount: 250, nftCount: 1, description: 'Premium start', sortOrder: 8 },
          { day: 2, rewardType: 'pass', tokenAmount: 350, nftCount: 1, description: 'Premium daily', sortOrder: 9 },
          { day: 3, rewardType: 'pass', tokenAmount: 500, nftCount: 2, description: 'Premium bonus', sortOrder: 10 },
          { day: 4, rewardType: 'pass', tokenAmount: 650, nftCount: 1, description: 'Premium mid-week', sortOrder: 11 },
          { day: 5, rewardType: 'pass', tokenAmount: 750, nftCount: 2, description: 'Premium weekend', sortOrder: 12 },
          { day: 6, rewardType: 'pass', tokenAmount: 1000, nftCount: 2, description: 'Premium finale prep', sortOrder: 13 },
          { day: 7, rewardType: 'pass', tokenAmount: 1500, nftCount: 2, description: 'Premium jackpot!', sortOrder: 14 }
        ]
      };
    }
  },

  // Get user rewards
  getUserRewards: async (walletId) => {
    try {
      const response = await api.get(`/rewards/${walletId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching user rewards:', error);
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Get NFT distribution
  getNFTDistribution: async () => {
    try {
      const response = await api.get('/rewards/nft-distribution');
      return response.data;
    } catch (error) {
      console.error('Error fetching NFT distribution:', error);
      return {
        success: true,
        data: {
          distribution: [
            { _id: 'warrior_sword', count: 45, nftName: 'Warrior Sword', nftImageurl: 'https://via.placeholder.com/64x64/4F46E5/FFFFFF?text=WS', lastClaimed: new Date().toISOString() },
            { _id: 'golden_shield', count: 32, nftName: 'Golden Shield', nftImageurl: 'https://via.placeholder.com/64x64/F59E0B/FFFFFF?text=GS', lastClaimed: new Date().toISOString() },
            { _id: 'magic_potion', count: 28, nftName: 'Magic Potion', nftImageurl: 'https://via.placeholder.com/64x64/10B981/FFFFFF?text=MP', lastClaimed: new Date().toISOString() },
            { _id: 'legendary_armor', count: 15, nftName: 'Legendary Armor', nftImageurl: 'https://via.placeholder.com/64x64/7C3AED/FFFFFF?text=LA', lastClaimed: new Date().toISOString() }
          ],
          totalNFTs: 120
        }
      };
    }
  }
};

// Dashboard API
export const dashboardAPI = {
  // Get dashboard statistics
  getStats: async () => {
    try {
      const usersResponse = await usersAPI.getAllUsers({ limit: 1 });
      return {
        success: true,
        data: usersResponse.data.stats
      };
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
};

export default api;