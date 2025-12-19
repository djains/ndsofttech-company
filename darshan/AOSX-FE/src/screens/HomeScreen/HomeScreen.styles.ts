import { StyleSheet, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');
const SCREEN_WIDTH = width;
const SCREEN_HEIGHT = height;

// Map dimensions (fixed virtual size)
const MAP_WIDTH = 2000;
const MAP_HEIGHT = 1400;

// Calculate map scale factor - how much the map is scaled relative to screen
// The map will be scaled to fit the screen at initial zoom (0.5)
const INITIAL_ZOOM = 0.5;

// Responsive scaling for UI elements (not on map)
// Use the smaller dimension to ensure everything fits
const SCALE_FACTOR = Math.min(SCREEN_WIDTH / 852, SCREEN_HEIGHT / 393);

// Helper function for responsive sizing of UI elements
const normalize = (size: number) => Math.round(size * SCALE_FACTOR);

// Helper function for map-relative sizing
// Buttons on the map should scale with the map itself
const mapScale = (size: number) => Math.round(size * INITIAL_ZOOM);

export const styles = StyleSheet.create({
  // Main container now has a dark, starry background
  container: {
    width:"100%",
    height:"100%",
    backgroundColor: '#87CEEB', // Using black as requested
    overflow: 'hidden',
  },

  // Style for the single map image to cover the entire virtual area
  mapImage: {
    right:"20%",
    bottom:"20%",
    width: '140%',
    height: '140%',
  },

  // --- Map Buttons (Used inside renderButtons) ---

  // Base style for buttons positioned on the map
  imageButton: {
    borderRadius: 360,
    position: 'absolute',
    // Width/Height/Top/Left are set by the BUTTON_CONFIG array
    zIndex: 10, // Render above the map image
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Style for the image within map buttons
  buttonImage: {
    width: '100%',
    height: '100%',
  },

  // Dragon Image style
  dragonImage: {
    position: 'absolute',
    // Width/Height/Top/Left are set inline
    resizeMode: 'contain',
    zIndex: 5, // Render below UI but above the map
  },

  // --- Static UI (Top and Side Bars - Kept as per your previous design) ---

  // Profile Frame (now in leftButtonsContainer)
  profileImageButton: {
    borderRadius: 360,
    width: normalize(80),
    height: normalize(80),
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileButtonImage: {
    width: '100%',
    height: '100%',
  },

  // Wallet Button Container (Top Right Corner)
  walletButtonContainer: {
    position: 'absolute',
    top: normalize(-25),
    right: normalize(-20),
    zIndex: 150,
    pointerEvents: 'auto',
  },
  walletCard: {
    marginRight: normalize(30),
    width: normalize(110),
    height: normalize(110),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
  // Info Cards Container (Top center - horizontal layout)
  infoCardsContainer: {
    position: 'absolute',
    top: height * 0.025,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 2,
    zIndex: 100,
    pointerEvents: 'box-none',
  },
  imageCard: {
    bottom:"10%",
    width: width * 0.45,
    height: height * 0.16,
    minWidth: 160,
    minHeight: 115,
    maxWidth: 220,
    maxHeight: 150,
    overflow: 'visible', // Allow image to extend beyond bounds
    marginHorizontal: -40, // Negative margin to bring them closer
    justifyContent: 'center',
    alignItems: 'center',
    pointerEvents: 'auto',
  },
  cardBackgroundImage: {
    position: 'absolute',
    width: '120%',
    height: '120%',
    top: 0,
    left: "-10%",
    pointerEvents: 'none',
  },
  cardContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: height * 0.015,
    paddingHorizontal: width * 0.02,
    zIndex: 1,
  },
  cardValue: {
    color: '#fff',
    fontSize: Math.min(width * 0.055, 24),
    fontWeight: 'bold',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    zIndex: 2,
  },

  // Health/Stamina Bars Container (Top - side by side at screen border)
  barsContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: normalize(5),
    zIndex: 100,
    pointerEvents: 'box-none',
  },
  barWrapper: {
    top: normalize(10),
    width: normalize(250),
    height: normalize(50),
    position: 'relative',
    marginHorizontal: normalize(-35),
  },
  barBackgroundImage: {
    position: 'absolute',
    width: '200%',
    height: '200%',
    bottom: "-51%",
    right: "-40%",
    zIndex: 2,
  },
  barContent: {
    width: "45%",
    position: 'absolute',
    top: '48%',
    left: normalize(50),
    right: normalize(15),
    transform: [{ translateY: normalize(-8) }],
    justifyContent: 'center',
    zIndex: 1,
  },
  barFill: {
    height: normalize(16),
    borderRadius: 5,
  },
  healthBarFill: {
    backgroundColor: '#FF1493',
  },
  staminaBarFill: {
    backgroundColor: '#7FFF00',
  },

  // Text overlays for resource bars
  barTextOverlay: {
    position: 'absolute',
    top: '48%',
    left: normalize(50),
    width: '45%', // Match the barContent width
    transform: [{ translateY: normalize(-8) }],
    flexDirection: 'row',
    justifyContent: 'center', // Center the text within the bar
    alignItems: 'center',
    zIndex: 3,
    pointerEvents: 'none',
    backgroundColor: 'rgba(0, 0, 0, 0)', // Subtle background for better readability
    borderRadius: normalize(8),
    paddingVertical: normalize(2),
  },
  barValueText: {
    top:'-10%',
    color: '#FFFFFF',
    fontSize: normalize(11),
    fontWeight: 'bold',
    textAlign: 'center',
    textShadowColor: '#000000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  barPercentageText: {
    color: '#FFFFFF',
    fontSize: normalize(10),
    fontWeight: '600',
    textShadowColor: '#000000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },

  // Profile Container (Left Border - Fixed Position)
  profileContainer: {
    position: 'absolute',
    left: normalize(10),
    top: normalize(10),
    flexDirection: 'row', // Horizontal layout
    alignItems: 'center', // Center vertically
    zIndex: 101,
    pointerEvents: 'box-none',
  },
  
  // User Info Container (Right of profile button)
  userInfoContainer: {
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderRadius: normalize(8),
    padding: normalize(6),
    marginLeft: normalize(8), // Space from profile button
    minWidth: normalize(100),
    justifyContent: 'center',
    pointerEvents: 'none', // Don't interfere with touch events
  },
  
  // User Info Text Styles
  usernameText: {
    color: '#FFD700',
    fontSize: normalize(11),
    fontWeight: 'bold',
    textAlign: 'left',
  },
  levelText: {
    color: '#FFFFFF',
    fontSize: normalize(9),
    textAlign: 'left',
    marginTop: normalize(1),
  },
  expText: {
    color: '#87CEEB',
    fontSize: normalize(8),
    textAlign: 'left',
    marginTop: normalize(1),
  },

  // Profile/Leaderboard Buttons Container (Left Border - Fixed Position)
  leftButtonsContainer: {
    position: 'absolute',
    left: normalize(10),
    top: normalize(10),
    flexDirection: 'column',
    gap: normalize(10),
    zIndex: 101,
    pointerEvents: 'box-none',
  },
  // Individual Buttons on Map (Move with map)
  stakeContainer: {
    position: 'absolute',
    left: '32%', // 640/2000 = 32% of map width
    top: '17.9%', // 250/1400 = 17.9% of map height
    alignItems: 'center',
    zIndex: 10,
  },
  stakeTitle: {
    top: mapScale(10),
    borderRadius: 12,
    backgroundColor: '#00000075',
    fontSize: mapScale(48), // Scales with map
    fontWeight: 'bold',
    color: '#FFD700',
    textShadowColor: '#000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    marginBottom: mapScale(16),
    letterSpacing: 1,
    paddingHorizontal: mapScale(16),
    paddingVertical: mapScale(8),
  },
  stakeButtonOnMap: {
    borderRadius: 360,
    width: mapScale(400), // 200px on map = 100px at 0.5 zoom
    height: mapScale(400),
    justifyContent: 'center',
    alignItems: 'center',
  },
  attackContainer: {
    position: 'absolute',
    left: '69.8%', // 1395/2000 = 69.75% of map width
    top: '-6%', // -80/1400 = -5.7% of map height
    alignItems: 'center',
    zIndex: 10,
  },
  attackTitle: {
    borderRadius: 12,
    backgroundColor: '#00000075',
    fontSize: mapScale(48), // Scales with map
    fontWeight: 'bold',
    color: '#FFD700',
    textShadowColor: '#000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    marginBottom: mapScale(16),
    letterSpacing: 1,
    paddingHorizontal: mapScale(16),
    paddingVertical: mapScale(8),
  },
  attackButtonOnMap: {
    width: mapScale(500), // 280px on map = 140px at 0.5 zoom
    height: mapScale(500),
    justifyContent: 'center',
    alignItems: 'center',
  },
  dailyRewardContainer: {
    position: 'absolute',
    right: '26.5%', // 530/2000 = 26.5% of map width
    bottom: '17.1%', // 240/1400 = 17.1% of map height
    alignItems: 'center',
    zIndex: 10,
  },
  dailyRewardTitle: {
    top: mapScale(-10),
    borderRadius: 12,
    backgroundColor: '#00000075',
    fontSize: mapScale(48), // Scales with map
    fontWeight: 'bold',
    color: '#FFD700',
    textShadowColor: '#000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    marginBottom: mapScale(16),
    letterSpacing: 1,
    paddingHorizontal: mapScale(16),
    paddingVertical: mapScale(8),
  },
  dailyRewardButtonOnMap: {
    borderRadius: 360,
    width: mapScale(470), // 210px on map = 105px at 0.5 zoom
    height: mapScale(470),
    justifyContent: 'center',
    alignItems: 'center',
  },
  coinAnimation1: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    zIndex: 1,
  },
  coinAnimation: {
    position: 'absolute',
    width: '80%',
    height: '80%',
    zIndex: 1,
  },
  snowAnimation: {
    position: 'absolute',
    width: '130%',
    height: '130%',
    zIndex: 1,
  },
  chargeAuraAnimation: {
    position: 'absolute',
    width: '150%',
    height: '150%',
    top: '-25%',
    left: '-25%',
    zIndex: 1,
  },
  missionRewardContainer: {
    position: 'absolute',
    right: '37%', // 750/2000 = 37.5% of map width
    bottom: '63%', // 900/1400 = 64.3% of map height
    alignItems: 'center',
    zIndex: 10,
  },
  missionRewardTitle: {
    top: mapScale(30),
    borderRadius: 12,
    backgroundColor: '#0000006e',
    fontSize: mapScale(36), // Scales with map
    fontWeight: 'bold',
    color: '#FFD700',
    textShadowColor: '#000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    marginBottom: mapScale(16),
    letterSpacing: 1,
    paddingHorizontal: mapScale(16),
    paddingVertical: mapScale(8),
  },
  missionRewardButtonOnMap: {
    borderRadius: 360,
    width: mapScale(480), // 220px on map = 110px at 0.5 zoom
    height: mapScale(480),
    justifyContent: 'center',
    alignItems: 'center',
  },
  leaderboardContainer: {
    position: 'absolute',
    left: '27.5%', // 550/2000 = 27.5% of map width
    top: '39.3%', // 550/1400 = 39.3% of map height
    alignItems: 'center',
    zIndex: 10,
  },
  leaderboardTitle: {
    top: mapScale(20),
    borderRadius: 12,
    backgroundColor: '#0000006e',
    fontSize: mapScale(36), // Scales with map
    fontWeight: 'bold',
    color: '#FFD700',
    textShadowColor: '#000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    marginBottom: mapScale(16),
    letterSpacing: 1,
    paddingHorizontal: mapScale(16),
    paddingVertical: mapScale(8),
  },
  leaderboardButtonOnMap: {
    borderRadius: 360,
    width: mapScale(300), // 180px on map = 90px at 0.5 zoom
    height: mapScale(300),
    justifyContent: 'center',
    alignItems: 'center',
  },
  leaderboardButtonStatic: {
    marginTop: height * 0.21,
    marginBottom: height * -0.08,
    width: width * 0.18,
    height: width * 0.18,
    minWidth: 70,
    minHeight: 70,
    maxWidth: 90,
    maxHeight: 90,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stakeButtonStatic: {
    borderRadius: 360,
    marginBottom: height * -0.08,
    width: width * 0.18,
    height: width * 0.18,
    minWidth: 70,
    minHeight: 70,
    maxWidth: 90,
    maxHeight: 90,
    justifyContent: 'center',
    alignItems: 'center',
  },
  attackButtonStatic: {
    marginLeft: "-7%",
    width: width * 0.18,
    height: width * 0.18,
    minWidth: 70,
    minHeight: 70,
    maxWidth: 120,
    maxHeight: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  leftButtonImage: {
    width: '100%',
    height: '100%',
  },
  
  // Right Buttons Container (Bottom Right - DailyReward, MissionReward)
  rightButtonsContainer: {
    position: 'absolute',
    right: width * 0.025,
    bottom: height * 0.02,
    flexDirection: 'row',
    zIndex: 101,
    pointerEvents: 'box-none',
  },
  dailyRewardButtonStatic: {
    marginTop:"1%",
    marginLeft:"10%",
    marginRight:"-10%",
    borderRadius: 360,
    width: width * 0.18,
    height: width * 0.18,
    minWidth: 70,
    minHeight: 70,
    maxWidth: 110,
    maxHeight: 110,
    justifyContent: 'center',
    alignItems: 'center',
  },
  missionRewardButtonStatic: {
    borderRadius: 360,
    width: width * 0.18,
    height: width * 0.18,
    minWidth: 70,
    minHeight: 70,
    maxWidth: 120,
    maxHeight: 120,
    justifyContent: 'center',
    alignItems: 'center',
    
  },
  rightButtonImage: {
    width: '80%',
    height: '80%',
  },
  dailyRewardImage: {
    width: '100%',
    height: '100%',
  },
  missionRewardImage: {
    width: '150%',
    height: '150%',
  },

  // Anchor Wallet Button - Bottom Center
  anchorWalletContainer: {
    position: 'absolute',
    bottom: height * 0.02,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 200,
    pointerEvents: 'box-none',
  },
  anchorWalletButton: {
    width: width * 0.5,
    height: height * 0.1,
    minWidth: 180,
    minHeight: 60,
    maxWidth: 250,
    maxHeight: 80,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
    zIndex: 201,
    pointerEvents: 'auto',
  },
  anchorWalletButtonConnected: {
    width: width * 0.5,
    height: height * 0.1,
    minWidth: 180,
    minHeight: 60,
    maxWidth: 250,
    maxHeight: 80,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
    zIndex: 201,
    pointerEvents: 'auto',
  },
  anchorWalletImage: {
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
  },
  anchorWalletButtonText: {
    color: '#fff',
    fontSize: Math.min(width * 0.04, 18),
    fontWeight: 'bold',
    textAlign: 'center',
  },
  anchorWalletButtonSubtext: {
    color: '#fff',
    fontSize: Math.min(width * 0.03, 12),
    marginTop: 2,
    opacity: 0.9,
    textAlign: 'center',
  },

  navigationOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  videoContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    backgroundColor: '#000',
    zIndex: 9999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    backgroundColor: '#000',
    zIndex: 1,
  },
  fullScreenVideo: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    zIndex: 2,
  },
  skipButton: {
    position: 'absolute',
    top: 50,
    right: 30,
    backgroundColor: 'rgba(255, 215, 0, 0.9)',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#FFF',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 10,
    zIndex: 10,
  },
  skipButtonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});

