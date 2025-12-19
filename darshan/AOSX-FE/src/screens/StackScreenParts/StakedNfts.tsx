import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { useNavigation } from '../../navigation/useNavigation';
import Video from 'react-native-video';
import { createStakedNftsStyles } from './StackStyle/StakedNfts.style';
import { 
  STACK_BACK, 
  STACK_NFTS_TITLE,
  STACK_SUCCESS_CELEBRATION_VIDEO_URI,
  STACK_SCREEN_BACKGROUND,
  STACK_NFTS_CLAIM
} from './utils/StackScreenConstants';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

const StakedNfts = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const styles = useMemo(
    () => createStakedNftsStyles(width, height),
    [width, height]
  );

  const [stakedNfts, setStakedNfts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showVideo, setShowVideo] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [videoKey, setVideoKey] = useState(0);
  const [claimedNfts, setClaimedNfts] = useState<Set<string>>(new Set());

  const fetchStakedNfts = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://192.168.1.90:5000/api/stacknft/staked');
      const result = await response.json();

      if (result.success && Array.isArray(result.data)) {
        setStakedNfts(result.data);
      } else {
        setStakedNfts([]);
      }
    } catch (error) {
      console.error('Error fetching staked NFTs:', error);
      setStakedNfts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStakedNfts();
  }, []);

  const handleClaimPress = (assetId: string) => {
    console.log('Claim button pressed for asset:', assetId);
    if (claimedNfts.has(assetId)) {
      console.log('Already claimed, returning');
      return;
    }
    console.log('Setting video to show');
    setCurrentClaimingAssetId(assetId);
    setShowVideo(true);
    setVideoKey((k) => k + 1);
  };

  const handleVideoProgress = ({ currentTime, seekableDuration }: any) => {
    if (seekableDuration > 0 && seekableDuration - currentTime <= 0.1) {
      setShowVideo(false);
      setShowPopup(true);
    }
  };

  const [currentClaimingAssetId, setCurrentClaimingAssetId] = useState<string | null>(null);

  const handlePopupOk = () => {
    setShowPopup(false);
    if (currentClaimingAssetId) {
      setClaimedNfts(prev => new Set(prev).add(currentClaimingAssetId));
      setCurrentClaimingAssetId(null);
    }
  };


const NftCard = ({ item }: any) => {
  const glowAnim = useRef(new Animated.Value(0)).current;
  const isClaimed = claimedNfts.has(item.asset_id);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: false,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, []);

  const borderColor = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(0, 255, 255, 0.5)', '#D2DE32'],
  });

  const shadowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.9],
  });

  return (
    <View style={styles.cardWrapper}>
      {isClaimed && (
        <View style={styles.claimedLabelContainer}>
          <Text style={styles.claimedLabel}>✅ CLAIMED</Text>
        </View>
      )}
      <Animated.View
        key={item.asset_id}
        style={[
          styles.nftCardContainer,
          {
            borderColor,
            shadowOpacity,
            shadowRadius: 15,
            shadowOffset: { width: 0, height: 0 },
            opacity: isClaimed ? 0.5 : 1,
          },
        ]}
      >
        {isClaimed && <View style={styles.blurOverlay} />}
        
        <View style={styles.nftCardBackground} />

        <Image 
          source={{ uri: item.imageUrl }} 
          style={[styles.nftImage, isClaimed && { opacity: 0.4 }]} 
        />
        <Text style={[styles.nftName, isClaimed && { opacity: 0.6 }]} numberOfLines={2}>
          {item.name}
        </Text>
        <Text style={[styles.rewardsLabel, isClaimed && { opacity: 0.6 }]}>Rewards</Text>
        <Text style={[styles.rewardsText, isClaimed && { opacity: 0.6 }]}>000</Text>
        
        {!isClaimed ? (
          <TouchableOpacity 
            onPress={() => handleClaimPress(item.asset_id)} 
            activeOpacity={0.8}
          >
            <Image source={{ uri: STACK_NFTS_CLAIM }} style={styles.claimButton} />
          </TouchableOpacity>
        ) : (
          <View style={styles.claimButtonDisabled}>
            <Image 
              source={{ uri:STACK_NFTS_CLAIM}} 
              style={[styles.claimButton, { opacity: 0.3 }]} 
            />
          </View>
        )}
      </Animated.View>
    </View>
  );
};

  const renderNftCard = (item: any) => <NftCard key={item.asset_id} item={item} />;

  const renderNftsLayout = () => {
    const count = stakedNfts.length;

    if (count === 0) {
      return <Text style={styles.emptyText}>No staked NFTs found</Text>;
    }

    const CARD_WIDTH = width * 0.22;
    const CARD_MARGIN = width * 0.02;
    const SNAP_WIDTH = CARD_WIDTH + (CARD_MARGIN * 2);

    return (
      <View style={styles.outerScrollContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={SNAP_WIDTH}
          decelerationRate="fast"
          snapToAlignment="center"
          contentContainerStyle={styles.scrollContent}
        >
          {stakedNfts.map((item) => renderNftCard(item))}
        </ScrollView>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Image
        source={{
          uri: 'https://res.cloudinary.com/dafbo82ya/image/upload/v1763618163/Gemini_Generated_Image_dvkfkwdvkfkwdvkf_i80qmx.png',
        }}
        style={styles.backgroundMedia}
      />

      <View style={styles.overlay} />

      {!showVideo && !showPopup && (
        <View style={styles.pageContent}>
        <View style={styles.titleRow}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Image source={{ uri: STACK_BACK }} style={styles.leftIcon} />
          </TouchableOpacity>
          <Image source={{ uri: STACK_NFTS_TITLE }} style={styles.centerIcon} />
        
        </View>

        {loading ? (
          <ActivityIndicator color="#FFD700" size="large" />
        ) : (
          <View style={styles.nftsContainer}>
            {renderNftsLayout()}
          </View>
        )}
      </View>
      )}

      {showVideo && (
        <View style={styles.fullScreenVideoContainer}>
          <Video
            key={videoKey}
            source={{ uri: STACK_SUCCESS_CELEBRATION_VIDEO_URI }}
            style={styles.fullScreenVideo}
            resizeMode="cover"
            paused={false}
            repeat={false}
            onProgress={handleVideoProgress}
            onLoad={() => console.log('Video loaded')}
            onError={(error: any) => console.log('Video error:', error)}
          />
        </View>
      )}

      {showPopup && (
        <View style={styles.popupOverlay}>
          <View style={styles.popup}>
            <Text style={styles.popupTitle}>
              🔥 Woooh! You claimed 888 rewards!
            </Text>
            <TouchableOpacity style={styles.popupButton} onPress={handlePopupOk}>
              <Text style={styles.popupButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

export default StakedNfts;
