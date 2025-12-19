/**
 * LEADERBOARD SCREEN - Main Component
 * 
 * This is the main orchestrator for the leaderboard feature.
 * It manages state, coordinates child components, and handles user interactions.
 * 
 * Structure:
 * - Header: Title + Back Button
 * - Category Tabs: COINS, STAKES, NFT's selector
 * - Podium: Top 3 winners display
 * - List: Scrollable list of remaining players (rank 4+)
 * 
 * Key Features:
 * - Category switching with animations
 * - Optimized FlatList for smooth scrolling
 * - Memoized components for performance
 * - Accessibility support
 */

import React, { useState, useCallback, useRef } from 'react';
import { View, Image, ImageBackground, FlatList, TouchableOpacity, Animated, Text, ActivityIndicator } from 'react-native';
import LottieView from 'lottie-react-native';
import { useNavigation } from '../../navigation/useNavigation';
import { Category, PlayerData } from '../../types/leaderboard';
import { useLeaderboardData } from '../../hooks/useLeaderboardData';
import { LEADERBOARD_ASSETS } from '../../services/leaderboardAssets';
import { styles } from '../../styles/leaderboard.styles';
import PodiumItem from './components/PodiumItem';
import AnimatedRecordFrame from './components/AnimatedRecordFrame';
import CategoryTabs from './components/CategoryTabs';
import { useAuth } from '../WaxWallet/context/AuthContext';
import fallingFeathers from '../../assets/animations/leaderboard/fallingFeathers.json';

/**
 * Placeholder player data for empty podium slots
 * Used when there are fewer than 3 players in a category
 */
const placeholderPlayer: PlayerData = {
  name: '---',
  walletId: 'placeholder',
  totalTokens: 0,
  totalStakedAmount: 0,
  totalNFTs: 0,
  isCurrentUser: false,
};

