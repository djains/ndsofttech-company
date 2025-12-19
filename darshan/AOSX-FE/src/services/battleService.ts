import { getApiBaseUrl } from "../config/api";

const API_BASE_URL = getApiBaseUrl();

export interface Bot {
  _id: string;
  name: string;
  level: number;
  health: number;
  attack: number;
  defense: number;
  img: string;
  rarity: "common" | "rare" | "epic" | "legendary";
}

export interface Equipment {
  id?: string;
  assetId?: string;
  name: string;
  img: string;
  image?: string;
  type?: string;
  rarity?: string;
  tier?: string;
  ap?: string;
  dp?: string;
}

export interface Player {
  walletId: string;
  name?: string;
  selectedNFT?: string;
  maxHealth: number;
  health: number;
  maxStamina: number;
  stamina: number;
  attack: number;
  defense: number;
  img?: string;
  level: number;
  xp: number;
  equipment: {
    avatar: Equipment | null;
    weapon: Equipment | null;
    armor: Equipment | null;
    helmet: Equipment | null;
    shield: Equipment | null;
    boots: Equipment | null;
  };
  collection: Array<{
    _id: string;
    assetId: string;
    name: string;
    img: string;
    category: string;
    schema: string;
    rarity: string;
    tier: string;
    wonAt: string;
  }>;
  wins: number;
  losses: number;
  draws: number;
  totalBattles: number;
  totalDamageDealt: number;
  totalCoins: number;
  totalCollectionItems: number;
  weeklyStatsResetAt?: string;
  lastRecoveryAt?: string;
  lastBattleAt?: string;
}

export interface BattleOutcome {
  result: "ongoing" | "player_win" | "bot_win" | "draw";
  playerDamage: number;
  botDamage: number;
  playerStaminaDamage: number;
  botStaminaDamage: number;
  player: {
    health: number;
    stamina: number;
    attack: number;
    defense: number;
    img?: string;
  };
  bot: {
    name: string;
    health: number;
    stamina: number;
    attack: number;
    defense: number;
    img: string;
  };
}

export interface BattleSession {
  sessionId: string;
  player: {
    health: number;
    stamina: number;
    attack: number;
    defense: number;
    img?: string;
    equipment: any;
    stats: {
      wins: number;
      losses: number;
      totalBattles: number;
      totalCoins: number;
    };
  };
  bot: {
    name: string;
    level: number;
    health: number;
    stamina: number;
    attack: number;
    defense: number;
    img: string;
    rarity: string;
  };
}

export interface BattleReward {
  coins: number;
  nft: {
    templateId: string;
    name: string;
    img: string;
    category: string;
    schema: string;
    rarity: string;
    tier: string;
    ap: string;
    dp: string;
    xp: string;
    about: string;
  };
}

export interface AttackResponse {
  success: boolean;
  outcome: BattleOutcome;
  reward: BattleReward | null;
  playerStats: {
    wins: number;
    losses: number;
    draws: number;
    totalBattles: number;
    totalCoins: number;
    totalCollectionItems: number;
  };
}

export interface NFTCategory {
  assetId: string;
  name: string;
  img: string;
  category: string;
  schema: string;
  rarity: string;
  tier: string;
  ap: string;
  dp: string;
  xp: string;
  about: string;
}

export interface NFTCategorized {
  success: boolean;
  wallet: string; // Keep as 'wallet' since backend returns this
  total: number;
  walletOnly?: boolean; // Optional flag to indicate if only wallet NFTs are returned
  categories: {
    avatar: NFTCategory[];
    weapon: NFTCategory[];
    armor: NFTCategory[];
    helmet: NFTCategory[];
    shield: NFTCategory[];
    boots: NFTCategory[];
    other: NFTCategory[];
  };
}

