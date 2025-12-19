import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  Dimensions,
  Alert,
  ActivityIndicator,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import LottieView from "lottie-react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useNavigation, useFocusEffect } from "../../navigation/useNavigation";
import { styles } from "./MissionsScreen.styles";
import { missionService, Mission } from "../../services/missionService";
import { CLOUDINARY_URLS } from "../../constants/cloudinary";
import { useAuth } from "../WaxWallet/context/AuthContext";
import AsyncStorage from "@react-native-async-storage/async-storage";

const { width } = Dimensions.get("window");

interface MissionsScreenProps {
  onMissionPress?: (missionData: any) => void;
}

// Enhanced Mission Timer Component
const EnhancedMissionTimer: React.FC<{
  expiresAt?: string;
  type: "daily" | "weekly";
  onExpiry?: () => void;
}> = ({ expiresAt, type, onExpiry }) => {
  const [timeLeft, setTimeLeft] = useState<string>("");
  const [isExpiring, setIsExpiring] = useState(false);

  // Simplified animation
  const glowOpacity = useSharedValue(0.5);

  // Calculate time remaining
  const calculateTimeLeft = () => {
    if (!expiresAt) {
      const now = new Date();
      let expiry: Date;

      if (type === "daily") {
        // Check if we're in testing mode (you can set this via environment or config)
        const isTestMode = __DEV__; // Use development mode as test indicator
        
        if (isTestMode) {
          // TESTING: Daily missions expire in 2 minutes for testing
          expiry = new Date(now.getTime() + 2 * 60 * 1000);
        } else {
          // PRODUCTION: Daily missions reset at midnight next day
          expiry = new Date(now);
          expiry.setDate(expiry.getDate() + 1);
          expiry.setHours(0, 0, 0, 0);
        }
      } else {
        expiry = new Date(now);
        const daysUntilMonday = (8 - expiry.getDay()) % 7 || 7;
        expiry.setDate(expiry.getDate() + daysUntilMonday);
        expiry.setHours(0, 0, 0, 0);
      }
      expiresAt = expiry.toISOString();
    }

    const now = new Date().getTime();
    const expiry = new Date(expiresAt).getTime();
    const diff = expiry - now;

    if (diff <= 0) {
      setIsExpiring(true);
      onExpiry?.();
      return "Refreshing...";
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    // Check if expiring soon 
    const totalMinutes = hours * 60 + minutes;
    
    // For daily missions in test mode (2 min timer), expire in last 30 seconds
    // For daily missions in production (24 hours), expire in last 1 hour
    // For weekly missions, expire in last 1 hour
    const isTestMode = __DEV__;
    const expiringThreshold = type === "daily" 
      ? (isTestMode ? 0.5 : 60) // 0.5 minutes = 30 seconds for test, 1 hour for production
      : 60; // 1 hour for weekly
    setIsExpiring(totalMinutes < expiringThreshold);

    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else {
      return `${minutes}m ${seconds}s`;
    }
  };

  // Update timer every second
  useEffect(() => {
    const interval = setInterval(() => {
      const time = calculateTimeLeft();
      setTimeLeft(time);
    }, 1000);

    // Initial calculation
    const time = calculateTimeLeft();
    setTimeLeft(time);

    return () => clearInterval(interval);
  }, [expiresAt, type]);

  // Simplified animation
  useEffect(() => {
    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(isExpiring ? 1 : 0.8, { duration: isExpiring ? 500 : 2000 }),
        withTiming(0.5, { duration: isExpiring ? 500 : 2000 })
      ),
      -1,
      true
    );
  }, [isExpiring]);

  const glowAnimatedStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const getTimerColor = () => {
    if (isExpiring) return "#FF4444";
    if (type === "daily") return "#4A90E2";
    return "#9B59B6";
  };

  const getTimerIcon = () => {
    if (isExpiring) return "timer-alert";
    if (type === "daily") return "weather-sunny";
    return "calendar-week";
  };

  return (
    <View style={styles.enhancedTimerContainer}>
      {/* Glow Effect */}
      <Animated.View
        style={[
          styles.timerGlowEffect,
          glowAnimatedStyle,
          {
            shadowColor: getTimerColor(),
            backgroundColor: `${getTimerColor()}20`,
            borderColor: `${getTimerColor()}60`,
          },
        ]}
      />

      {/* Main Timer Content */}
      <View style={styles.enhancedTimerContent}>
        {/* Timer Icon */}
        <View>
          <Icon
            name={getTimerIcon()}
            size={16}
            color={getTimerColor()}
            style={styles.timerIcon}
          />
        </View>

        {/* Timer Text */}
        <Text style={[styles.enhancedTimerText, { color: getTimerColor() }]}>
          {timeLeft}
        </Text>

        {/* Type Badge */}
        <View
          style={[
            styles.timerTypeBadge,
            { backgroundColor: `${getTimerColor()}30` },
          ]}
        >
          <Text style={[styles.timerTypeText, { color: getTimerColor() }]}>
            {type.toUpperCase()}
          </Text>
        </View>
      </View>
    </View>
  );
};

