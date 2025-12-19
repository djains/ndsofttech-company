/**
 * ANIMATED PODIUM IMAGE COMPONENT
 * 
 * Handles the floating/scaling animation for podium winner images.
 * Creates a subtle breathing effect with scale and vertical movement.
 * 
 * Animations:
 * - Scale: Gently grows and shrinks (1.0 → 1.05 → 1.0)
 * - Bounce: Floats up and down (-8px → 0px → -8px)
 * - Gold winners get enhanced animation
 * 
 * Performance:
 * - Uses native driver for 60fps animations
 * - Properly cleans up on unmount
 */

import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import { AnimatedPodiumImageProps } from '../../../types/leaderboard';

const AnimatedPodiumImage = React.memo<AnimatedPodiumImageProps>(
  ({ source, style, isGold }) => {
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const bounceAnim = useRef(new Animated.Value(0)).current;
    const scaleAnimationRef = useRef<Animated.CompositeAnimation | null>(null);
    const bounceAnimationRef = useRef<Animated.CompositeAnimation | null>(null);

    useEffect(() => {
      let isMounted = true;

      // Small delay before starting animations to avoid blocking initial render
      const timer = setTimeout(() => {
        if (!isMounted) return;

        // Scale animation - gentle breathing effect
        const scaleAnimation = Animated.loop(
          Animated.sequence([
            Animated.timing(scaleAnim, {
              toValue: isGold ? 1.05 : 1.03, // Gold gets bigger scale
              duration: 2000,
              useNativeDriver: true,
              isInteraction: false,
            }),
            Animated.timing(scaleAnim, {
              toValue: 1,
              duration: 3000,
              useNativeDriver: true,
              isInteraction: false,
            }),
          ])
        );

        // Bounce animation - floating effect
        const bounceAnimation = Animated.loop(
          Animated.sequence([
            Animated.timing(bounceAnim, {
              toValue: isGold ? -8 : -6, // Gold floats higher
              duration:1090, // Slightly faster for gold
              useNativeDriver: true,
              isInteraction: false,
            }),
            Animated.timing(bounceAnim, {
              toValue: 0,
              duration: 1000,
              useNativeDriver: true,
              isInteraction: false,
            }),
          ])
        );

        // Store references for cleanup
        scaleAnimationRef.current = scaleAnimation;
        bounceAnimationRef.current = bounceAnimation;

        // Start both animations
        scaleAnimation.start();
        bounceAnimation.start();
      },1500); // 100ms delay to avoid blocking UI

      // Cleanup function
      return () => {
        isMounted = false;
        clearTimeout(timer);
        scaleAnimationRef.current?.stop();
        bounceAnimationRef.current?.stop();
      };
    }, [isGold, scaleAnim, bounceAnim]);

    return (
      <Animated.Image
        source={source}
        style={[
          style,
          {
            transform: [{ scale: scaleAnim }, { translateY: bounceAnim }],
          },
        ]}
        resizeMode="contain"
      />
    );
  }
);

AnimatedPodiumImage.displayName = 'AnimatedPodiumImage';

export default AnimatedPodiumImage;
