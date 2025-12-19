/**
 * LEADERBOARD TYPE DEFINITIONS
 * 
 * This file contains all TypeScript types and interfaces for the Leaderboard feature.
 * Modify these types when adding new categories, player fields, or component props.
 */

/**
 * Available leaderboard categories
 * 
 * To add a new category:
 * 1. Add the category name here (e.g., "BATTLES")
 * 2. Add corresponding backend API endpoint
 * 3. Update leaderboardApi.ts to handle the new category
 * 4. Update useLeaderboardData.ts to handle the new category
 * 5. Add the category to TABS array in leaderboardAssets.ts
 */
export type Category = "COINS" | "STAKES" | "NFT's";

/**
 * Player data structure from backend API
 * 
 * Fields:
 * - name: Player display name
 * - walletId: Unique identifier (used as key in lists)
 * - totalTokens: Total tokens for COINS category (optional)
 * - totalStakedAmount: Amount for STAKES category (optional)
 * - totalNFTs: Count for NFT's category (optional)
 * - isCurrentUser: Whether this player is the current logged-in user (optional)
 * 
 * Note: This interface is unified to work with all three leaderboard categories
 */
export interface PlayerData {
  name: string;
  walletId: string;
  totalTokens?: number;
  totalStakedAmount?: number;
  totalNFTs?: number;
  isCurrentUser?: boolean;
}

/**
 * Props for PodiumItem component (Top 3 winners display)
 * 
 * Used to render the podium winners with animations and styling
 */
export interface PodiumItemProps {
  player: PlayerData;
  rank: number; // 1, 2, or 3
  getValue: (player: PlayerData) => number | undefined;
  isGold?: boolean; // true for 1st place (special styling)
  lottieSource: any; // Lottie animation file
  imageSource: any; // Podium image URI
  imageStyle: any; // Style object for image
  animationKey: number; // Triggers re-animation on category change
  category: Category; // Current category for animation selection
}

/**
 * Props for AnimatedPodiumImage component
 * 
 * Handles the floating/scaling animation for podium images
 */
export interface AnimatedPodiumImageProps {
  source: any; // Image source URI
  style: any; // Style object
  isGold?: boolean; // Enhanced animation for 1st place
}

/**
 * Props for AnimatedRecordFrame component (List rows)
 * 
 * Used to render each player row in the scrollable list
 */
export interface AnimatedRecordFrameProps {
  index: number; // Position in list (for staggered animation)
  player: PlayerData;
  rank: number; // Display rank (starts at 4)
  category: Category; // Current selected category
}

/**
 * Props for CategoryTabs component
 * 
 * Handles the tab selector for switching between categories
 */
export interface CategoryTabsProps {
  selectedCategory: Category;
  onChangeCategory: (category: Category) => void;
}
