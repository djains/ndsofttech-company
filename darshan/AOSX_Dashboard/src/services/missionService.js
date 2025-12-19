import api from '../config/api';

export const missionService = {
  // Get all missions (admin view)
  async getAllMissions() {
    try {
      const response = await api.get('/missions');
      return response.data;
    } catch (error) {
      console.error('Error fetching all missions:', error);
      throw error;
    }
  },

  // Get user missions with progress
  async getUserMissions(userId, type = null) {
    try {
      const params = type ? { type } : {};
      const response = await api.get(`/missions/user/${userId}`, { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching user missions:', error);
      throw error;
    }
  },

  // Update mission progress
  async updateMissionProgress(userId, missionId, progress) {
    try {
      const response = await api.post('/missions/progress', {
        userId,
        missionId,
        progress
      });
      return response.data;
    } catch (error) {
      console.error('Error updating mission progress:', error);
      throw error;
    }
  },

  // Claim mission reward
  async claimMissionReward(userId, missionId) {
    try {
      const response = await api.post('/missions/claim', {
        userId,
        missionId
      });
      return response.data;
    } catch (error) {
      console.error('Error claiming mission reward:', error);
      throw error;
    }
  },

  // Reset expired missions (admin function)
  async resetExpiredMissions() {
    try {
      const response = await api.post('/missions/reset-expired');
      return response.data;
    } catch (error) {
      console.error('Error resetting expired missions:', error);
      throw error;
    }
  },

  // Get mission statistics for dashboard
  async getMissionStats() {
    try {
      const [allMissions, sampleUserMissions] = await Promise.all([
        this.getAllMissions(),
        // Get a sample of user missions to calculate stats
        api.get('/missions/user/sample').catch(() => ({ data: { missions: [] } }))
      ]);

      const missions = allMissions.missions || [];
      const userMissions = sampleUserMissions.data?.missions || [];

      // Calculate statistics
      const totalMissions = missions.length;
      const dailyMissions = missions.filter(m => m.type === 'daily').length;
      const weeklyMissions = missions.filter(m => m.type === 'weekly').length;
      const nftRewardMissions = missions.filter(m => m.hasNFTReward).length;

      // Calculate completion rates from user missions
      const completedMissions = userMissions.filter(m => m.completed).length;
      const claimedRewards = userMissions.filter(m => m.claimed).length;
      const completionRate = userMissions.length > 0 ? 
        Math.round((completedMissions / userMissions.length) * 100) : 0;

      return {
        success: true,
        data: {
          totalMissions,
          dailyMissions,
          weeklyMissions,
          nftRewardMissions,
          completedMissions,
          claimedRewards,
          completionRate,
          activeMissions: missions.filter(m => m.isActive !== false).length
        }
      };
    } catch (error) {
      console.error('Error fetching mission stats:', error);
      return {
        success: false,
        data: {
          totalMissions: 0,
          dailyMissions: 0,
          weeklyMissions: 0,
          nftRewardMissions: 0,
          completedMissions: 0,
          claimedRewards: 0,
          completionRate: 0,
          activeMissions: 0
        }
      };
    }
  },

  // Get mission analytics data
  async getMissionAnalytics() {
    try {
      const missions = await this.getAllMissions();
      
      // Group missions by type and requirement
      const missionsByType = missions.missions?.reduce((acc, mission) => {
        acc[mission.type] = (acc[mission.type] || 0) + 1;
        return acc;
      }, {}) || {};

      const missionsByRequirement = missions.missions?.reduce((acc, mission) => {
        const reqType = mission.requirement?.type || 'unknown';
        acc[reqType] = (acc[reqType] || 0) + 1;
        return acc;
      }, {}) || {};

      const missionsByStars = missions.missions?.reduce((acc, mission) => {
        const stars = mission.stars || 1;
        acc[`${stars}-star`] = (acc[`${stars}-star`] || 0) + 1;
        return acc;
      }, {}) || {};

      return {
        success: true,
        data: {
          missionsByType,
          missionsByRequirement,
          missionsByStars,
          totalRewardCoins: missions.missions?.reduce((sum, m) => sum + (m.rewardCoins || 0), 0) || 0,
          totalRewardXP: missions.missions?.reduce((sum, m) => sum + (m.rewardXP || 0), 0) || 0
        }
      };
    } catch (error) {
      console.error('Error fetching mission analytics:', error);
      return {
        success: false,
        data: {
          missionsByType: {},
          missionsByRequirement: {},
          missionsByStars: {},
          totalRewardCoins: 0,
          totalRewardXP: 0
        }
      };
    }
  }
};

export default missionService;