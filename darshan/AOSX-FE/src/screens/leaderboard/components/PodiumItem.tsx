/**
 * PODIUM ITEM COMPONENT
 * 
 * Displays one of the top 3 winners on the podium.
 * Includes entrance animation, Lottie background, and player info.
 * 
 * Features:
 * - Staggered entrance animation (3rd → 2nd → 1st for drama)
 * - Category-specific animations (STAKES, COINS, NFT's)
 * - Special gold styling for 1st place
 * - Lottie animation background
 * - Floating podium image
 * - Player info card (name, score, rank)
 * 
 * Animation timing:
 * - 1st place: 300ms delay (appears last)
 * - 2nd place: 150ms delay
 * - 3rd place: 225ms delay
 * 
 * Animation styles by category:
 * - STAKES: Default fade + scale + slide (original)
 * - COINS: Rotate (clockwise) + zoom + glow (digital reveal effect)
 * - NFT's: Rotate (counter-clockwise) + zoom + glow (digital reveal effect)
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, Animated } from 'react-native';
import LottieView from 'lottie-react-native';
import { PodiumItemProps } from '../../../types/leaderboard';
import { styles } from '../../../styles/leaderboard.styles';
import AnimatedPodiumImage from './AnimatedPodiumImage';

const PodiumItem = React.memo<PodiumItemProps>(
  ({ player, rank, getValue, isGold, lottieSource, imageSource, imageStyle, animationKey, category }) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.5)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    
    // Additional animations for COINS category
    const spinAnim = useRef(new Animated.Value(0)).current;
    const bounceAnim = useRef(new Animated.Value(-50)).current;
    
    // Additional animations for NFT's category
    const rotateAnim = useRef(new Animated.Value(0)).current;
    const zoomAnim = useRef(new Animated.Value(0.3)).current;
    const glowAnim = useRef(new Animated.Value(0)).current;
    
    const lottieRef = useRef<any>(null);
    const animationInProgress = useRef(false);

    useEffect(() => {
      // Prevent multiple simultaneous animations
      if (animationInProgress.current) return;

      let isMounted = true;
      animationInProgress.current = true;

      // Reset animation values on category change
      if (animationKey > 0) {
        fadeAnim.setValue(0);
        scaleAnim.setValue(0.5);
        slideAnim.setValue(30);
        spinAnim.setValue(0);
        bounceAnim.setValue(-50);
        rotateAnim.setValue(0);
        zoomAnim.setValue(0.3);
        glowAnim.setValue(0);
      }

      // Stagger timing for dramatic effect (1st place appears last)
      const delay = rank === 1 ? 300 : rank === 2 ? 150 : 225;

      // Start entrance animation after delay
      const timer = setTimeout(() => {
        if (!isMounted) return;

        // Reset and play Lottie background animation
        if (lottieRef.current) {
          lottieRef.current.reset();
          lottieRef.current.play();
        }

        // Choose animation based on category
        if (category === 'COINS') {
          // COINS ANIMATION: Digital reveal with rotate (clockwise) + zoom + glow (slower)
          Animated.parallel([
            Animated.timing(fadeAnim, {
              toValue: 1,
              duration: 700,
              useNativeDriver: true,
              isInteraction: false,
            }),
            Animated.spring(rotateAnim, {
              toValue: 1,
              tension: 30,
              friction: 10,
              useNativeDriver: true,
              isInteraction: false,
            }),
            Animated.spring(zoomAnim, {
              toValue: 1,
              tension: 35,
              friction: 9,
              useNativeDriver: true,
              isInteraction: false,
            }),
            Animated.sequence([
              Animated.timing(glowAnim, {
                toValue: 1,
                duration: 450,
                useNativeDriver: true,
                isInteraction: false,
              }),
              Animated.timing(glowAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
                isInteraction: false,
              }),
            ]),
          ]).start(() => {
            if (isMounted) {
              animationInProgress.current = false;
            }
          });
        } else if (category === "NFT's") {
          // NFT's ANIMATION: Digital reveal with rotate + zoom + glow (slower)
          Animated.parallel([
            Animated.timing(fadeAnim, {
              toValue: 1,
              duration: 700,
              useNativeDriver: true,
              isInteraction: false,
            }),
            Animated.spring(rotateAnim, {
              toValue: 1,
              tension: 30,
              friction: 10,
              useNativeDriver: true,
              isInteraction: false,
            }),
            Animated.spring(zoomAnim, {
              toValue: 1,
              tension: 35,
              friction: 9,
              useNativeDriver: true,
              isInteraction: false,
            }),
            Animated.sequence([
              Animated.timing(glowAnim, {
                toValue: 1,
                duration: 450,
                useNativeDriver: true,
                isInteraction: false,
              }),
              Animated.timing(glowAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
                isInteraction: false,
              }),
            ]),
          ]).start(() => {
            if (isMounted) {
              animationInProgress.current = false;
            }
          });
        } else {
          // STAKES ANIMATION (DEFAULT): Original fade + scale + slide
          Animated.parallel([
            Animated.timing(fadeAnim, {
              toValue: 1,
              duration: 300,
              useNativeDriver: true,
              isInteraction: false,
            }),
            Animated.timing(scaleAnim, {
              toValue: 1,
              duration: 300,
              useNativeDriver: true,
              isInteraction: false,
            }),
            Animated.timing(slideAnim, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
              isInteraction: false,
            }),
          ]).start(() => {
            if (isMounted) {
              animationInProgress.current = false;
            }
          });
        }
      }, delay);

      return () => {
        isMounted = false;
        clearTimeout(timer);
        animationInProgress.current = false;
      };
    }, [animationKey, rank, category, fadeAnim, scaleAnim, slideAnim, spinAnim, bounceAnim, rotateAnim, zoomAnim, glowAnim]);

    // Don't render if no player data
    if (!player) return null;

    // Calculate transform based on category
    const getTransform = () => {
      if (category === 'COINS') {
        // COINS digital reveal: rotate clockwise (opposite of NFT's) + zoom
        const rotate = rotateAnim.interpolate({
          inputRange: [0, 1],
          outputRange: ['-180deg', '0deg'], // Clockwise rotation (opposite direction)
        });
        return [
          { scale: zoomAnim },
          { rotateZ: rotate },
        ];
      } else if (category === "NFT's") {
        // NFT digital reveal: rotate counter-clockwise + zoom
        const rotate = rotateAnim.interpolate({
          inputRange: [0, 1],
          outputRange: ['180deg', '0deg'], // Counter-clockwise rotation
        });
        return [
          { scale: zoomAnim },
          { rotateZ: rotate },
        ];
      } else {
        // STAKES default: scale + slide
        return [
          { scale: scaleAnim },
          { translateY: slideAnim },
        ];
      }
    };

    return (
      <Animated.View
        style={[
          styles.podiumItem,
          {
            opacity: fadeAnim,
            transform: getTransform(),
          },
        ]}
      >
        <View style={styles.podiumContainer}>
          <LottieView
            ref={lottieRef}
            source={lottieSource}
            autoPlay={false}
            loop={true}
            style={isGold ? styles.lottieBackgroundGold : styles.lottieBackground}
          />
          <AnimatedPodiumImage source={imageSource} style={imageStyle} isGold={isGold} />
        </View>
        <View style={isGold ? styles.podiumInfoCardGold : styles.podiumInfoCard}>
          <Text style={
            isGold 
              ? styles.podiumNameGold 
              : (player.isCurrentUser ? styles.podiumNameHighlighted : styles.podiumName)
          } numberOfLines={1}>
            {player.name}
          </Text>
          <View style={isGold ? styles.podiumScoreCardGold : styles.podiumScoreCard}>
            <Text style={isGold ? styles.podiumScoreGold : styles.podiumScore}>
              {getValue(player)}
            </Text>
          </View>
          <Text style={isGold ? styles.podiumRankTextGold : styles.podiumRankText}>
            #{rank}
          </Text>
        </View>
      </Animated.View>
    );
  }
);

PodiumItem.displayName = 'PodiumItem';

export default PodiumItem;
