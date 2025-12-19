/**
 * LEADERBOARD STYLES
 * 
 * Centralized styles for all leaderboard components.
 * Organized into logical sections for easy maintenance.
 * 
 * Sections:
 * - Layout: Main container and background styles
 * - Title: Header section with title and back button
 * - Category: Tab selector styles
 * - Table: Scrollable list section
 * - Podium: Top 3 winners display
 * - Record Content: Individual list item content
 * 
 * Tips for modification:
 * - Use percentages for responsive layouts
 * - Keep consistent spacing with marginLeft/marginTop
 * - Test on different screen sizes after changes
 */

import { StyleSheet } from 'react-native';

/**
 * LAYOUT STYLES
 * Main container and background styles
 * 
 * Features three falling feather animations:
 * - Left: 25% width, speed 1.2x (fast)
 * - Right: 25% width, speed 0.9x (medium) 
 * - Center: 25% width, speed 0.7x (slow)
 */
const layoutStyles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  fallingFeathersLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '8%', // Much smaller feathers
    height: '100%',
    zIndex: 1,
    opacity: 0.4, // Reduced opacity for subtlety
  },
  fallingFeathersRight: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: '8%', // Much smaller feathers
    height: '100%',
    zIndex: 1,
    opacity: 0.4, // Reduced opacity for subtlety
  },
  fallingFeathersCenter: {
    position: 'absolute',
    top: 0,
    left: '46%', // Adjusted center position for 8% width (46% from left)
    width: '8%', // Much smaller feathers
    height: '100%',
    zIndex: 1,
    opacity: 0.25, // More transparent to not overwhelm the center content
  },
  mainContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  contentContainer: {
    width: '90%',
    height: '90%',
    flexDirection: 'column',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    marginBottom: 21,
    marginTop: -8,
    marginLeft: 79,
  },
});

/**
 * TITLE SECTION STYLES
 * Header with main title and back button
 */
const titleStyles = StyleSheet.create({
  titleContainer: {
    width: '120%',
    height: '20%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 64,
  },
  mainTitle: {
    width: '70%',
    height: '100%',
  },
  backButtonTouchable: {
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: -10,
    zIndex: 1000,
  },
  backButton: {
    paddingHorizontal: 35,
    width: '130%',
    height: '60%',
  },
});

/**
 * CATEGORY SECTION STYLES
 * Tab selector for switching between COINS, STAKES, NFT's
 */
const categoryStyles = StyleSheet.create({
  categoryContainer: {
    marginLeft: 5,
    marginTop: "1.4%",
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    height: 60,
    width: 320,
    zIndex: 1000,
    elevation: 1000,
  },
  categoryItem: {
    marginTop: 6,
    flex: 1,
    maxWidth: 100,
    minHeight: 40,
    marginHorizontal: -1,
    paddingHorizontal: 12,
    paddingVertical: 2,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'transparent',
    zIndex: 1001,
    // elevation: 1001,
  },
  categoryItemSelected: {
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    borderColor: '#474329ff',
    borderWidth: 0.1,
    borderRadius:10,
  },
  categoryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    opacity: 0.6,
    includeFontPadding: false,
    width: '100%',
    height: '100%',
    textAlignVertical: 'center',
  },
  categoryTextSelected: {
    color: '#ffda06ff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    opacity: 10,
    includeFontPadding: false,
    width: '100%',
    height: '100%',
    textAlignVertical: 'center',
  },
});

/**
 * TABLE SECTION STYLES
 * Scrollable list of players (rank 4+)
 */
const tableStyles = StyleSheet.create({
  rightSection: {
    width: '55%',
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
  },
  tableFrame: {
    width: '110%',
    height: '120%',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: "20%",
    paddingBottom: "6%",
  },
  scrollView: {
    marginVertical: "16%",
    width: 380,
    height: '20%',
  },
  recordWrapper: {
    marginLeft: '1%',
    width: '100%',
  },
  recordsContainer: {
    alignItems: 'center',
    paddingVertical: '1%',
  },
  recordFrame: {
    width: '100%',
    height: 35,
    marginBottom: '2.5%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    // elevation: 8,
  },
});

/**
 * PODIUM SECTION STYLES
 * Top 3 winners display with animations
 * 
 * Layout: 2nd (left) - 1st (center, tallest) - 3rd (right)
 */
