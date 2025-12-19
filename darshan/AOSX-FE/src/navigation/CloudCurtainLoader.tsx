import React, { useEffect } from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { CLOUDINARY_URLS } from "../constants/cloudinary";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
// Match SplashScreen logo size: 40% of screen height
const LOGO_SIZE = SCREEN_HEIGHT * 0.4;

type CloudCurtainLoaderProps = {
  transparent?: boolean;
};

export const CloudCurtainLoader: React.FC<CloudCurtainLoaderProps> = ({
  transparent = false,
}) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  useEffect(() => {
    // Pulsing animation
    scale.value = withRepeat(
      withSequence(
        withTiming(1.1, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );

    opacity.value = withRepeat(
      withSequence(
        withTiming(0.7, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <View style={[styles.container, transparent && styles.transparent]}>
      <Animated.Image
        source={{
          uri: CLOUDINARY_URLS.LOADINGSCREEN.loadingLogo,
        }}
        style={[styles.logo, animatedStyle]}
        resizeMode="contain"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "transparent", // Always transparent
    justifyContent: "center",
    alignItems: "center",
  },
  transparent: {
    backgroundColor: "transparent",
  },
  logo: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
  },
});
