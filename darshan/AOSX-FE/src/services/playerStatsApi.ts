import { API_ENDPOINTS } from '../config/api';

export interface PlayerStats {
  health: {
    current: number;
    max: number;
  };
  stamina: {
    current: number;
    max: number;
  };
}

export interface PlayerStatsResponse {
  success: boolean;
  data: {
    playerStats: PlayerStats;
    bonusBreakdown: {
      levelBonus: number;
      collectionBonus: number;
      qualityBonus: number;
      equipmentBonus: number;
      totalAssets: number;
      equippedItems: number;
    };
    collectionSize: number;
    equippedItems: number;
  };
  message?: string;
}

// Get player stats (health and stamina) calculated from collection
export const getPlayerStats = async (walletAddress: string): Promise<PlayerStatsResponse> => {
  try {
    const response = await fetch(API_ENDPOINTS.PROFILE.STATS(walletAddress), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching player stats:', error);
    throw error;
  }
};

// Update player stats (for battle results, actions, etc.)
export const updatePlayerStats = async (
  walletAddress: string, 
  changes: { healthChange?: number; staminaChange?: number; action?: string }
): Promise<PlayerStatsResponse> => {
  try {
    const response = await fetch(API_ENDPOINTS.PROFILE.STATS(walletAddress), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(changes),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error updating player stats:', error);
    throw error;
  }
};

// Get player profile with stats (comprehensive data)
export const getPlayerProfile = async (walletAddress: string) => {
  try {
    const response = await fetch(API_ENDPOINTS.PROFILE.GET(walletAddress), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching player profile:', error);
    throw error;
  }
};