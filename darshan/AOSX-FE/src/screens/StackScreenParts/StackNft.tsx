import React, {
  useMemo,
  useState,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { useNavigation } from "../../navigation/useNavigation";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  useWindowDimensions,
  Animated,
  ActivityIndicator,
} from "react-native";
import {
  NFT_TITLE,
  STACK_BACK,
  NFT_STACKED,
  STACK_SCREEN_BACKGROUND,
  STACK_SUCCESS_BACKGROUND_URI
} from "./utils/StackScreenConstants";
import { createStackNftStyles } from "./StackStyle/StackNft.style";

const StackNft = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const styles = useMemo(
    () => createStackNftStyles(width, height),
    [width, height]
  );

  const [showRewardPopup, setShowRewardPopup] = useState(false);

  const [nfts, setNfts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasStakedNfts, setHasStakedNfts] = useState(false);

  const glow = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef<any>(null);
  const isTouched = useRef(false);

  const BOX_WIDTH = width * 0.75;
  const PADDING = width * 0.01;
  const GAP = width * 0.01;
  const ITEM_WIDTH = (BOX_WIDTH - PADDING * 2 - GAP * 2) / 3;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: false,
        }),
        Animated.timing(glow, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, []);

  const convertIpfsToUrl = (hash: string) => {
    if (!hash || hash.trim() === "") return "";
    if (hash.startsWith("http://") || hash.startsWith("https://")) return hash;
    if (hash.startsWith("ipfs://")) {
      return `https://ipfs.neftyblocks.io/ipfs/${hash.replace("ipfs://", "")}`;
    }
    if (hash.match(/^[a-zA-Z0-9]{46,59}$/)) {
      return `https://ipfs.neftyblocks.io/ipfs/${hash}`;
    }
    return "";
  };

  const fetchAtomicAssetsNfts = async (page = 1) => {
    try {
      setLoading(true);
      const apiUrl = `http://192.168.1.90:5000/api/stacknft?page=${page}&limit=3`;
      console.log('Fetching NFTs from:', apiUrl);
      const response = await fetch(apiUrl);
      console.log('Response status:', response.status);
      const result = await response.json();
      console.log('API Result:', result);

      if (!result.success || !Array.isArray(result.data)) {
        setNfts([]);
        return;
      }

      setNfts(result.data);
      setCurrentPage(result.currentPage);
      setTotalPages(result.totalPages);
    } catch (error) {
      console.error('Error fetching NFTs:', error);
      setNfts([]);
    } finally {
      setLoading(false);
    }
  };

  const checkStakedNfts = async () => {
    try {
      const response = await fetch('http://192.168.1.90:5000/api/stacknft/staked');
      const result = await response.json();
      setHasStakedNfts(result.success && result.data.length > 0);
    } catch (error) {
      console.error('Error checking staked NFTs:', error);
    }
  };

  useEffect(() => {
    fetchAtomicAssetsNfts(1);
    checkStakedNfts();
  }, []);

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      fetchAtomicAssetsNfts(currentPage + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      fetchAtomicAssetsNfts(currentPage - 1);
    }
  };

  const handleStake = useCallback(async (assetId: string) => {
    try {
      const response = await fetch(`http://192.168.1.90:5000/api/stacknft/stake/${assetId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      const result = await response.json();
      
      if (result.success) {
        setShowRewardPopup(true);
        checkStakedNfts();
      }
    } catch (error) {
      console.error('Error staking NFT:', error);
    }
  }, []);

  const handlePopupOk = () => {
    setShowRewardPopup(false);
    fetchAtomicAssetsNfts(currentPage);
  };

  const navigateToStakedScreen = () => {
    if (hasStakedNfts) {
      navigation.navigate('StakedNfts' as never);
    }
  };

  // ✅ SUB-CARD WITH PULSE + PRESS
  const CardItem = ({ item }: any) => {
    const bounceAnim = useRef(new Animated.Value(1)).current;
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const buttonGlowAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.06,
            duration: 900,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 900,
            useNativeDriver: true,
          }),
        ])
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(buttonGlowAnim, {
            toValue: 1,
            duration: 1200,
            useNativeDriver: false,
          }),
          Animated.timing(buttonGlowAnim, {
            toValue: 0,
            duration: 1200,
            useNativeDriver: false,
          }),
        ])
      ).start();
    }, []);

    const pressIn = () => {
      Animated.spring(bounceAnim, {
        toValue: 0.92,
        useNativeDriver: true,
      }).start();
    };

    const pressOut = () => {
      Animated.spring(bounceAnim, {
        toValue: 1,
        useNativeDriver: true,
      }).start();
    };

    return (
      <Animated.View
        style={{
          width: ITEM_WIDTH,
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
           
          transform: [
            { scale: Animated.multiply(bounceAnim, pulseAnim) },
          ],
        }}
      >
        <View
          style={{
            width: "70%",
            height: "88%",
            borderWidth: 2,
            borderRadius: 14,
            borderColor: "rgba(0,255,255,0.6)",
            paddingVertical: height * 0.015,
            alignItems: "center",
            justifyContent: "space-evenly",
          }}
        >
          <View
            style={{
              width: "90%",
              height: "60%",
              backgroundColor:
                item.imageUrl && item.imageUrl !== ""
                  ? "transparent"
                  : "#333333",
              borderRadius: 10,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {item.imageUrl ? (
              <Image
                source={{ uri: item.imageUrl }}
                style={{ width: "100%", height: "100%", resizeMode: "contain" }}
              />
            ) : (
              <Text style={{ color: "#fff" }}>NFT</Text>
            )}
          </View>

          <Text
            style={{
              color: "#FFFFFF",
              fontSize: width * 0.015,
              marginTop: height * 0.02,
              paddingHorizontal: width * 0.02,
              textAlign: "center",
            }}
            numberOfLines={1}
          >
            {item.name}
          </Text>

         <TouchableOpacity
  activeOpacity={0.9}
  onPressIn={pressIn}
  onPressOut={pressOut}
  onPress={() => handleStake(item.asset_id)}
  style={[
    styles.stackButtonImageContainer,

    // ✅ GLOW EFFECT
    {
      shadowColor: "#00FFFF",
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 2,
      shadowRadius: 12,

      elevation: 12, // ✅ ANDROID GLOW
    },
  ]}
>
  <Image
    source={{
      uri: "https://res.cloudinary.com/dafbo82ya/image/upload/v1764160382/Gemini_Generated_Image_wxc9bcwxc9bcwxc9-removebg-preview_hjhrdj.png",
    }}
    style={styles.stackButtonImage}
    resizeMode="contain"
  />
</TouchableOpacity>

        </View>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <Image
        source={{uri:STACK_SUCCESS_BACKGROUND_URI}}
        style={styles.backgroundMedia}
      />

      <View style={styles.overlay} />

      {showRewardPopup && (
        <View style={styles.popupOverlay}>
          <View style={styles.popup}>
            <Text style={styles.popupTitle}>
              NFT Staked Successfully!
            </Text>
            <TouchableOpacity
              style={styles.popupButton}
              onPress={handlePopupOk}
            >
              <Text style={styles.popupButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <View style={styles.pageContent}>
          <View style={styles.titleRow}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Image source={{ uri: STACK_BACK }} style={styles.leftIcon} />
            </TouchableOpacity>
            <Image source={{ uri: NFT_TITLE }} style={styles.centerIcon} />
            <TouchableOpacity 
              onPress={navigateToStakedScreen}
              disabled={!hasStakedNfts}
              style={{ opacity: hasStakedNfts ? 1 : 0.3 }}
            >
              <Image source={{ uri: NFT_STACKED }} style={styles.rightIcon} />
            </TouchableOpacity>
          </View>

          {/* ✅ FIXED OUTER BOX WITH BLUE BORDER */}
          <View
            style={[
              styles.animatedBox,
              {
                borderWidth: 2,
                borderColor: "#00FFFF",
                borderRadius: 18,
                paddingHorizontal: PADDING,
              },
            ]}
          >
            {loading ? (
              <ActivityIndicator color="#FFD700" />
            ) : (
              <Animated.FlatList
                ref={flatListRef}
                data={nfts}
                horizontal
                showsHorizontalScrollIndicator={false}
                snapToInterval={ITEM_WIDTH}
                decelerationRate="fast"
                ItemSeparatorComponent={() => (
                  <View style={{ width: GAP }} />
                )}
                style={{ width: BOX_WIDTH }}
                keyExtractor={(item) => item.asset_id.toString()}
                renderItem={({ item }) => <CardItem item={item} />}
                onTouchStart={() => (isTouched.current = true)}
                onTouchEnd={() => (isTouched.current = false)}
              />
            )}
          </View>

          {/* Pagination Controls */}
           <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              marginTop: height * 0.025,
            }}
          >
            <TouchableOpacity
              onPress={handlePrevPage}
              disabled={currentPage === 1}
              style={{
                width: width * 0.055,
                height: width * 0.055,
                borderRadius: 999,
                justifyContent: "center",
                alignItems: "center",
                opacity: currentPage === 1 ? 0.3 : 1,
                borderWidth: 2,
                borderColor: "#B9EDDD",
              }}
            >
              <Text style={{ color: "#B9EDDD", fontSize: width * 0.02 }}>
                ◀
              </Text>
            </TouchableOpacity>

            <View style={{ marginHorizontal: width * 0.02 }}>
              <Text style={{ color: "#F6F6C9" }}>
                {currentPage} / {totalPages}
              </Text>
            </View>

            <TouchableOpacity
              onPress={handleNextPage}
              disabled={currentPage === totalPages}
              style={{
                width: width * 0.055,
                height: width * 0.055,
                borderRadius: 999,
                justifyContent: "center",
                alignItems: "center",
                opacity: currentPage === totalPages ? 0.3 : 1,
                borderWidth: 2,
                borderColor: "#B9EDDD",
              }}
            >
              <Text style={{ color: "#B9EDDD", fontSize: width * 0.018 }}>
                ▶
              </Text>
            </TouchableOpacity>
          </View>
        </View>
    </View>
  );
};

export default StackNft;
