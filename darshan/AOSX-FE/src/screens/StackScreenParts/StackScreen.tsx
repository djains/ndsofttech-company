import React, { useMemo, useRef, useEffect, useState } from 'react';
import {
  Animated,
  Image,
  ImageBackground,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { useNavigation } from '../../navigation/useNavigation';
import { createStackScreenStyles } from './StackStyle/StackScreen.styles';
import {
  STACK_SCREEN_BACKGROUND,
  STACK_SCREEN_NFT_IMAGE,
  STACK_SCREEN_TOKEN_IMAGE,
  STACK_TITLE,
} from './utils/StackScreenConstants';
import { CLOUDINARY_URLS } from '../../constants/cloudinary';

import StakeOptionsModal from './components/StakeOptionsModal';
import TokenStakeOptionsModal from './components/TokenStakeOptionsModal';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

const StackScreen: React.FC = () => {
  const { width, height } = useWindowDimensions();
  const navigation: any = useNavigation();

  const styles = useMemo(
    () => createStackScreenStyles(width, height),
    [width, height],
  );

  const glowAnim = useRef(new Animated.Value(0)).current;
  const borderAnim = useRef(new Animated.Value(0)).current;

  const [showStakeOptionsModal, setShowStakeOptionsModal] = useState(false);
  const [showTokenStakeModal, setShowTokenStakeModal] = useState(false);

  useEffect(() => {
    const glowLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: false,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 1200,
          useNativeDriver: false,
        }),
      ]),
    );

    const borderLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(borderAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: false,
        }),
        Animated.timing(borderAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: false,
        }),
      ]),
    );

    glowLoop.start();
    borderLoop.start();

    return () => {
      glowLoop.stop();
      borderLoop.stop();
    };
  }, [glowAnim, borderAnim]);

  const animatedButtonStyles = {
    borderColor: glowAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ['#66e0ff', '#ffffff'],
    }),
    shadowOpacity: glowAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0.25, 0.45],
    }),
  };

  const animatedBorderStyle = {
    borderColor: borderAnim.interpolate({
      inputRange: [0, 0.33, 0.66, 1],
      outputRange: ['#00f5ff', '#B5A8D5', '#006A71', '#00f5ff'],
    }),
    shadowColor: borderAnim.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: ['#00f5ff', '#006A71', '#00f5ff'],
    }),
  };

  const cards = [
    {
      key: 'stack-nft',
      label: 'Stake NFT',
      imageSource: STACK_SCREEN_NFT_IMAGE,
      onPress: () => setShowStakeOptionsModal(true),
    },
    {
      key: 'stack-token',
      label: 'Stake Token',
      imageSource: STACK_SCREEN_TOKEN_IMAGE,
      onPress: () => setShowTokenStakeModal(true),
    },
  ];



  return (
    <ImageBackground
      source={{ uri: STACK_SCREEN_BACKGROUND }}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <View style={styles.contentWrapper}>
          <View style={styles.textBlock}>
            <View style={styles.titleRow}>
              <TouchableOpacity onPress={() => navigation.navigate('Home')} style={styles.backButton}>
                <Image  source={{ uri: CLOUDINARY_URLS.STAKESCREEN.back }} resizeMode="contain" style={styles.backButtonImage} />
              </TouchableOpacity>
              <Image source={{ uri: STACK_TITLE }} resizeMode="contain" style={styles.titleImage} />
            </View>

            <View style={styles.container}>
              <View style={styles.imageRow}>
                {cards.map(card => (
                  <View key={card.key} style={styles.imageCard}>
                    <Image
                      source={card.imageSource}
                      style={styles.imageItem}
                      resizeMode="contain"
                    />
                    <AnimatedTouchable
                      style={[
                        styles.imageButton,
                        animatedButtonStyles,
                        animatedBorderStyle,
                      ]}
                      activeOpacity={0.85}
                      onPress={card.onPress}
                    >
                      <Text style={styles.imageButtonText}>{card.label}</Text>
                    </AnimatedTouchable>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Stake Options Modal for NFTs */}
      <StakeOptionsModal
        visible={showStakeOptionsModal}
        onClose={() => setShowStakeOptionsModal(false)}
        onStake={() => {
          setShowStakeOptionsModal(false);
          navigation.navigate('StakeNFT');
        }}
        onViewStake={() => {
          setShowStakeOptionsModal(false);
          navigation.navigate('StakedNFTDisplay');
        }}
      />

      {/* Stake Options Modal for Tokens */}
      <TokenStakeOptionsModal
        visible={showTokenStakeModal}
        onClose={() => setShowTokenStakeModal(false)}
        onStake={() => {
          setShowTokenStakeModal(false);
          navigation.navigate('StakeToken');
        }}
        onViewStake={() => {
          setShowTokenStakeModal(false);
          navigation.navigate('StakedTokensDisplay');
        }}
      />
    </ImageBackground>
  );
};

export default StackScreen;