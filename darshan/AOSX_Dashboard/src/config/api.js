import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// API endpoints
export const endpoints = {
  // Users & Auth
  users: '/auth/users',
  
  // Profile & Wallet
  profile: (walletId) => `/profile/profile/${walletId}`,
  assets: (walletId) => `/profile/assets/${walletId}`,
  
  // Leaderboard
  leaderboardTokens: '/leaderboard/tokens',
  leaderboardStakes: '/leaderboard/stake-amounts',
  leaderboardNFTs: '/leaderboard/nfts',
  
  // Stakes
  stakes: '/stakes',
  tokenStakes: '/token-stakes',
  
  // Missions
  missions: '/missions',
  userMissions: (walletId) => `/missions/user/${walletId}`,
  missionProgress: '/missions/progress',
  missionClaim: '/missions/claim',
  missionResetExpired: '/missions/reset-expired',
  
  // Battles
  battles: '/battle/sessions',
  players: '/battle/players',
  
  // Rewards
  rewards: '/rewards',
  rewardClaims: '/reward-claims',
};

export default api;
