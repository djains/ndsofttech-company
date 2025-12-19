/**
 * LEADERBOARD ASSETS & CONSTANTS
 * 
 * Centralized location for all assets, images, animations, and constants
 * used in the leaderboard feature. This makes it easy to update assets
 * without touching component code.
 */

import { CLOUDINARY_URLS } from '../constants/cloudinary';

/**
 * All assets used in leaderboard components
 * 
 * CLOUDINARY: Image URLs from Cloudinary CDN
 * - Access via: LEADERBOARD_ASSETS.CLOUDINARY.LEADERBOARD.FIRST
 * 
 * LOTTIE: Local animation files
 * - RANK1: Gold winner animation (1st place)
 * - RANK3: Silver/Bronze animation (2nd & 3rd place)
 * 
 * To add new animations:
 * 1. Place .json file in /assets/animations/leaderboard/
 * 2. Add require() here
 * 3. Use in component via LEADERBOARD_ASSETS.LOTTIE.YOUR_ANIMATION
 */
export const LEADERBOARD_ASSETS = {
  CLOUDINARY: CLOUDINARY_URLS,
  LOTTIE: {
    RANK1: require('../assets/animations/leaderboard/rank1.json'),
    RANK3: require('../assets/animations/leaderboard/rank3.json'),
    // Add new animations here:
    // CELEBRATION: require('../assets/animations/leaderboard/celebration.json'),
  },
};

/**
 * Category tab configuration
 * 
 * Defines the tabs shown in the category selector.
 * Each tab has:
 * - key: Category type (must match Category type in leaderboard.d.ts)
 * - label: Display text shown to user
 * 
 * To add a new tab:
 * 1. Add entry here with key and label
 * 2. Update Category type in leaderboard.d.ts
 * 3. Add data file in /data folder
 * 4. Update useLeaderboardData.ts to handle new category
 */
export const TABS = [
  { key: 'COINS' as const, label: 'COINS' },
  { key: 'STAKES' as const, label: 'STAKES' },
  { key: "NFT's" as const, label: "NFT's" },
  // Add new tabs here:
  // { key: 'BATTLES' as const, label: 'BATTLES' },
];
