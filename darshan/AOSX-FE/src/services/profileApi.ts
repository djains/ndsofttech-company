import axios from "axios";
import { getApiBaseUrl } from "../config/api";

const API_BASE_URL = getApiBaseUrl();

export interface Asset {
  asset_id: string;
  owner: string;
  name: string;
  schema_name: string;
  rarity: string;
  tier: string;
  power: number;
  ap?: string;
  dp?: string;
  xp?: string;
  img?: string;
  about?: string;
  template_id?: string;
  template_mint?: string;
  is_equipped?: boolean;
  equipped_slot?: string | null;
}

export interface CategorizedAssets {
  avatars: Asset[];
  weapons: Asset[];
  armors: Asset[];
  helmets: Asset[];
  shields: Asset[];
  boots: Asset[];
}

export interface ProfileData {
  profile: {
    username: string;
    name?: string;
    level: number;
    currentXp: number;
    nextLevelXp: number;
    walletId: string;
    exp: number;
    health: number;
    maxHealth: number;
    stamina: number;
    maxStamina: number;
  };
  combatStats: {
    attack: number;
    defense: number;
    speed: number;
    luck: number;
    matches: number;
  };
  performance: {
    wins: number;
    losses: number;
    best_victory_damage: number;
  };
  inventory: CategorizedAssets;
  equipped: {
    avatar: Asset | null;
    weapon: Asset | null;
    armor: Asset | null;
    helmet: Asset | null;
    shield: Asset | null;
    boots: Asset | null;
  };
  last_synced?: Date;
}

// Fetch user assets from AtomicAssets API (real-time)
export const fetchUserAssets = async (walletId: string) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/profile/assets/${walletId}`
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching user assets:", error);
    throw error;
  }
};

// Sync user assets to database
export const syncUserAssets = async (walletId: string) => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/profile/assets/${walletId}/sync`
    );
    return response.data;
  } catch (error) {
    console.error("Error syncing user assets:", error);
    throw error;
  }
};

// Get user profile with assets from database
export const getUserProfile = async (
  walletId: string
): Promise<{ success: boolean; data: ProfileData }> => {
  try {
    if (!walletId || walletId === 'undefined' || walletId === 'null') {
      throw new Error('Invalid wallet ID provided to getUserProfile');
    }

    const url = `${API_BASE_URL}/profile/${walletId}`;
    console.log('ProfileAPI: Calling URL:', url);
    console.log('ProfileAPI: WalletId:', walletId);
    
    const response = await axios.get(url, {
      timeout: 10000, // 10 second timeout
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('ProfileAPI: Response status:', response.status);
    console.log('ProfileAPI: Response data:', response.data);
    
    return response.data;
  } catch (error: any) {
    console.error("ProfileAPI: Error getting user profile:", error);
    console.error("ProfileAPI: Failed URL:", `${API_BASE_URL}/profile/${walletId}`);
    
    if (error.response) {
      console.error("ProfileAPI: Response status:", error.response.status);
      console.error("ProfileAPI: Response data:", error.response.data);
    }
    
    throw error;
  }
};

// Equip an asset
export const equipAsset = async (
  walletId: string,
  assetId: string,
  slot: string
) => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/profile/assets/${walletId}/${assetId}/equip`,
      { slot }
    );
    return response.data;
  } catch (error) {
    console.error("Error equipping asset:", error);
    throw error;
  }
};

// Unequip an asset
export const unequipAsset = async (walletId: string, assetId: string) => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/profile/assets/${walletId}/${assetId}/unequip`
    );
    return response.data;
  } catch (error) {
    console.error("Error unequipping asset:", error);
    throw error;
  }
};

// Create profile with specific login method
export const createProfile = async (
  walletId: string, 
  loginMethod: 'wallet' | 'google' | 'email' = 'wallet'
) => {
  try {
    if (!walletId || walletId === 'undefined' || walletId === 'null') {
      throw new Error('Invalid wallet ID provided to createProfile');
    }

    const response = await axios.post(
      `${API_BASE_URL}/profile/${walletId}/create`,
      { loginMethod },
      {
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
    
    console.log('ProfileAPI: Profile created with login method:', loginMethod);
    return response.data;
  } catch (error: any) {
    console.error("ProfileAPI: Error creating profile:", error);
    
    if (error.response) {
      console.error("ProfileAPI: Response status:", error.response.status);
      console.error("ProfileAPI: Response data:", error.response.data);
    }
    
    throw error;
  }
};

// Update health and stamina
export const updateHealthStamina = async (
  walletId: string,
  updates: {
    health?: number;
    stamina?: number;
    maxHealth?: number;
    maxStamina?: number;
  }
) => {
  try {
    if (!walletId || walletId === 'undefined' || walletId === 'null') {
      throw new Error('Invalid wallet ID provided to updateHealthStamina');
    }

    const response = await axios.put(
      `${API_BASE_URL}/profile/${walletId}/health-stamina`,
      updates,
      {
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
    
    return response.data;
  } catch (error: any) {
    console.error("ProfileAPI: Error updating health/stamina:", error);
    
    if (error.response) {
      console.error("ProfileAPI: Response status:", error.response.status);
      console.error("ProfileAPI: Response data:", error.response.data);
    }
    
    throw error;
  }
};
