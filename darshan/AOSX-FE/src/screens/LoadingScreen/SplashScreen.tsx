import React, { useEffect, useRef } from 'react';
import { View, Image, Animated, Easing } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './styles/SplashScreen.styles';
import { CLOUDINARY_URLS } from '../../constants/cloudinary';

interface SplashScreenProps {
  onFinish: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Simple fade in and fade out
    Animated.sequence([
      // Fade in (0-1s)
      Animated.parallel([
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),

      // Hold (1-2s)
      Animated.delay(1000),

      // Fade out (2-3s)
      Animated.parallel([
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 1000,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 1000,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      onFinish();
    });
  }, []);

  const glowIntensity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 20],
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.container}>
        {/* Dark dramatic background */}
        <View style={styles.background} />

        {/* Main logo with glow */}
        <Animated.View
          style={[
            styles.logoContainer,
            {
              opacity: opacityAnim,
            },
          ]}
        >
          {/* Outer glow layers */}
          <Animated.View
            style={[
              styles.glowOuter,
              {
                shadowRadius: glowIntensity,
              },
            ]}
          />
          <Animated.View
            style={[
              styles.glowMid,
              {
                shadowRadius: glowIntensity,
              },
            ]}
          />

          {/* Logo image */}
          <Image
            source={{uri: CLOUDINARY_URLS.SPLASHSCREEN.ageOfSwordsLogo}}
            style={styles.logo}
            resizeMode="contain"
          />

          {/* Inner glow */}
          <Animated.View
            style={[
              styles.glowInner,
              {
                shadowRadius: glowIntensity,
              },
            ]}
          />
        </Animated.View>
      </View>
    </SafeAreaView>
  );
};

export default SplashScreen;
