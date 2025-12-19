import {
  View,
  Dimensions,
  TouchableOpacity,
  Text,
  ActivityIndicator,
} from "react-native";
import React, { useCallback, useEffect, useState, useRef, useMemo } from "react";
import LottieView from "lottie-react-native";

import Animated, {
  useAnimatedStyle,
  useSharedValue,
  clamp,
  withRepeat,
  withTiming,
  withSpring,
  Easing,
  withSequence,
} from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { styles } from "./HomeScreen.styles";
import { Cloud, TrooperShape, WalletConnectionModal } from "./components";
import { ResourceBar } from "./components/ResourceBar";
import { useAuth } from "../WaxWallet/context/AuthContext";
import { useUserStats } from "../../hooks/useUserStats";

import { CloudCurtainLoader } from "../../navigation/CloudCurtainLoader";
import { useGameNavigation, ScreenName } from "../../navigation/GameNavigator";
import AlertModal from "../../components/AlertModal";
import WelcomeModal from "../../components/WelcomeModal";
import { getUserData } from "../LoadingScreen/loginApi";
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Map dimensions and zoom settings
const MAP_WIDTH = 2000;
const MAP_HEIGHT = 1400;
const MIN_ZOOM = 0.5; // 50% zoom
const MAX_ZOOM = 0.7; // 70% zoom
const INITIAL_ZOOM = 0.5; // Start at 50%

const MIN_TRANSLATE_X = -(MAP_WIDTH - SCREEN_WIDTH);
const MAX_TRANSLATE_X = 0;
const MIN_TRANSLATE_Y = -(MAP_HEIGHT - SCREEN_HEIGHT);
const MAX_TRANSLATE_Y = 0;

const INITIAL_TRANSLATE_X = (SCREEN_WIDTH - MAP_WIDTH) / 2;
const INITIAL_TRANSLATE_Y = (SCREEN_HEIGHT - MAP_HEIGHT) / 2;

const PAN_DAMPING = 0.5;

// Button config (buttons on the map) - now empty, moved to static UI
const BUTTON_CONFIG: any[] = [];

