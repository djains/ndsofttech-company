/**
 * ANIMATED RECORD FRAME COMPONENT
 * 
 * Renders each player row in the scrollable list (rank 4+).
 * Features entrance animation and press interaction.
 * 
 * Animations:
 * - Entrance: Fade in + slide up (staggered by index)
 * - Press: Scale up on touch for feedback
 * 
 * Performance:
 * - Memoized to prevent unnecessary re-renders
 * - Uses native driver for smooth 60fps animations
 * - Staggered entrance (30ms delay per item, max 300ms)
 */

import React, { useEffect, useRef, useCallback } from 'react';
import { View, Text, ImageBackground, Animated, TouchableOpacity } from 'react-native';
import { AnimatedRecordFrameProps } from '../../../types/leaderboard';
import { LEADERBOARD_ASSETS } from '../../../services/leaderboardAssets';
import { styles } from '../../../styles/leaderboard.styles';

const AnimatedRecordFrame = React.memo<AnimatedRecordFrameProps>(
  ({ index, player, rank, category }) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(50)).current;
    const scaleAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
      let isMounted = true;
      // Stagger animation: 30ms per item, max 300ms delay
      const delay = Math.min(index * 50, 300);

      // Start entrance animation after delay
      const timer = setTimeout(() => {
        if (!isMounted) return;

        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
            isInteraction: false,
          }),
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
            isInteraction: false,
          }),
        ]).start();
      }, delay);

      return () => {
        isMounted = false;
        clearTimeout(timer);
      };
    }, [index, fadeAnim, slideAnim]);

    const handlePressIn = useCallback(() => {
      Animated.spring(scaleAnim, {
        toValue: 1.08,
        tension: 80,
        friction: 5,
        useNativeDriver: true,
      }).start();
    }, [scaleAnim]);

    const handlePressOut = useCallback(() => {
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 80,
        friction: 5,
        useNativeDriver: true,
      }).start();
    }, [scaleAnim]);

    const getValue = useCallback(() => {
      if (category === 'COINS') return player.totalTokens;
      if (category === 'STAKES') return player.totalStakedAmount;
      return player.totalNFTs;
    }, [category, player]);

    return (
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        delayPressIn={0}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        accessible
        accessibilityRole="button"
        accessibilityLabel={`Rank ${rank}, ${player.name}, ${getValue()} points`}
      >
        <Animated.View
          style={[
            styles.recordWrapper,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
            },
          ]}
        >
          <ImageBackground
            source={{ uri: LEADERBOARD_ASSETS.CLOUDINARY.LEADERBOARD.RECORD_FRAME }}
            style={styles.recordFrame}
            resizeMode="contain"
          >
            <View style={styles.recordContent}>
              <Text style={styles.recordRank}>#{rank}</Text>
              <Text style={player.isCurrentUser ? styles.recordNameHighlighted : styles.recordName} numberOfLines={1}>
                {player.name}
              </Text>
              <Text style={styles.recordScore}>{getValue()}</Text>
            </View>
          </ImageBackground>
        </Animated.View>
      </TouchableOpacity>
    );
  }
);

AnimatedRecordFrame.displayName = 'AnimatedRecordFrame';

export default AnimatedRecordFrame;