// Enhanced NFT Mission Card Component
const EnhancedNFTMissionCard: React.FC<{
  mission: Mission;
  frameImageUri: string;
  onPress: () => void;
}> = ({ mission, frameImageUri, onPress }) => {
  // Simplified animation values
  const nftGlow = useSharedValue(0.5);
  const nftBadgeScale = useSharedValue(1);

  useEffect(() => {
    // NFT glow effect only
    nftGlow.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1500 }),
        withTiming(0.5, { duration: 1500 })
      ),
      -1,
      true
    );

    // Subtle badge pulse
    nftBadgeScale.value = withRepeat(
      withSequence(
        withTiming(1.05, { duration: 1200 }),
        withTiming(1, { duration: 1200 })
      ),
      -1,
      true
    );
  }, []);

  const nftGlowAnimatedStyle = useAnimatedStyle(() => ({
    opacity: nftGlow.value,
  }));

  const nftBadgeAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: nftBadgeScale.value }],
  }));

  return (
    <View style={styles.missionCardWrapper}>
      <View style={styles.enhancedNFTCard}>
        <TouchableOpacity
          style={styles.frame3Card}
          onPress={onPress}
          activeOpacity={0.9}
        >
          {/* Card Frame */}
          <Image
            source={{ uri: frameImageUri }}
            style={styles.frame3Image}
            resizeMode="contain"
          />

          {/* NFT Badge */}
          {mission.hasNFTReward && (
            <Animated.View style={[styles.nftBadge, nftBadgeAnimatedStyle]}>
              <View style={styles.nftBadgeContent}>
                <Icon name="diamond-stone" size={12} color="#FFD700" />
                <Text style={styles.nftBadgeText}>NFT</Text>
              </View>

              {/* NFT Badge Glow */}
              <Animated.View
                style={[styles.nftBadgeGlow, nftGlowAnimatedStyle]}
              />
            </Animated.View>
          )}

          {/* Mission Image */}
          <View style={styles.frame3Content}>
            <View style={styles.imageContainer}>
              {/* Mission Image Glow Effect */}
              {mission.hasNFTReward && (
                <Animated.View
                  style={[styles.missionImageGlow, nftGlowAnimatedStyle]}
                >
                  <LottieView
                    source={require("../../assets/animations/Reward light effect.json")}
                    autoPlay
                    loop
                    style={styles.glowAnimation}
                  />
                </Animated.View>
              )}

              {/* Mission Image */}
              {mission.image && (
                <Image
                  source={{ uri: mission.image }}
                  style={styles.missionImage}
                  resizeMode="contain"
                />
              )}
            </View>
          </View>
        </TouchableOpacity>
      </View>

      {/* Star Rating */}
      <View style={styles.starContainer}>
        {Array.from({ length: mission.stars }).map((_, index) => (
          <LottieView
            key={index}
            source={require("./Gold Star.json")}
            autoPlay
            loop
            style={styles.goldStar}
          />
        ))}
      </View>
    </View>
  );
};