const HomeScreen: React.FC = () => {
  const { navigate, currentScreen } = useGameNavigation();
  const isFocused = currentScreen === 'Home'; // Track if screen is focused
  
  // Anchor wallet authentication
  const {
    session,
    isAuthenticated,
    isLoading: authLoading,
    error,
    loginWithAnchor,
    logout,
    clearError,
    cancelAuthentication,
  } = useAuth();

  const translateX = useSharedValue(INITIAL_TRANSLATE_X);
  const translateY = useSharedValue(INITIAL_TRANSLATE_Y);
  const scale = useSharedValue(INITIAL_ZOOM);
  const [isNavigating, setIsNavigating] = useState(false);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showDisconnectAlert, setShowDisconnectAlert] = useState(false);
  const [walletError, setWalletError] = useState<string | null>(null);
  const [generalError, setGeneralError] = useState<{ title: string; message: string } | null>(null);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [username, setUsername] = useState<string>("");
  
  // Complete user data for HomeScreen
  const { 
    stats, 
    profile, 
    combatStats, 
    performance, 
    healthPercentage, 
    staminaPercentage, 
    loading: userDataLoading,
    error: statsError, 
    refetch 
  } = useUserStats();
  
  // Memoize resource bar props to prevent unnecessary re-renders
  const healthBarProps = useMemo(() => ({
    type: 'health' as const,
    percentage: healthPercentage,
    backgroundImageUri: "https://res.cloudinary.com/dyco3soqf/image/upload/v1764849859/healthBar_eosz4f.webp",
    currentValue: stats.currentHealth,
    maxValue: stats.maxHealth,
  }), [healthPercentage, stats.currentHealth, stats.maxHealth]);
  
  const staminaBarProps = useMemo(() => ({
    type: 'stamina' as const,
    percentage: staminaPercentage,
    backgroundImageUri: "https://res.cloudinary.com/dyco3soqf/image/upload/v1764849858/staminaBar_zyp8gd.webp",
    currentValue: stats.currentStamina,
    maxValue: stats.maxStamina,
  }), [staminaPercentage, stats.currentStamina, stats.maxStamina]);
  
  // Track if animations should run
  const shouldAnimate = useRef(true);

  // Button positions tracked via refs
  const buttonPositions = React.useRef({
    stake: { x: 0, y: 0 },
    attack: { x: 0, y: 0 },
    dailyReward: { x: 0, y: 0 },
    missionReward: { x: 0, y: 0 },
    leaderboard: { x: 0, y: 0 },
  });

  // Floating elements (buttons, dragon)
  const floatingOffset = useSharedValue(0);

  // Daily reward vibration animation
  const dailyRewardVibration = useSharedValue(0);

  // Attack button floating animation
  const attackFloating = useSharedValue(0);

  // Stop/start animations based on screen focus
  useEffect(() => {
    try {
      if (isFocused) {
        shouldAnimate.current = true;
        
        // Restart animations when screen is focused
        floatingOffset.value = withRepeat(
          withTiming(10, { duration: 2500, easing: Easing.inOut(Easing.ease) }),
          -1,
          true
        );

        attackFloating.value = withRepeat(
          withTiming(15, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
          -1,
          true
        );

        dailyRewardVibration.value = withRepeat(
          withSequence(
            withTiming(5, { duration: 50 }),
            withTiming(-5, { duration: 50 }),
            withTiming(5, { duration: 50 }),
            withTiming(-5, { duration: 50 }),
            withTiming(5, { duration: 50 }),
            withTiming(-5, { duration: 50 }),
            withTiming(0, { duration: 50 }),
            withTiming(0, { duration: 1000 })
          ),
          -1,
          false
        );
      } else {
        // Stop animations when screen loses focus
        shouldAnimate.current = false;
        floatingOffset.value = 0;
        attackFloating.value = 0;
        dailyRewardVibration.value = 0;
      }
    } catch (animError) {
      console.error('[HomeScreen] Animation error:', animError);
      // Don't show error modal for animation issues, just log them
    }
  }, [isFocused]);

  // Screens are lazy loaded on-demand by GameNavigator - no preloading needed!

  // Show error alerts for Anchor authentication
  useEffect(() => {
    if (error) {
      setWalletError(error);
    }
  }, [error]);

  // Handle user stats errors
  useEffect(() => {
    if (statsError) {
      console.error('[HomeScreen] Stats error:', statsError);
      setGeneralError({
        title: 'Stats Error',
        message: 'Failed to load user statistics. Using default values.',
      });
    }
  }, [statsError]);

  // Check for new user and show welcome modal
  useEffect(() => {
    const checkNewUser = async () => {
      try {
        console.log('[HomeScreen] Checking new user - isAuthenticated:', isAuthenticated, 'isFocused:', isFocused);
        
        // Only check if screen is focused (we're already in HomeScreen so user must be authenticated)
        if (isFocused) {
          // Check if welcome modal has been shown before
          const hasSeenWelcome = await AsyncStorage.getItem('@aosx_has_seen_welcome');
          console.log('[HomeScreen] Has seen welcome before:', hasSeenWelcome);
          
          if (!hasSeenWelcome) {
            // Get user data to show username
            const userData = await getUserData();
            console.log('[HomeScreen] User data:', userData);
            
            if (userData) {
              // Try different possible username fields
              const possibleUsername = userData.name || userData.username || userData.email || 'Player';
              console.log('[HomeScreen] Using username:', possibleUsername);
              
              setUsername(possibleUsername);
              setShowWelcomeModal(true);
              console.log('[HomeScreen] Showing welcome modal');
              
              // Mark as seen so it doesn't show again
              await AsyncStorage.setItem('@aosx_has_seen_welcome', 'true');
            } else {
              console.log('[HomeScreen] No user data found, showing default welcome');
              // Show welcome even without user data
              setUsername('Player');
              setShowWelcomeModal(true);
              await AsyncStorage.setItem('@aosx_has_seen_welcome', 'true');
            }
          } else {
            console.log('[HomeScreen] Welcome modal already shown before');
          }
        } else {
          console.log('[HomeScreen] Screen not focused, skipping welcome check');
        }
      } catch (error) {
        console.error('[HomeScreen] Error checking new user:', error);
      }
    };

    // Run immediately when component mounts or when screen becomes focused
    checkNewUser();
  }, [isFocused]);

  // Also check immediately on component mount
  useEffect(() => {
    const checkOnMount = async () => {
      try {
        console.log('[HomeScreen] Component mounted, checking for welcome modal');
        
        // Check if welcome modal has been shown before
        const hasSeenWelcome = await AsyncStorage.getItem('@aosx_has_seen_welcome');
        console.log('[HomeScreen] Has seen welcome on mount:', hasSeenWelcome);
        
        if (!hasSeenWelcome) {
          // Get user data to show username
          const userData = await getUserData();
          console.log('[HomeScreen] User data on mount:', userData);
          
          if (userData) {
            // Try different possible username fields
            const possibleUsername = userData.name || userData.username || userData.email || 'Player';
            console.log('[HomeScreen] Using username on mount:', possibleUsername);
            
            setUsername(possibleUsername);
            setShowWelcomeModal(true);
            console.log('[HomeScreen] Showing welcome modal on mount');
            
            // Mark as seen so it doesn't show again
            await AsyncStorage.setItem('@aosx_has_seen_welcome', 'true');
          } else {
            console.log('[HomeScreen] No user data found on mount, showing default welcome');
            // Show welcome even without user data
            setUsername('Player');
            setShowWelcomeModal(true);
            await AsyncStorage.setItem('@aosx_has_seen_welcome', 'true');
          }
        }
      } catch (error) {
        console.error('[HomeScreen] Error checking new user on mount:', error);
      }
    };

    checkOnMount();
  }, []); // Run only once on mount

  const handleWalletErrorClose = () => {
    setWalletError(null);
    clearError();
  };

  const handleGeneralErrorClose = () => {
    setGeneralError(null);
  };

  const handleWelcomeModalClose = () => {
    setShowWelcomeModal(false);
  };



  // Handle opening wallet modal
  const handleOpenWalletModal = () => {
    setShowWalletModal(true);
  };

  // Handle Anchor wallet connection
  const handleAnchorConnect = async () => {
    try {
      await loginWithAnchor();
      // Close modal on successful authentication
      setShowWalletModal(false);
    } catch (err) {
      // Error handled by useEffect above and shown in AlertModal
      // Keep modal open so user can try again
    }
  };

  // Handle disconnect
  const handleDisconnect = async () => {
    try {
      setShowDisconnectAlert(true);
    } catch (err) {
      console.error('[HomeScreen] Disconnect error:', err);
      setGeneralError({
        title: 'Disconnect Error',
        message: 'Failed to show disconnect confirmation. Please try again.',
      });
    }
  };

  const confirmDisconnect = () => {
    try {
      setShowDisconnectAlert(false);
      logout();
    } catch (err) {
      console.error('[HomeScreen] Logout error:', err);
      setShowDisconnectAlert(false);
      setGeneralError({
        title: 'Logout Error',
        message: 'Failed to disconnect wallet. Please try again.',
      });
    }
  };

  const navigateWithOverlay = useCallback(
    (route: ScreenName) => {
      if (isNavigating) {
        return;
      }
      
      try {
        setIsNavigating(true);
        requestAnimationFrame(() => {
          try {
            navigate(route);
            setTimeout(() => setIsNavigating(false), 300);
          } catch (navError) {
            console.error('[HomeScreen] Navigation error:', navError);
            setIsNavigating(false);
            setGeneralError({
              title: 'Navigation Error',
              message: 'Failed to navigate to the requested screen. Please try again.',
            });
          }
        });
      } catch (err) {
        console.error('[HomeScreen] Navigation setup error:', err);
        setIsNavigating(false);
        setGeneralError({
          title: 'Navigation Error',
          message: 'An unexpected error occurred. Please try again.',
        });
      }
    },
    [isNavigating, navigate]
  );

  // Check if buttons are visible on screen
  const checkButtonVisibility = useCallback(() => {
    // Simple placeholder - will be enhanced later
    console.log('Checking button visibility');
  }, []);

  // Map zoom and panning
  const mapStyle = useAnimatedStyle(() => ({
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  // Daily reward vibration style (horizontal shake like phone)
  const dailyRewardVibrateStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: dailyRewardVibration.value },
    ],
  }));

  // Attack button floating style (slow up and down)
  const attackFloatingStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: attackFloating.value },
    ],
  }));

  const floatingStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatingOffset.value }],
  }));

  const panGesture = Gesture.Pan()
    .onChange((event) => {
      const deltaX = event.changeX * PAN_DAMPING;
      const deltaY = event.changeY * PAN_DAMPING;

      translateX.value = clamp(
        translateX.value + deltaX,
        MIN_TRANSLATE_X,
        MAX_TRANSLATE_X
      );
      translateY.value = clamp(
        translateY.value + deltaY,
        MIN_TRANSLATE_Y,
        MAX_TRANSLATE_Y
      );
    })
    .onEnd(() => {
      translateX.value = clamp(
        translateX.value,
        MIN_TRANSLATE_X,
        MAX_TRANSLATE_X
      );
      translateY.value = clamp(
        translateY.value,
        MIN_TRANSLATE_Y,
        MAX_TRANSLATE_Y
      );
    });

  const pinchGesture = Gesture.Pinch()
    .onChange((event) => {
      const newScale = clamp(scale.value * event.scale, MIN_ZOOM, MAX_ZOOM);
      scale.value = newScale;
    })
    .onEnd(() => {
      scale.value = withSpring(clamp(scale.value, MIN_ZOOM, MAX_ZOOM));
    });

  const composedGesture = Gesture.Simultaneous(panGesture, pinchGesture);

  // Buttons rendering
  const renderButtons = () =>
    BUTTON_CONFIG.map((button, index) => {
      const pressScale = useSharedValue(1);
      const pressAnim = useAnimatedStyle(() => ({
        transform: [{ scale: pressScale.value }],
      }));

      return (
        <Animated.View
          key={index}
          style={[
            styles.imageButton,
            {
              top: button.style.top,
              left: button.style.left,
              width: button.style.width,
              height: button.style.height,
            },
            button.style.floating && floatingStyle,
            pressAnim,
          ]}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPressIn={() => (pressScale.value = withTiming(0.9))}
            onPressOut={() => (pressScale.value = withTiming(1))}
            onPress={() => navigate(button.route)}
            style={{ width: "100%", height: "100%" }}
          >
            <Animated.Image
              source={button.image}
              style={styles.buttonImage}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </Animated.View>
      );
    });

  return (
    <View style={[styles.container]} pointerEvents="box-none">
      {/* 🌥 Fluffy Cartoon Clouds - Optimized but still beautiful */}
      <Cloud delay={0} top={50} duration={40000} size={1.2} />
      <Cloud delay={3000} top={120} duration={45000} size={0.7} />
      <Cloud delay={6000} top={200} duration={50000} size={0.9} />
      <Cloud delay={9000} top={280} duration={42000} size={1.0} />
      <Cloud delay={12000} top={360} duration={48000} size={0.8} />
      <Cloud delay={15000} top={440} duration={55000} size={1.1} />
      <Cloud delay={18000} top={520} duration={46000} size={0.85} />

      <GestureDetector gesture={composedGesture}>
        <Animated.View
          style={[mapStyle, { zIndex: 10 }]}
          pointerEvents="box-none"
        >
          <Animated.Image
            source={{ uri: 'https://res.cloudinary.com/dyco3soqf/image/upload/v1764849859/Map_p265m3.webp' }}
            style={styles.mapImage}
            resizeMode="contain"
          />
          {renderButtons()}

          {/* Walking Troopers on the grass island (center of map) */}
          {/* Walking Troopers - Optimized performance */}
          <TrooperShape
            size={0.15}
            startTop={850}
            startLeft={900}
            endLeft={1100}
            duration={8000}
            delay={0}
          />
          <TrooperShape
            size={0.15}
            startTop={900}
            startLeft={950}
            endLeft={1050}
            duration={10000}
            delay={1000}
          />
          <TrooperShape
            size={0.15}
            startTop={850}
            startLeft={920}
            endLeft={1080}
            duration={9000}
            delay={2000}
          />
          <TrooperShape
            size={0.15}
            startTop={400}
            startLeft={900}
            endLeft={1100}
            duration={8000}
            delay={0}
          />
          <TrooperShape
            size={0.15}
            startTop={420}
            startLeft={950}
            endLeft={1050}
            duration={10000}
            delay={1000}
          />

          {/* Stake Button with Title - Move with Map */}
          <View style={styles.stakeContainer}>
            <Text style={styles.stakeTitle}> Stake </Text>
            <TouchableOpacity
              style={styles.stakeButtonOnMap}
              onPress={() => navigateWithOverlay("Stake")}
            >
              <Animated.Image
                source={{ uri: 'https://res.cloudinary.com/dyco3soqf/image/upload/v1764849858/stake1_awxo85.webp' }}
                style={styles.leftButtonImage}
                resizeMode="stretch"
              />
              <LottieView
                source={require("./HomeScreenBackground/Snow.json")}
                autoPlay
                loop
                style={styles.snowAnimation}
              />
            </TouchableOpacity>
          </View>

          {/* Attack Button with Title - Move with Map */}
          <Animated.View style={[styles.attackContainer, attackFloatingStyle]}>
            <Text style={styles.attackTitle}> Attack </Text>
            <TouchableOpacity
              style={styles.attackButtonOnMap}
              onPress={() => navigateWithOverlay("Attack")}
            >
              <Animated.Image
                source={{ uri: 'https://res.cloudinary.com/dyco3soqf/image/upload/v1764849859/Attack4_mrfimv.webp' }}
                style={styles.leftButtonImage}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </Animated.View>

          {/* Daily Reward Button with Title - Move with Map */}
          <Animated.View style={[styles.dailyRewardContainer, dailyRewardVibrateStyle]}>
            <Text style={styles.dailyRewardTitle}> Daily Reward </Text>
            <TouchableOpacity
              style={styles.dailyRewardButtonOnMap}
              onPress={() => navigateWithOverlay("DailyReward")}
            >
              <Animated.Image
                source={{ uri: 'https://res.cloudinary.com/dyco3soqf/image/upload/v1764849858/dailyreward2_tr2btj.webp' }}
                style={styles.rightButtonImage}
                resizeMode="contain"
              />
              <LottieView
                source={require("./HomeScreenBackground/Coin.json")}
                autoPlay
                loop
                style={styles.coinAnimation}
              />
            </TouchableOpacity>
          </Animated.View>

          {/* Mission Reward Button with Title - Move with Map */}
          <View style={styles.missionRewardContainer}>
            <Text style={styles.missionRewardTitle}> Mission Reward </Text>
            <TouchableOpacity
              style={styles.missionRewardButtonOnMap}
              onPress={() => navigateWithOverlay("MissionReward")}
              onLayout={(event) => {
                const { x, y } = event.nativeEvent.layout;
                buttonPositions.current.missionReward = { x, y };
                checkButtonVisibility();
              }}
            >
              <Animated.Image
                source={{ uri: 'https://res.cloudinary.com/dyco3soqf/image/upload/v1764849858/rewardmission_sazile.webp' }}
                style={styles.rightButtonImage}
                resizeMode="contain"
              />
              <LottieView
                source={require("./HomeScreenBackground/Charge Aura.json")}
                autoPlay
                loop
                style={styles.chargeAuraAnimation}
              />
            </TouchableOpacity>
          </View>

          {/* Leaderboard Button with Title - Move with Map */}
          <View style={styles.leaderboardContainer}>
            <Text style={styles.leaderboardTitle}>  Leaderboard  </Text>
            <TouchableOpacity
              style={styles.leaderboardButtonOnMap}
              onPress={() => navigateWithOverlay("Leaderboard")}
              onLayout={(event) => {
                const { x, y } = event.nativeEvent.layout;
                buttonPositions.current.leaderboard = { x, y };
                checkButtonVisibility();
              }}
            >
              <Animated.Image
                source={{ uri: 'https://res.cloudinary.com/dyco3soqf/image/upload/v1764849859/leaderboard1_xsyouu.webp' }}
                style={styles.leftButtonImage}
                resizeMode="stretch"
              />
            </TouchableOpacity>
          </View>
        </Animated.View>
      </GestureDetector>

      {/* Profile - Fixed Position (Don't move with map) */}
      <View style={styles.profileContainer}>
        <TouchableOpacity
          style={styles.profileImageButton}
          onPress={() => navigateWithOverlay("Profile")}
          disabled={isNavigating}
        >
          <Animated.Image
            source={{ uri: 'https://res.cloudinary.com/dyco3soqf/image/upload/v1764849858/profile_bpishp.webp' }}
            style={styles.profileButtonImage}
            resizeMode="contain"
          />
        </TouchableOpacity>
        
        {/* User Info Display - Right side of profile button */}
        {isAuthenticated && (
          <View style={styles.userInfoContainer}>
            <Text style={styles.usernameText} numberOfLines={1}>
              {profile.username}
            </Text>
            <Text style={styles.levelText}>
              Level {String(profile.level)}
            </Text>
            {profile.exp > 0 && (
              <Text style={styles.expText}>
                {String(profile.exp)} XP
              </Text>
            )}
          </View>
        )}
      </View>

      {/* Wallet Button - Top Right Corner */}
      <View style={styles.walletButtonContainer}>
        <View style={styles.walletCard} pointerEvents="auto">
          {!isAuthenticated ? (
            <TouchableOpacity
              onPress={() => {
                console.log("Connect wallet pressed");
                handleOpenWalletModal();
              }}
              activeOpacity={0.8}
              disabled={authLoading}
              style={{
                width: "100%",
                height: "100%",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              {authLoading ? (
                <View
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    justifyContent: "center",
                    alignItems: "center",
                    backgroundColor: "rgba(0,0,0,0.3)",
                  }}
                >
                  <ActivityIndicator color="#fff" size="small" />
                </View>
              ) : null}
              <Animated.Image
                source={{ uri: 'https://res.cloudinary.com/dyco3soqf/image/upload/v1764849858/ConnectWallet_ytaeqg.webp' }}
                style={styles.cardBackgroundImage}
                resizeMode="contain"
              />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => {
                console.log("Disconnect wallet pressed");
                handleDisconnect();
              }}
              activeOpacity={0.8}
              style={{
                width: "100%",
                height: "100%",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Animated.Image
                source={{ uri: 'https://res.cloudinary.com/dyco3soqf/image/upload/v1764849859/logout_button_epcmgt.webp' }}
                style={styles.cardBackgroundImage}
                resizeMode="contain"
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Dynamic Resource Bars - Optimized with memoization */}
      <View style={styles.barsContainer}>
        <ResourceBar {...healthBarProps} />
        <ResourceBar {...staminaBarProps} />
        
        {/* Combat Stats Display */}
        {/* {isAuthenticated && (
          <View style={{
            position: 'absolute',
            right: 200,
            top: -5,
            backgroundColor: 'rgba(0,0,0,0.8)',
            borderRadius: 8,
            padding: 6,
            minWidth: 100,
          }}>
            <Text style={{
              color: '#FFD700',
              fontSize: 10,
              fontWeight: 'bold',
              textAlign: 'center',
              marginBottom: 2,
            }}>
              Combat Stats
            </Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: '#FF6B6B', fontSize: 9 }}>
                ⚔️ {String(combatStats.attack)}
              </Text>
              <Text style={{ color: '#4ECDC4', fontSize: 9 }}>
                🛡️ {String(combatStats.defense)}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 1 }}>
              <Text style={{ color: '#95E1D3', fontSize: 9 }}>
                ⚡ {String(combatStats.speed)}
              </Text>
              <Text style={{ color: '#F38BA8', fontSize: 9 }}>
                🎯 {String(combatStats.critRate)}%
              </Text>
            </View>
            {performance.wins > 0 || performance.losses > 0 ? (
              <Text style={{
                color: '#FFFFFF',
                fontSize: 8,
                textAlign: 'center',
                marginTop: 2,
              }}>
                🏆 {String(performance.wins)}W/{String(performance.losses)}L
              </Text>
            ) : null}
          </View>
        )} */}
        
        {/* Loading indicator for resource bars */}
        {/* {userDataLoading && (
          <View style={{
            position: 'absolute',
            left: 10,
            top: 10,
            backgroundColor: 'rgba(0,0,0,0.7)',
            borderRadius: 10,
            padding: 5,
          }}>
            <ActivityIndicator size="small" color="#FFD700" />
          </View>
        )} */}
      </View>

      {/* Debug Info - Remove this after testing */}
      {/* {__DEV__ && (
        <View style={{
          position: 'absolute',
          top: 200,
          left: 10,
          backgroundColor: 'rgba(0,0,0,0.9)',
          padding: 10,
          borderRadius: 5,
          zIndex: 1000,
          minWidth: 200,
        }}>
          <Text style={{ color: 'yellow', fontSize: 12, fontWeight: 'bold' }}>
            🔍 USER DATA DEBUG
          </Text>
          <Text style={{ color: 'white', fontSize: 9 }}>
            👤 User: {String(profile.username)} (Lv.{String(profile.level)})
          </Text>
          <Text style={{ color: 'white', fontSize: 9 }}>
            ❤️ Health: {String(stats.currentHealth)}/{String(stats.maxHealth)} = {String(Math.round(healthPercentage))}%
          </Text>
          <Text style={{ color: 'white', fontSize: 9 }}>
            ⚡ Stamina: {String(stats.currentStamina)}/{String(stats.maxStamina)} = {String(Math.round(staminaPercentage))}%
          </Text>
          <Text style={{ 
            color: (healthPercentage >= 100 && staminaPercentage >= 100) ? 'orange' : 'lime', 
            fontSize: 9 
          }}>
            {(healthPercentage >= 100 && staminaPercentage >= 100) ? '⏸️ Auto-fetch PAUSED (100% recovered)' : '🔄 Auto-fetch ACTIVE (1min intervals)'}
          </Text>
          <Text style={{ color: 'cyan', fontSize: 9 }}>
            🔧 Using Battle API (same as AttackScreen)
          </Text>
          <Text style={{ color: 'white', fontSize: 9 }}>
            ⚔️ Attack: {String(combatStats.attack)} | 🛡️ Defense: {String(combatStats.defense)}
          </Text>
          <Text style={{ color: 'white', fontSize: 9 }}>
            🏆 W/L: {String(performance.wins)}/{String(performance.losses)}
          </Text>
          <Text style={{ color: 'white', fontSize: 9 }}>
            🔐 Auth: {isAuthenticated ? '✅ YES' : '❌ NO'}
          </Text>
          <Text style={{ color: 'white', fontSize: 9 }}>
            💳 Account: {session?.accountName?.slice(0, 12) || 'None'}
          </Text>
          <Text style={{ color: 'white', fontSize: 9 }}>
            📡 Loading: {userDataLoading ? '⏳ YES' : '✅ NO'}
          </Text>
          <Text style={{ color: 'white', fontSize: 9 }}>
            ❌ Error: {statsError || 'None'}
          </Text>
          <Text style={{ color: 'cyan', fontSize: 9 }}>
            Check console for [useUserStats] logs
          </Text>
          <TouchableOpacity
            onPress={() => {
              console.log('🔄 Manual refetch triggered');
              refetch();
            }}
            style={{
              backgroundColor: 'blue',
              padding: 5,
              borderRadius: 3,
              marginTop: 5,
            }}
          >
            <Text style={{ color: 'white', fontSize: 9 }}>
              🔄 Force Refresh Stats
            </Text>
          </TouchableOpacity>
        </View>
      )} */}

      {isNavigating && (
        <View style={styles.navigationOverlay}>
          <CloudCurtainLoader transparent />
        </View>
      )}

      {/* Wallet Connection Modal */}
      <WalletConnectionModal
        visible={showWalletModal}
        onClose={() => {
          if (authLoading) {
            // If authentication is in progress, cancel it
            cancelAuthentication();
          }
          setShowWalletModal(false);
        }}
        onConnectAnchor={handleAnchorConnect}
        isConnecting={authLoading}
      />

      {/* Disconnect Wallet Alert */}
      <AlertModal
        visible={showDisconnectAlert}
        type="info"
        title="Disconnect Wallet"
        message="Are you sure you want to disconnect your Anchor wallet?"
        onClose={confirmDisconnect}
        onDismiss={() => setShowDisconnectAlert(false)}
      />

      {/* Wallet Error Alert */}
      <AlertModal
        visible={!!walletError}
        type="error"
        title="Wallet Error"
        message={walletError || "An error occurred"}
        onClose={handleWalletErrorClose}
      />

      {/* General Error Alert */}
      <AlertModal
        visible={!!generalError}
        type="error"
        title={generalError?.title || "Error"}
        message={generalError?.message || "An unexpected error occurred"}
        onClose={handleGeneralErrorClose}
      />

      {/* Welcome Modal for New Users */}
      <WelcomeModal
        visible={showWelcomeModal}
        username={username}
        onClose={handleWelcomeModalClose}
      />
    </View>
  );
};

export default HomeScreen;