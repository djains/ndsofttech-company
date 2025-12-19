import React from 'react';
import { View, Text } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { styles } from '../HomeScreen.styles';

interface ResourceBarProps {
  type: 'health' | 'stamina';
  percentage: number;
  backgroundImageUri: string;
  currentValue: number;
  maxValue: number;
}

export const ResourceBar: React.FC<ResourceBarProps> = React.memo(({
  type,
  percentage,
  backgroundImageUri,
  currentValue,
  maxValue,
}) => {
  // Animate the bar fill width
  const animatedBarStyle = useAnimatedStyle(() => {
    return {
      width: withSpring(`${Math.max(0, Math.min(100, percentage))}%`, {
        damping: 15,
        stiffness: 100,
      }),
    };
  });

  const fillStyle = type === 'health' ? styles.healthBarFill : styles.staminaBarFill;

  return (
    <View style={styles.barWrapper}>
      <Animated.Image
        source={{ uri: backgroundImageUri }}
        style={styles.barBackgroundImage}
        resizeMode="contain"
      />
      <View style={styles.barContent}>
        <Animated.View style={[styles.barFill, fillStyle, animatedBarStyle]} />
      </View>
      
      {/* Value Text Overlay */}
      <View style={styles.barTextOverlay}>
        <Text style={styles.barValueText}>
          {Math.round(currentValue)}/{Math.round(maxValue)}
        </Text>
      </View>
    </View>
  );
});