// Enhanced Regular Mission Card Component
const EnhancedMissionCard: React.FC<{
  mission: Mission;
  frameImageUri: string;
  onPress: () => void;
  type: "daily" | "weekly";
}> = ({ mission, frameImageUri, onPress, type }) => {
  // Simplified animation values
  const completionPulse = useSharedValue(1);
  const progressGlow = useSharedValue(0.5);

  const isCompleted = mission.completed;
  const isClaimed = mission.claimed;



  useEffect(() => {
    // Only animate if completed and not claimed
    if (isCompleted && !isClaimed) {
      completionPulse.value = withRepeat(
        withSequence(
          withTiming(1.05, { duration: 1000 }),
          withTiming(1, { duration: 1000 })
        ),
        -1,
        true
      );

      progressGlow.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 1500 }),
          withTiming(0.5, { duration: 1500 })
        ),
        -1,
        true
      );
    }
  }, [isCompleted, isClaimed]);

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: isCompleted && !isClaimed ? completionPulse.value : 1 },
    ],
  }));

  const progressGlowAnimatedStyle = useAnimatedStyle(() => ({
    opacity: progressGlow.value,
  }));



  const getMissionTypeIcon = () => {
    if (type === "daily") return "weather-sunny";
    return "calendar-week";
  };

  const getStatusIcon = () => {
    if (isClaimed) return "check-circle";
    if (isCompleted) return "gift";
    return "lock";
  };

  return (
    <View style={styles.missionCardWrapper}>
      <Animated.View style={[styles.enhancedMissionCard, cardAnimatedStyle]}>
        <TouchableOpacity
          style={styles.frame3Card}
          onPress={onPress}
          activeOpacity={0.9}
        >
          {/* Card Frame */}
          <Image
            source={{ uri: frameImageUri }}
            style={styles.frame3Image}
            resizeMode="contain"
          />

          {/* Mission Type Badge */}
          <View
            style={[
              styles.typeBadge,
              { backgroundColor: type === "daily" ? "#4A90E2" : "#9B59B6" },
            ]}
          >
            <Icon name={getMissionTypeIcon()} size={14} color="#FFF" />
            <Text style={styles.typeBadgeText}>{type.toUpperCase()}</Text>
          </View>

          {/* Status Badge */}
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: isClaimed
                  ? "#7ED321"
                  : isCompleted
                  ? "#FFD700"
                  : "#666",
              },
            ]}
          >
            <Icon
              name={getStatusIcon()}
              size={14}
              color={isCompleted && !isClaimed ? "#000" : "#FFF"}
            />
            <Text
              style={[
                styles.statusBadgeText,
                isCompleted && !isClaimed && styles.statusBadgeTextReady,
              ]}
            >
              {isClaimed ? "CLAIMED" : isCompleted ? "READY" : "LOCKED"}
            </Text>
          </View>

          {/* Mission Content */}
          <View style={styles.frame3Content}>
            <View style={styles.imageContainer}>
              {/* Mission Image */}
              {mission.image && (
                <Image
                  source={{ uri: mission.image }}
                  style={styles.missionImage}
                  resizeMode="contain"
                />
              )}

              {/* Completion Glow Effect - Only when ready to claim */}
              {isCompleted && !isClaimed && (
                <Animated.View
                  style={[styles.completionGlow, progressGlowAnimatedStyle]}
                >
                  <LottieView
                    source={require("../../assets/animations/Reward light effect.json")}
                    autoPlay
                    loop
                    style={styles.glowAnimation}
                  />
                </Animated.View>
              )}
            </View>
          </View>

          {/* Claimed Overlay - Removed, only status badge shows */}
        </TouchableOpacity>
      </Animated.View>

      {/* Star Rating */}
      <View style={styles.starContainer}>
        {Array.from({ length: mission.stars }).map((_, index) => (
          <LottieView
            key={index}
            source={require("./Gold Star.json")}
            autoPlay
            loop
            style={styles.goldStar}
          />
        ))}
      </View>
    </View>
  );
};