export const battleService = {
  getAllBots: async (): Promise<Bot[]> => {
    const response = await fetch(`${API_BASE_URL}/battle/bots`);
    const data = await response.json();
    if (data.success) {
      return data.bots;
    }
    throw new Error(data.error || "Failed to fetch bots");
  },

  getPlayerStats: async (walletId: string): Promise<Player | null> => {
    const response = await fetch(`${API_BASE_URL}/battle/player/${walletId}`);
    const data = await response.json();
    if (data.success) {
      return data.player; // Can be null if player doesn't exist
    }
    throw new Error(data.error || "Failed to fetch player stats");
  },

  startBattle: async (
    walletId: string,
    botId: string
  ): Promise<BattleSession> => {
    const url = `${API_BASE_URL}/battle/battle/start`;
    console.log("Starting battle - URL:", url);
    console.log("Starting battle - Payload:", { walletId, botId });

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ walletId, botId }),
      });

      console.log("Start battle response status:", response.status);
      if (!response.ok) {
        const errorText = await response.text();
        console.error("Start battle error response:", errorText);
        throw new Error(`HTTP ${response.status}: ${errorText || 'Failed to start battle'}`);
      }

      const data = await response.json();
      console.log("Start battle response data:", data);

      if (data.success) {
        return data.session;
      }
      throw new Error(data.error || "Failed to start battle");
    } catch (error: any) {
      console.error("Start battle exception:", error);
      if (error.message.includes('Network request failed')) {
        throw new Error('Cannot connect to server. Please check if backend is running at ' + url);
      }
      throw error;
    }
  },

  attack: async (walletId: string, botId: string): Promise<AttackResponse> => {
    const url = `${API_BASE_URL}/battle/battle/attack`;
    console.log("Attacking - URL:", url);
    console.log("Attacking - Payload:", { walletId, botId });

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ walletId, botId }),
      });

      console.log("Attack response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Attack error response:", errorText);
        throw new Error(`HTTP ${response.status}: ${errorText || 'Failed to attack'}`);
      }
      
      const data = await response.json();
      console.log("Attack response data:", data);

      if (data.success) {
        return data;
      }
      throw new Error(data.error || "Failed to attack");
    } catch (error: any) {
      console.error("Attack exception:", error);
      if (error.message.includes('Network request failed')) {
        throw new Error('Cannot connect to server. Please check if backend is running at ' + url);
      }
      throw error;
    }
  },

  getUserNFTsCategorized: async (walletId: string, walletOnly: boolean = false): Promise<NFTCategorized> => {
    const url = walletOnly 
      ? `${API_BASE_URL}/battle/nfts/${walletId}/categorized?walletOnly=true`
      : `${API_BASE_URL}/battle/nfts/${walletId}/categorized`;
    
    const response = await fetch(url);
    const data = await response.json();
    if (data.success) {
      return data;
    }
    throw new Error(data.error || "Failed to fetch NFTs");
  },

  getPlayerCollection: async (walletId: string): Promise<any> => {
    const response = await fetch(`${API_BASE_URL}/battle/player/${walletId}/collection`);
    const data = await response.json();
    if (data.success) {
      return data;
    }
    throw new Error(data.error || "Failed to fetch collection");
  },

  equipItem: async (
    walletId: string,
    itemId: string,
    slot: string
  ): Promise<any> => {
    const response = await fetch(`${API_BASE_URL}/battle/player/equip`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ walletId, itemId, slot }),
    });
    const data = await response.json();
    if (data.success) {
      return data;
    }
    throw new Error(data.error || "Failed to equip item");
  },

  calculateStatsPreview: async (walletId: string, equipment: any): Promise<any> => {
    try {
      const response = await fetch(`${API_BASE_URL}/battle/player/stats-preview`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ walletId, equipment }),
      });

      if (!response.ok) {
        console.error("Stats preview error - status:", response.status);
        const text = await response.text();
        console.error("Stats preview error - response:", text);
        throw new Error(`HTTP ${response.status}: Failed to calculate stats`);
      }

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Stats preview - non-JSON response:", text);
        throw new Error("Server returned non-JSON response");
      }

      const data = await response.json();
      if (data.success) {
        return data.breakdown;
      }
      throw new Error(data.error || "Failed to calculate stats");
    } catch (error: any) {
      console.error("Calculate stats preview exception:", error);
      throw error;
    }
  },

  unequipAllItems: async (walletId: string): Promise<any> => {
    const response = await fetch(`${API_BASE_URL}/battle/player/unequip-all`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ walletId }),
    });
    const data = await response.json();
    if (data.success) {
      return data;
    }
    throw new Error(data.error || "Failed to unequip items");
  },
  surrender: async (walletId: string, botId: string): Promise<any> => {
    const url = `${API_BASE_URL}/battle/battle/surrender`;
    console.log("Surrendering - URL:", url);
    console.log("Surrendering - Payload:", { walletId, botId });
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ walletId, botId }),
      });
      console.log("Surrender response status:", response.status);
      if (!response.ok) {
        const errorText = await response.text();
        console.error("Surrender error response:", errorText);
        throw new Error(`HTTP ${response.status}: ${errorText || 'Failed to surrender'}`);
      }
      const data = await response.json();
      console.log("Surrender response data:", data);
      if (data.success) { return data; }
      throw new Error(data.error || "Failed to surrender");
    } catch (error: any) {
      console.error("Surrender exception:", error);
      if (error.message.includes('Network request failed')) {
        throw new Error('Cannot connect to server at ' + url);
      }
      throw error;
    }
  },
};