const podiumStyles = StyleSheet.create({
  mainContentSection: {
    width: '100%',
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  podiumSection: {
    marginTop: "-1%",
    width: '45%',
    height: '100%',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingLeft: "10%", // Adjusted for better centering
    paddingBottom: -23,
    position: 'relative',
  },
  podiumRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    width: '100%',
    // gap: "-5%",
  },
  podiumItem: {
    justifyContent: 'flex-end',
    alignItems: 'center',
    // marginHorizontal: 2,
    // marginVertical: 1,
    // marginLeft: 40,
    marginHorizontal: "10%", // Adjusted for better spacing
    marginLeft: "2%", // Slight left margin for 2nd place
  },
  podiumContainer: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lottieBackground: {
    marginTop: -20,
    position: 'absolute',
    width: 90,
    height: 80,
    zIndex: 0,
  },
  lottieBackgroundGold: {
    marginTop: -52,
    position: 'absolute',
    width: 150,
    height: 80,
    zIndex: 0,
  },
  podiumFrame1st: {
    width: 90,
    height: 170,
    zIndex: 10,
    shadowColor: '#FFD700',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    // elevation: 15,
  },
  podiumFrame2nd: {
    marginTop: 18,
    marginBottom: 10,
    width: 70,
    height: 120,
    zIndex: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    // elevation: 5,
  },
  podiumFrame3rd: {
    marginTop: 18,
    marginBottom: 10,
    width: 70,
    height: 120,
    zIndex: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    // elevation: 5,
  },
  podiumInfoCard: {
    // backgroundColor: 'rgba(30, 25, 20, 0.85)',
    borderRadius: "50%",
    // borderWidth: 1,
    borderColor: '#474039ff',
    paddingVertical: 2,
    marginTop: -24,
    marginBottom: 10,
    minWidth: 60,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.4,
    shadowRadius: 3,
    // elevation: 4,
  },
  podiumInfoCardGold: {
    // backgroundColor: 'rgba(50, 40, 20, 0.9)',
    borderRadius: "50%",
    // borderWidth: 1,
    borderColor: '#474039ff',
    paddingVertical: 2,
    paddingHorizontal: 10,
    marginTop: -26,
    marginBottom: 3,
    minWidth: 80,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.6,
    shadowRadius: 3,
    // elevation: 8,
  },
  podiumName: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  podiumNameHighlighted: {
    color: '#e8c919ff', // Gold color for current user
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    textShadowColor: 'rgba(246, 242, 222, 0.6)',
    textShadowOffset: {
      width: 2,
      height: 1,
    },
    textShadowRadius: 6,
  },
  podiumScore: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 2,
    textAlign: 'center',
  },
  podiumNameGold: {
    color: '#ffffffff',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    textShadowColor: '#FFD700',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  podiumScoreGold: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 2,
    textAlign: 'center',
    textShadowColor: '#FFD700',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  podiumRankText: {
    color: '#C0C0C0',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: -3,
    textAlign: 'center',
    textShadowColor: '#000',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  podiumRankTextGold: {
    color: '#FFD700',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: -2,
    textAlign: 'center',
    textShadowColor: '#FFD700',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  podiumScoreCard: {
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FFD700',
    // paddingVertical: 1,
    paddingHorizontal: 4,
    marginTop: 2,
    marginBottom: 2,
    alignItems: 'center',
    shadowColor: '#FFD700',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.3,
    shadowRadius: 2,
  },
  podiumScoreCardGold: {
    backgroundColor: 'rgba(255, 215, 0, 0.25)',
    borderRadius: 8,
    borderWidth: 1.2,
    borderColor: '#FFD700',
    // paddingVertical: 1,
    paddingHorizontal: 8,
    marginTop: 2,
    // marginBottom: 3,
    alignItems: 'center',
    shadowColor: '#FFD700',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.5,
    shadowRadius: 4,
  },
});

/**
 * RECORD CONTENT STYLES
 * Individual list item content (rank, name, score)
 * 
 * Layout: [Rank] [Name] [Score]
 * Adjust marginLeft values to align columns
 */
const recordContentStyles = StyleSheet.create({
  recordContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  recordRank: {
    marginLeft: 100,
    marginRight: -30,
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    width: '15%',
    textAlign: 'left',
  },
  recordName: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
    width: '50%',
    textAlign: 'left',
  },
  recordNameHighlighted: {
    color: '#FFD700', // Gold color for current user
    fontSize: 12,
    fontWeight: 'bold',
    width: '50%',
    textAlign: 'left',
    textShadowColor: 'rgba(255, 215, 0, 0.5)',
    textShadowOffset: {
      width: 0,
      height: 0,
    },
    textShadowRadius: 2,
  },
  recordScore: {
    marginLeft: -60,
    color: '#FFD700',
    fontSize: 12,
    fontWeight: 'bold',
    width: '35%',
    textAlign: 'left',
  },
});

/**
 * LOADING AND ERROR STYLES
 * Styles for loading spinner and error messages
 */
const loadingErrorStyles = StyleSheet.create({
  loadingContainer: {
    position: 'absolute',
    top: '40%', // Position in the podium area
    left: '13.5%', // Center of the left 45% podium section (center of 1st place)
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
    width: 200, // Fixed width for better control
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 15,
    textAlign: 'center',
  },
  errorContainer: {
    position: 'absolute',
    top: '55%', // Position in the podium area
    left: '22.5%', // Center of the left 45% podium section (center of 1st place)
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
    width: 200, // Fixed width for better control
    paddingHorizontal: 20,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  errorSubText: {
    color: '#FFFFFF',
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.8,
  },
});

/**
 * EMPTY STATE STYLES
 * Styles for the inspirational message when there are fewer than 4 players
 */
const emptyStateStyles = StyleSheet.create({
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingHorizontal: 30, // More padding to stay within frame
    paddingVertical: 20,
    marginTop: 20, // Push down from top
    marginBottom: 30, // Space from bottom
    marginLeft: 10, // Slight left margin
    marginRight: 75, // More right margin to avoid frame overlap
  },
  emptyStateMessage: {
    color: '#FFFFFF',
    fontSize: 16, // Smaller font to fit better
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 26,
    fontStyle: 'italic',
    opacity: 0.85,
    maxWidth: 180, // Limit width to prevent overflow
    textShadowColor: 'rgba(0, 0, 0, 0.7)',
    textShadowOffset: {
      width: 1,
      height: 1,
    },
    textShadowRadius: 3,
  },
});

/**
 * EXPORT ALL STYLES
 * Combines all style sections into single object for easy import
 * 
 * Usage: import { styles } from '../../styles/leaderboard.styles';
 */
export const styles = {
  ...layoutStyles,
  ...titleStyles,
  ...categoryStyles,
  ...tableStyles,
  ...podiumStyles,
  ...recordContentStyles,
  ...loadingErrorStyles,
  ...emptyStateStyles,
};