const LeaderboardScreen = () => {
  // Navigation hook for screen transitions
  const { navigate } = useNavigation();
  
  // Auth context to get current user's wallet ID
  const { session, isAuthenticated } = useAuth();
  
  // Get current user's wallet ID only if authenticated
  const currentUserWalletId = isAuthenticated && session ? session.accountName : undefined;
  
  /**
   * STATE MANAGEMENT
   */
  // Currently selected category (COINS, STAKES, or NFT's)
  const [selectedCategory, setSelectedCategory] = useState<Category>('STAKES');
  
  // Animation key - increments on category change to trigger re-animations
  const [animationKey, setAnimationKey] = useState(0);

  /**
   * BACK BUTTON ANIMATION
   * Scale and opacity animation for press feedback
   */
  const backButtonScale = useRef(new Animated.Value(1)).current;
  const backButtonOpacity = useRef(new Animated.Value(1)).current;

  /**
   * DATA HOOK
   * Fetches and processes player data from backend API
   */
  const { topThree, restPlayers, getValue, isLoading, error } = useLeaderboardData(selectedCategory, currentUserWalletId);

  /**
   * EVENT HANDLERS
   * All handlers are memoized with useCallback for performance
   */
  
  /**
   * Handle category tab selection
   * - Updates selected category
   * - Increments animation key to trigger re-animations
   * - Ignores if same category is clicked
   */
  const handleCategoryChange = useCallback(
    (category: Category) => {
      if (category === selectedCategory) return; // Prevent unnecessary updates
      setSelectedCategory(category);
      setAnimationKey((prev) => prev + 1); // Trigger animations
    },
    [selectedCategory]
  );

  /**
   * Navigate back to home screen
   */
  const handleNavigateHome = useCallback(() => {
    navigate('Home');
  }, [navigate]);

  /**
   * Handle back button press in - scale down and fade for pressed effect
   */
  const handleBackButtonPressIn = useCallback(() => {
    Animated.parallel([
      Animated.spring(backButtonScale, {
        toValue: 0.85,
        tension: 300,
        friction: 10,
        useNativeDriver: true,
      }),
      Animated.timing(backButtonOpacity, {
        toValue: 0.6,
        duration: 50,
        useNativeDriver: true,
      }),
    ]).start();
  }, [backButtonScale, backButtonOpacity]);

  /**
   * Handle back button press out - scale and fade back to normal
   */
  const handleBackButtonPressOut = useCallback(() => {
    Animated.parallel([
      Animated.spring(backButtonScale, {
        toValue: 1,
        tension: 300,
        friction: 10,
        useNativeDriver: true,
      }),
      Animated.timing(backButtonOpacity, {
        toValue: 1,
        duration: 80,
        useNativeDriver: true,
      }),
    ]).start();
  }, [backButtonScale, backButtonOpacity]);

  /**
   * FLATLIST OPTIMIZATION FUNCTIONS
   * These improve FlatList performance for smooth scrolling
   */
  
  /**
   * Render function for each list item
   * Memoized to prevent unnecessary re-renders
   */
  const renderRecordItem = useCallback(
    ({ item, index }: { item: PlayerData; index: number }) => (
      <AnimatedRecordFrame
        index={index}
        player={item}
        rank={index + 4} // Rank starts at 4 (after top 3)
        category={selectedCategory}
      />
    ),
    [selectedCategory]
  );

  /**
   * Generate unique key for each list item
   * Includes category and animationKey to force re-render on category change
   */
  const keyExtractor = useCallback(
    (item: PlayerData, index: number) =>
      `${selectedCategory}-${animationKey}-${item.walletId}-${index}`,
    [selectedCategory, animationKey]
  );

  /**
   * Pre-calculate item layout for FlatList optimization
   * Improves scroll performance by avoiding layout calculations
   * 
   * Note: Change length value if you modify record height in styles
   */
  const getItemLayout = useCallback(
    (_data: any, index: number) => ({
      length: 80, // Height of each record (must match actual height)
      offset: 80 * index, // Position in list
      index,
    }),
    []
  );

  /**
   * RENDER
   * Main UI structure with nested components
   * 
   * Background Features:
   * - Three falling feather animations (left, right, center)
   * - Different speeds for varied visual effect
   * - Smaller size and reduced opacity for subtle ambiance
   */
  return (
    <ImageBackground
      source={{ uri: LEADERBOARD_ASSETS.CLOUDINARY.LEADERBOARD.BG }}
      style={styles.background}
      resizeMode="cover"
    >
      {/* Falling Feathers Background Animation - Left Side (Slow) */}
      <LottieView
        source={fallingFeathers}
        autoPlay
        loop
        style={styles.fallingFeathersLeft}
        resizeMode="cover"
        speed={0.3} // Much slower for gentle effect
      />
      
      {/* Falling Feathers Background Animation - Right Side (Slower) */}
      <LottieView
        source={fallingFeathers}
        autoPlay
        loop
        style={styles.fallingFeathersRight}
        resizeMode="cover"
        speed={0.25} // Even slower for variation
      />
      
      {/* Falling Feathers Background Animation - Center (Slowest) */}
      <LottieView
        source={fallingFeathers}
        autoPlay
        loop
        style={styles.fallingFeathersCenter}
        resizeMode="cover"
        speed={0.2} // Slowest for subtle background effect
      />
      
      <View style={styles.mainContainer}>
        {/* HEADER SECTION - Title and Back Button */}
        <View style={styles.titleContainer}>
          {/* Back Button - Navigate to Home with Press Animation */}
          <TouchableOpacity
            onPress={handleNavigateHome}
            onPressIn={handleBackButtonPressIn}
            onPressOut={handleBackButtonPressOut}
            activeOpacity={1} // Disable default opacity (using scale instead)
            hitSlop={{ top: 30, bottom: 30, left: 30, right: 30 }} // Larger touch area
            style={styles.backButtonTouchable}
            accessible
            accessibilityRole="button"
            accessibilityLabel="Go back to home"
          >
            <Animated.Image
              source={{ uri: LEADERBOARD_ASSETS.CLOUDINARY.LEADERBOARD.XBUTTON }}
              style={[
                styles.backButton,
                {
                  transform: [{ scale: backButtonScale }],
                  opacity: backButtonOpacity,
                },
              ]}
              resizeMode="contain"
            />
          </TouchableOpacity>
          
          {/* Main Title Image */}
          <Image
            source={{ uri: LEADERBOARD_ASSETS.CLOUDINARY.LEADERBOARD.MAIN_TITLE }}
            style={styles.mainTitle}
            resizeMode="contain"
          />
        </View>

        {/* MAIN CONTENT - Table Frame Background */}
        <ImageBackground
          source={{ uri: LEADERBOARD_ASSETS.CLOUDINARY.LEADERBOARD.TABLE_FRAME }}
          style={styles.contentContainer}
          resizeMode="stretch"
        >
          {/* CATEGORY TABS - Switch between COINS, STAKES, NFT's */}
          <CategoryTabs
            selectedCategory={selectedCategory}
            onChangeCategory={handleCategoryChange}
          />

          {/* LOADING STATE */}
          {isLoading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#FFD700" />
              <Text style={styles.loadingText}>Loading leaderboard...</Text>
            </View>
          )}

          {/* ERROR STATE */}
          {error && !isLoading && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>Failed to load leaderboard</Text>
              <Text style={styles.errorSubText}>{error}</Text>
            </View>
          )}

          {/* CONTENT SECTION - Split into Podium (left) and List (right) */}
          {!isLoading && !error && (
          <View style={styles.mainContentSection}>
            {/* LEFT SIDE - PODIUM (Top 3 Winners) */}
            <View style={styles.podiumSection}>
              <View style={styles.podiumRow}>
                {/* 2nd Place - Left position */}
                <PodiumItem
                  player={topThree[1] ?? placeholderPlayer} // Fallback if no 2nd place
                  rank={2}
                  getValue={getValue}
                  lottieSource={LEADERBOARD_ASSETS.LOTTIE.RANK3}
                  imageSource={{ uri: LEADERBOARD_ASSETS.CLOUDINARY.LEADERBOARD.SECOND }}
                  imageStyle={styles.podiumFrame2nd}
                  animationKey={animationKey}
                  category={selectedCategory}
                />
                
                {/* 1st Place - Center position (tallest, gold styling) */}
                <PodiumItem
                  player={topThree[0] ?? placeholderPlayer}
                  rank={1}
                  getValue={getValue}
                  isGold // Special styling for winner
                  lottieSource={LEADERBOARD_ASSETS.LOTTIE.RANK1}
                  imageSource={{ uri: LEADERBOARD_ASSETS.CLOUDINARY.LEADERBOARD.FIRST }}
                  imageStyle={styles.podiumFrame1st}
                  animationKey={animationKey}
                  category={selectedCategory}
                />
                
                {/* 3rd Place - Right position */}
                <PodiumItem
                  player={topThree[2] ?? placeholderPlayer}
                  rank={3}
                  getValue={getValue}
                  lottieSource={LEADERBOARD_ASSETS.LOTTIE.RANK3}
                  imageSource={{ uri: LEADERBOARD_ASSETS.CLOUDINARY.LEADERBOARD.THIRD }}
                  imageStyle={styles.podiumFrame3rd}
                  animationKey={animationKey}
                  category={selectedCategory}
                />
              </View>
            </View>

            {/* RIGHT SIDE - SCROLLABLE LIST (Rank 4+) OR EMPTY STATE MESSAGE */}
            <View style={styles.rightSection}>
              <View style={styles.tableFrame}>
                {restPlayers.length > 0 ? (
                  // Show scrollable list when there are 4+ players
                  <FlatList
                    data={restPlayers}
                    renderItem={renderRecordItem}
                    keyExtractor={keyExtractor}
                    getItemLayout={getItemLayout}
                    style={styles.scrollView}
                    
                    // PERFORMANCE OPTIMIZATIONS 
                    showsVerticalScrollIndicator={false}
                    bounces={true}
                    decelerationRate="fast"
                    removeClippedSubviews={true} // Unmount off-screen items
                    maxToRenderPerBatch={10} // Render 10 items per batch
                    updateCellsBatchingPeriod={50} // Update every 50ms
                    initialNumToRender={10} // Render 10 items initially
                    windowSize={10} // Keep 10 items in memory
                    
                    contentContainerStyle={styles.recordsContainer}
                  />
                ) : (
                  // Show inspirational message when there are fewer than 4 players
                  <View style={styles.emptyStateContainer}>
                    <Text style={styles.emptyStateMessage}>
                      Every battle you win brings you closer to the throne of champions.
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </View>
          )}
        </ImageBackground>
      </View>
    </ImageBackground>
  );
};

// Export with React.memo for performance (prevents unnecessary re-renders)
export default React.memo(LeaderboardScreen);
