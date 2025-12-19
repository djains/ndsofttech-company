import axios from 'axios';
import { getApiBaseUrl } from '../config/api';

const API_BASE_URL = getApiBaseUrl();

export interface Mission {
  id: string;
  title: string;
  subtitle: string;
  description?: string;
  type: 'daily' | 'weekly';
  stars: number;
  image: string;
  nftRewardImage?: string;
  hasNFTReward?: boolean;
  rewardCoins: number;
  rewardXP: number;
  requirement: {
    type: string;
    target: number;
  };
  progress: number;
  completed: boolean;
  claimed: boolean;
  expiresAt?: string;
}

export interface MissionReward {
  coins: number;
  xp: number;
}

class MissionService {
  // Get all missions for a user
  async getUserMissions(walletId: string, type?: 'daily' | 'weekly'): Promise<Mission[]> {
    try {
      const params = type ? { type } : {};
      const response = await axios.get(`${API_BASE_URL}/missions/user/${walletId}`, { params });
      return response.data.missions;
    } catch (error: any) {
      console.error('Get user missions error:', error);
      throw new Error(error.response?.data?.error || 'Failed to fetch missions');
    }
  }

  // Update mission progress
  async updateMissionProgress(
    walletId: string,
    missionId: string,
    progress: number
  ): Promise<any> {
    try {
      const response = await axios.post(`${API_BASE_URL}/missions/progress`, {
        walletId,
        missionId,
        progress,
      });
      return response.data.userMission;
    } catch (error: any) {
      console.error('Update mission progress error:', error);
      throw new Error(error.response?.data?.error || 'Failed to update mission progress');
    }
  }

  // Claim mission reward
  async claimMissionReward(walletId: string, missionId: string): Promise<MissionReward> {
    try {
      const response = await axios.post(`${API_BASE_URL}/missions/claim`, {
        walletId,
        missionId,
      });
      return response.data.reward;
    } catch (error: any) {
      console.error('Claim mission reward error:', error);
      throw new Error(error.response?.data?.error || 'Failed to claim reward');
    }
  }

  // Get all missions (admin)
  async getAllMissions(): Promise<Mission[]> {
    try {
      const response = await axios.get(`${API_BASE_URL}/missions`);
      return response.data.missions;
    } catch (error: any) {
      console.error('Get all missions error:', error);
      throw new Error(error.response?.data?.error || 'Failed to fetch all missions');
    }
  }
}

export const missionService = new MissionService();
