import React, { useEffect } from 'react';
import { View, Dimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface CloudProps {
  delay: number;
  top: number;
  duration: number;
  size?: number;
}

export const Cloud: React.FC<CloudProps> = React.memo(({ delay, top, duration, size = 1 }) => {
  const translateX = useSharedValue(-300 * size);
  const translateY = useSharedValue(0);

  useEffect(() => {
    setTimeout(() => {
      translateX.value = withRepeat(
        withTiming(SCREEN_WIDTH + 400 * size, { duration, easing: Easing.linear }),
        -1
      );
    }, delay);

    // Gentle vertical floating
    translateY.value = withRepeat(
      withTiming(8, { duration: 4000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, []);

  const cloudStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { translateY: translateY.value }],
  }));

  // Create fluffy cloud with multiple bumps
  const bumps = [
    { width: 50, height: 50, left: 0, bottom: 0 },
    { width: 70, height: 70, left: 35, bottom: 5 },
    { width: 80, height: 80, left: 80, bottom: 10 },
    { width: 70, height: 70, left: 135, bottom: 5 },
    { width: 50, height: 50, left: 180, bottom: 0 },
    { width: 60, height: 60, left: 60, bottom: -5 },
    { width: 65, height: 65, left: 110, bottom: -3 },
  ];

  return (
    <Animated.View
      style={[
        { position: 'absolute', top, left: -300 * size, zIndex: 0 },
        cloudStyle,
      ]}
    >
      <View style={{ width: 230 * size, height: 90 * size, position: 'relative' }}>
        {/* Bottom shadow layer */}
        {bumps.map((bump, index) => (
          <View
            key={`shadow-${index}`}
            style={{
              position: 'absolute',
              width: bump.width * size,
              height: bump.height * size,
              left: bump.left * size,
              bottom: bump.bottom * size - 5,
              backgroundColor: 'rgba(200, 230, 255, 0.4)',
              borderRadius: (bump.width / 2) * size,
            }}
          />
        ))}
        {/* Main white cloud bumps */}
        {bumps.map((bump, index) => (
          <View
            key={`cloud-${index}`}
            style={{
              position: 'absolute',
              width: bump.width * size,
              height: bump.height * size,
              left: bump.left * size,
              bottom: bump.bottom * size,
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              borderRadius: (bump.width / 2) * size,
            }}
          />
        ))}
      </View>
    </Animated.View>
  );
});
