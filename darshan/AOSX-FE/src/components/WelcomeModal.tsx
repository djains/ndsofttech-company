import React, { useEffect, useRef } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Platform,
  Image,
  Animated,
  Easing,
  Dimensions,
} from "react-native";
import { BlurView } from "@react-native-community/blur";
import LinearGradient from "react-native-linear-gradient";
import { CLOUDINARY_URLS } from "../constants/cloudinary";
import { styles } from "./styles/WelcomeModal.styles";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

interface WelcomeModalProps {
  visible: boolean;
  username: string;
  onClose: () => void;
}

const WelcomeModal: React.FC<WelcomeModalProps> = ({
  visible,
  username,
  onClose,
}) => {
  const characterSlideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const speechBubbleAnim = useRef(new Animated.Value(0)).current;
  const speechBubbleScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Reset animations
      characterSlideAnim.setValue(SCREEN_HEIGHT);
      speechBubbleAnim.setValue(0);
      speechBubbleScale.setValue(0);

      // Start character slide up animation
      Animated.timing(characterSlideAnim, {
        toValue: 0,
        duration: 800,
        easing: Easing.out(Easing.back(1.2)),
        useNativeDriver: true,
      }).start(() => {
        // After character appears, show speech bubble
        Animated.parallel([
          Animated.timing(speechBubbleAnim, {
            toValue: 1,
            duration: 400,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.spring(speechBubbleScale, {
            toValue: 1,
            tension: 100,
            friction: 8,
            useNativeDriver: true,
          }),
        ]).start();
      });
    }
  }, [visible]);

  const handleClose = () => {
    // Animate out
    Animated.parallel([
      Animated.timing(speechBubbleAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(characterSlideAnim, {
        toValue: SCREEN_HEIGHT,
        duration: 400,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose();
    });
  };

  return (
    <Modal 
      visible={visible} 
      transparent={true} 
      animationType="none" 
      statusBarTranslucent={true}
      presentationStyle="overFullScreen"
    >
      <View style={styles.overlay}>
        {/* Main Modal Container */}
        <Animated.View
          style={[
            styles.modalContainer,
            {
              opacity: speechBubbleAnim,
              transform: [{ scale: speechBubbleScale }],
            },
          ]}
        >
          {/* Modal Background */}
          {Platform.OS === "ios" ? (
            <BlurView blurType="dark" blurAmount={20} style={styles.modalBackground}>
              <SpeechBubbleContent username={username} onClose={handleClose} />
            </BlurView>
          ) : (
            <LinearGradient
              colors={[
                "rgba(0, 0, 0, 0.85)",
                "rgba(20, 20, 35, 0.95)",
                "rgba(0, 0, 0, 0.85)",
              ]}
              style={styles.modalBackground}
            >
              <SpeechBubbleContent username={username} onClose={handleClose} />
            </LinearGradient>
          )}

          {/* Character Overlay on Right Side */}
          <Animated.View
            style={[
              styles.characterOverlay,
              {
                transform: [{ translateY: characterSlideAnim }],
              },
            ]}
          >
            <Image
              source={{ uri: CLOUDINARY_URLS.LOADINGSCREEN.welcome_character }}
              style={styles.character}
              resizeMode="contain"
            />
          </Animated.View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const SpeechBubbleContent = ({
  username,
  onClose,
}: {
  username: string;
  onClose: () => void;
}) => (
  <View style={styles.speechContent}>
    {/* Close Button */}
    {/* <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.8}>
      <Text style={styles.closeBtnText}>×</Text>
    </TouchableOpacity> */}

    {/* Welcome Title */}
    <Text style={styles.title}>Welcome to Age of Swords!</Text>

    {/* Username Welcome */}
    <Text style={styles.usernameText}>Hello, {username}!</Text>

    {/* Welcome Message */}
    <Text style={styles.message}>
      Ready for an epic adventure? Battle enemies, complete missions, and become a legend!
    </Text>

    {/* Get Started Button */}
    <TouchableOpacity style={styles.getStartedButton} onPress={onClose}>
      <Text style={styles.getStartedText}>Let's Go!</Text>
    </TouchableOpacity>
  </View>
);

export default WelcomeModal;