const MissionsScreen: React.FC<MissionsScreenProps> = () => {
  const navigation = useNavigation();
  const { session } = useAuth();
  const [selectedRing, setSelectedRing] = useState<"blue" | "purple" | null>(
    "blue"
  );
  const [dailyMissions, setDailyMissions] = useState<Mission[]>([]);
  const [weeklyChallenges, setWeeklyChallenges] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(false);

  // Use logged-in wallet address - prevent guest access
  const walletId = session?.accountName;

  // Simplified character animation
  const floatY = useSharedValue(0);

  useEffect(() => {
    floatY.value = withRepeat(
      withSequence(
        withTiming(-10, { duration: 2500 }),
        withTiming(0, { duration: 2500 })
      ),
      -1,
      true
    );
  }, []);

  // Load saved tab selection on mount
  useEffect(() => {
    const loadSelectedTab = async () => {
      try {
        const savedTab = await AsyncStorage.getItem("selectedMissionTab");
        if (savedTab === "blue" || savedTab === "purple") {
          setSelectedRing(savedTab);
        }
      } catch (error) {
        console.error("Failed to load selected tab:", error);
      }
    };
    loadSelectedTab();
  }, []);

  // Save tab selection whenever it changes
  useEffect(() => {
    const saveSelectedTab = async () => {
      try {
        if (selectedRing) {
          await AsyncStorage.setItem("selectedMissionTab", selectedRing);
        }
      } catch (error) {
        console.error("Failed to save selected tab:", error);
      }
    };
    saveSelectedTab();
  }, [selectedRing]);

  // Always fetch fresh missions on mount (no cache for mission status)
  useEffect(() => {
    // Only fetch missions if user is logged in
    if (walletId && walletId !== "guest") {
      fetchMissions(true);
    }
  }, [walletId]);

  // Set up periodic mission progress sync (every 30 seconds)
  useEffect(() => {
    // Only set up sync if user is logged in
    if (!walletId || walletId === "guest") {
      return;
    }

    const progressSyncInterval = setInterval(() => {
      // Only sync if we have missions and user is logged in
      if (dailyMissions.length > 0 || weeklyChallenges.length > 0) {
        console.log("[MISSIONS] Syncing mission progress...");
        fetchMissions(false); // Silent refresh to update progress
      }
    }, 30000); // 30 seconds

    return () => clearInterval(progressSyncInterval);
  }, [walletId, dailyMissions.length, weeklyChallenges.length]);



  // Check if we need to refresh when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      const checkRefresh = async () => {
        try {
          const shouldRefresh = await AsyncStorage.getItem(
            "shouldRefreshMissions"
          );
          if (shouldRefresh === "true") {
            await AsyncStorage.removeItem("shouldRefreshMissions");
            fetchMissions(false); // Silent refresh, no loading indicator
          }
        } catch (error) {
          console.error("Failed to check refresh flag:", error);
        }
      };
      checkRefresh();
    }, [])
  );

  const fetchMissions = async (showLoading: boolean = true) => {
    try {
      // Don't fetch missions for guest users
      if (!walletId || walletId === "guest") {
        console.log("[MISSIONS] Skipping mission fetch for guest user");
        setDailyMissions([]);
        setWeeklyChallenges([]);
        return;
      }

      if (showLoading) {
        setLoading(true);
      }
      
      console.log(`[MISSIONS] Fetching missions for wallet: ${walletId}`);
      
      const [daily, weekly] = await Promise.all([
        missionService.getUserMissions(walletId, "daily"),
        missionService.getUserMissions(walletId, "weekly"),
      ]);
      
      setDailyMissions(daily);
      setWeeklyChallenges(weekly);

      console.log(
        "[MISSIONS] Missions updated - Daily:",
        daily.length,
        "Weekly:",
        weekly.length
      );
      
      // Log mission expiry times for debugging
      if (daily.length > 0) {
        console.log("[MISSIONS] Daily mission expires at:", daily[0]?.expiresAt);
      }
      if (weekly.length > 0) {
        console.log("[MISSIONS] Weekly mission expires at:", weekly[0]?.expiresAt);
      }
      
    } catch (error: any) {
      console.error("Failed to fetch missions:", error);
      if (showLoading) {
        Alert.alert("Error", "Failed to load missions. Please try again.");
      }
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  };

  const handleMissionPress = (mission: Mission) => {
    // Prevent guest users from accessing mission details
    if (!walletId || walletId === "guest") {
      Alert.alert("Login Required", "Please log in with a valid wallet to access missions.");
      return;
    }

    console.log(`[MISSIONS] Opening mission: ${mission.title}, Progress: ${mission.progress}/${mission.requirement.target}, Completed: ${mission.completed}, Claimed: ${mission.claimed}`);
    
    navigation.navigate("ViewMission", {
      mission,
      walletId: walletId,
      type: selectedRing === "blue" ? "daily" : "weekly",
    });
  };

  const characterAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  return (
    <View style={styles.screen}>
      <Image
        source={{
          uri: CLOUDINARY_URLS.MISSIONREWARDS.BG_IMAGE,
        }}
        style={styles.backgroundImage}
        resizeMode="cover"
      />

      {/* Reduced Glowing Sparks - Only 2 instances */}
      <LottieView
        source={require("./Glowing sparks.json")}
        autoPlay
        loop
        style={styles.glowingSparksTopLeft}
      />
      <LottieView
        source={require("./Glowing sparks.json")}
        autoPlay
        loop
        style={styles.glowingSparksBottomRight}
      />

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.navigate("Home")}
      >
        <Image
          source={{ uri: CLOUDINARY_URLS.MISSIONREWARDS.BACK_BUTTON }}
          style={styles.backButtonImage}
          resizeMode="contain"
        />
      </TouchableOpacity>

      {/* Ring Icons with Reward Light */}
      <View style={styles.ringContainer}>
        <View style={styles.ringWithTimer}>
          <TouchableOpacity
            style={styles.ringButton}
            onPress={() => setSelectedRing("blue")}
            activeOpacity={0.8}
          >
            {selectedRing === "blue" && (
              <LottieView
                source={require("../../assets/animations/Reward light effect.json")}
                autoPlay
                loop
                style={styles.rewardLight}
              />
            )}
            <Image
              source={{ uri: CLOUDINARY_URLS.MISSIONREWARDS.BLUE_RING }}
              style={styles.ringImage}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.ringWithTimer}>
          <TouchableOpacity
            style={styles.ringButton}
            onPress={() => setSelectedRing("purple")}
            activeOpacity={0.8}
          >
            {selectedRing === "purple" && (
              <LottieView
                source={require("../../assets/animations/Reward light effect.json")}
                autoPlay
                loop
                style={styles.rewardLight}
              />
            )}
            <Image
              source={{ uri: CLOUDINARY_URLS.MISSIONREWARDS.PURPLE_RING }}
              style={styles.ringImage}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Fixed Timer Position - Always shows at purple ring position */}
      {selectedRing && (
        <View style={styles.fixedTimerContainer}>
          <EnhancedMissionTimer
            expiresAt={
              selectedRing === "blue"
                ? dailyMissions[0]?.expiresAt
                : weeklyChallenges[0]?.expiresAt
            }
            type={selectedRing === "blue" ? "daily" : "weekly"}
            onExpiry={() => {
              console.log(`[TIMER] ${selectedRing === "blue" ? "Daily" : "Weekly"} missions expired, refreshing...`);
              // Add a small delay to ensure backend has processed the expiry
              setTimeout(() => {
                fetchMissions(false); // Silent refresh
              }, 1000);
            }}
          />
        </View>
      )}

      <View style={styles.overlay}>
        <View style={styles.contentContainer}>
          {/* Missions Frame Left */}
          <View style={styles.leftHalf}>
            <View style={styles.missionFrameContainer}>
              {/* Dynamic frame */}
              {selectedRing === "blue" && (
                <Image
                  source={{
                    uri: CLOUDINARY_URLS.MISSIONREWARDS.DAILY_MISSIONS_FRAME,
                  }}
                  style={styles.missionFrameImage}
                  resizeMode="contain"
                />
              )}
              {selectedRing === "purple" && (
                <Image
                  source={{
                    uri: CLOUDINARY_URLS.MISSIONREWARDS.WEEKLY_MISSIONS_FRAME,
                  }}
                  style={styles.missionFrameImage}
                  resizeMode="contain"
                />
              )}

              {/* Mission Cards */}
              <View style={styles.missionsContainer}>
                {!walletId || walletId === "guest" ? (
                  <View style={styles.missionCardsLoader}>
                    <Icon name="account-alert" size={48} color="#FFD700" />
                    <Text style={styles.loadingText}>Please log in to access missions</Text>
                    <Text style={{
                      color: "#CCC",
                      fontSize: width > 768 ? 12 : 10,
                      fontWeight: "400",
                      textAlign: "center",
                      marginTop: 8,
                      textShadowColor: "#000",
                      textShadowOffset: { width: 1, height: 1 },
                      textShadowRadius: 2,
                    }}>Connect your wallet to start earning rewards!</Text>
                  </View>
                ) : loading ? (
                  <View style={styles.missionCardsLoader}>
                    <ActivityIndicator size="large" color="#FFD700" />
                    <Text style={styles.loadingText}>Loading missions...</Text>
                  </View>
                ) : (
                  <ScrollView
                    horizontal
                    pagingEnabled={false}
                    style={styles.missionsScrollView}
                    contentContainerStyle={styles.missionsScrollContent}
                    showsHorizontalScrollIndicator={false}
                    snapToInterval={width > 768 ? width * 0.225 : width * 0.245}
                    decelerationRate="fast"
                    snapToAlignment="start"
                  >
                    {(selectedRing === "blue"
                      ? dailyMissions
                      : weeklyChallenges
                    ).map((mission) => {
                      const frameImageUri =
                        selectedRing === "blue"
                          ? CLOUDINARY_URLS.MISSIONREWARDS.FRAMETHREE
                          : CLOUDINARY_URLS.MISSIONREWARDS.WEEK_MISSION_CARD;

                      // Use NFT Mission Card for missions with NFT rewards
                      if (mission.hasNFTReward && mission.nftRewardImage) {
                        return (
                          <EnhancedNFTMissionCard
                            key={mission.id}
                            mission={mission}
                            frameImageUri={frameImageUri}
                            onPress={() => handleMissionPress(mission)}
                          />
                        );
                      }

                      // Use Enhanced Mission Card for regular missions
                      return (
                        <EnhancedMissionCard
                          key={mission.id}
                          mission={mission}
                          frameImageUri={frameImageUri}
                          onPress={() => handleMissionPress(mission)}
                          type={selectedRing === "blue" ? "daily" : "weekly"}
                        />
                      );
                    })}
                  </ScrollView>
                )}
              </View>
            </View>
          </View>

          {/* Mission Character Right */}
          <View style={styles.rightHalf}>
            <Animated.View
              style={[styles.characterContainer, characterAnimatedStyle]}
            >
              {/* Charge Aura behind character */}
              <LottieView
                source={require("./Charge Aura.json")}
                autoPlay
                loop
                style={styles.characterAura}
              />
              <Image
                source={{
                  uri: CLOUDINARY_URLS.MISSIONREWARDS.MISSION_CHARACTER,
                }}
                style={styles.characterImage}
                resizeMode="contain"
              />
            </Animated.View>
          </View>
        </View>
      </View>
    </View>
  );
};

export default MissionsScreen;
