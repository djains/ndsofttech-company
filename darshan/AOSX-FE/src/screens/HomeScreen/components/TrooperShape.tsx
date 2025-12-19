import React, { useEffect, memo, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';

// Medieval Warrior Parts (Clash of Clans Inspired)
const warriorParts = [
  // === HEAD ===
  { type: 'circle', width: 70, height: 70, left: 65, bottom: 130, color: '#D2A679', zIndex: 10 }, // Face
  { type: 'rect', width: 90, height: 40, left: 55, bottom: 160, color: '#6E4B3A', zIndex: 11, borderRadius: 20 }, // Helmet
  { type: 'rect', width: 10, height: 30, left: 90, bottom: 190, color: '#A92F41', zIndex: 12, borderRadius: 5 }, // Helmet Plume
  { type: 'rect', width: 15, height: 5, left: 80, bottom: 150, color: '#000', zIndex: 13, borderRadius: 2 }, // Eyebrow Left
  { type: 'rect', width: 15, height: 5, left: 105, bottom: 150, color: '#000', zIndex: 13, borderRadius: 2 }, // Eyebrow Right
  { type: 'circle', width: 8, height: 8, left: 83, bottom: 140, color: '#000', zIndex: 14 }, // Eye Left
  { type: 'circle', width: 8, height: 8, left: 108, bottom: 140, color: '#000', zIndex: 14 }, // Eye Right
  
  // === BEARD ===
  { type: 'rect', width: 50, height: 25, left: 75, bottom: 115, color: '#4E342E', zIndex: 9, borderRadius: 15 },

  // === BODY ARMOR ===
  { type: 'rect', width: 80, height: 90, left: 60, bottom: 45, color: '#8D6E63', zIndex: 5, borderRadius: 10 },
  { type: 'rect', width: 70, height: 60, left: 65, bottom: 60, color: '#5D4037', zIndex: 6, borderRadius: 5 }, // Center armor plate
  { type: 'rect', width: 20, height: 40, left: 50, bottom: 80, color: '#5D4037', zIndex: 7, borderRadius: 10 }, // Left shoulder
  { type: 'rect', width: 20, height: 40, left: 130, bottom: 80, color: '#5D4037', zIndex: 7, borderRadius: 10 }, // Right shoulder

  // === BELT ===
  { type: 'rect', width: 90, height: 10, left: 55, bottom: 45, color: '#3E2723', zIndex: 9, borderRadius: 5 },

  // === ARMS ===
  { type: 'circle', width: 30, height: 30, left: 50, bottom: 85, color: '#D2A679', zIndex: 7 },
  { type: 'circle', width: 30, height: 30, left: 120, bottom: 85, color: '#D2A679', zIndex: 7 },

  // === LEGS ===
  { type: 'rect', width: 35, height: 55, left: 65, bottom: 0, color: '#4A352D', zIndex: 5, borderRadius: 5 },
  { type: 'rect', width: 35, height: 55, left: 100, bottom: 0, color: '#4A352D', zIndex: 5, borderRadius: 5 },
  { type: 'rect', width: 45, height: 10, left: 60, bottom: 0, color: '#3E2723', zIndex: 6, borderRadius: 2 },
  { type: 'rect', width: 45, height: 10, left: 95, bottom: 0, color: '#3E2723', zIndex: 6, borderRadius: 2 },
];

interface TrooperShapeProps {
  size?: number;
  startTop: number;
  startLeft: number;
  endLeft: number;
  duration?: number;
  delay?: number;
}

export const TrooperShape: React.FC<TrooperShapeProps> = memo(({
  size = 1,
  startTop = 0,
  startLeft = 0,
  endLeft = 0,
  duration = 8000,
  delay = 0,
}) => {
  const walkX = useSharedValue(startLeft);
  const bobY = useSharedValue(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      walkX.value = withRepeat(
        withTiming(endLeft, { duration, easing: Easing.linear }),
        -1,
        true
      );
    }, delay);

    bobY.value = withRepeat(
      withTiming(-5, { duration: 400, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );

    return () => clearTimeout(timer);
  }, [delay, duration, endLeft, startLeft]);

  const walkStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: walkX.value }, { translateY: bobY.value }],
  }));

  // Memoize styles to prevent recalculation on every render
  const scaledStyles = useMemo(() => ({
    sword: {
      position: 'absolute' as const,
      width: 10 * size,
      height: 60 * size,
      backgroundColor: '#B0BEC5',
      left: 135 * size,
      bottom: 55 * size,
      transform: [{ rotate: '-25deg' }],
      zIndex: 12,
      borderRadius: 3 * size,
    },
    swordHandle: {
      position: 'absolute' as const,
      width: 15 * size,
      height: 10 * size,
      backgroundColor: '#4E342E',
      left: 130 * size,
      bottom: 50 * size,
      transform: [{ rotate: '-25deg' }],
      zIndex: 13,
      borderRadius: 4 * size,
    },
    shield: {
      position: 'absolute' as const,
      width: 45 * size,
      height: 60 * size,
      backgroundColor: '#795548',
      left: 40 * size,
      bottom: 50 * size,
      borderRadius: 25 * size,
      zIndex: 11,
    },
    container: {
      width: 180 * size,
      height: 200 * size,
      position: 'relative' as const,
    },
  }), [size]);

  // Memoize body parts rendering
  const bodyParts = useMemo(() => {
    return warriorParts.map((part, index) => {
      const partBorderRadius =
        part.type === 'circle'
          ? (Math.min(part.width, part.height) / 2) * size
          : (part.borderRadius || 0) * size;

      return (
        <View
          key={`warrior-part-${index}`}
          style={{
            position: 'absolute',
            width: part.width * size,
            height: part.height * size,
            left: part.left * size,
            bottom: part.bottom * size,
            backgroundColor: part.color,
            borderRadius: partBorderRadius,
            zIndex: part.zIndex,
          }}
        />
      );
    });
  }, [size]);

  return (
    <Animated.View
      style={[baseStyles.wrapper, { top: startTop }, walkStyle]}
    >
      <View style={scaledStyles.container}>
        <View style={scaledStyles.shield} />
        <View style={scaledStyles.sword} />
        <View style={scaledStyles.swordHandle} />
        {bodyParts}
      </View>
    </Animated.View>
  );
});

// Static styles that don't change
const baseStyles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    zIndex: 8,
  },
});
