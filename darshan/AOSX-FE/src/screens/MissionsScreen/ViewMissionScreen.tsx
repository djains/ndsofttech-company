import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Alert,
  Platform,
  Dimensions,
  StyleSheet,
  ActivityIndicator,
  Modal,
  StatusBar,
} from "react-native";
import Video from "react-native-video";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
  interpolate,
  Extrapolate,
} from "react-native-reanimated";
import Icon from "react-native-vector-icons/Ionicons";
import { useNavigation, useRoute } from "../../navigation/useNavigation";
import LinearGradient from "react-native-linear-gradient";
import { BlurView } from "@react-native-community/blur";
import LottieView from "lottie-react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { styles } from "./ViewMissionScreen.styles";
import { Mission, missionService } from "../../services/missionService";
import { CLOUDINARY_URLS } from "../../constants/cloudinary";

const { width, height } = Dimensions.get("window");

const ViewMissionScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { mission, walletId, type } = route.params as { mission: Mission; walletId: string; type: "daily" | "weekly" };

  const [claiming, setClaiming] = useState(false);
  const [activeTab, setActiveTab] = useState<'stats' | 'rewards'>('stats');
  const [showRewardVideo, setShowRewardVideo] = useState(false);
  const [localClaimed, setLocalClaimed] = useState(mission.claimed);
  const [videoLoaded, setVideoLoaded] = useState(false);

  const isWeekly = type === "weekly";
  const themeColor = isWeekly ? "#9D4EDD" : "#4A90E2";
  const accentColor = isWeekly ? "#C77DFF" : "#6EB5FF";
  const glowColor = isWeekly ? "#9D4EDD33" : "#4A90E233";

  // Animations
  const float = useSharedValue(0);
  const pulse = useSharedValue(1);
  const rotate = useSharedValue(0);
  const statsOpacity = useSharedValue(0);
  const rewardsOpacity = useSharedValue(0);
  const titleGlow = useSharedValue(0);

  useEffect(() => {
    float.value = withRepeat(
      withSequence(withTiming(-10, { duration: 2000 }), withTiming(0, { duration: 2000 })),
      -1,
      true
    );
    pulse.value = withRepeat(
      withTiming(1.08, { duration: 1000 }),
      -1,
      true
    );
    rotate.value = withRepeat(
      withTiming(360, { duration: 6000, easing: Easing.linear }),
      -1
    );
    titleGlow.value = withRepeat(
      withSequence(withTiming(1, { duration: 1500 }), withTiming(0.6, { duration: 1500 })),
      -1,
      true
    );
  }, []);

  useEffect(() => {
    statsOpacity.value = withTiming(activeTab === 'stats' ? 1 : 0, { duration: 300 });
    rewardsOpacity.value = withTiming(activeTab === 'rewards' ? 1 : 0, { duration: 300 });
  }, [activeTab]);

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: float.value }],
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const rotateStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotate.value}deg` }],
  }));

  const statsStyle = useAnimatedStyle(() => ({
    opacity: statsOpacity.value,
    transform: [{ scale: interpolate(statsOpacity.value, [0, 1], [0.95, 1]) }],
  }));

  const rewardsStyle = useAnimatedStyle(() => ({
    opacity: rewardsOpacity.value,
    transform: [{ scale: interpolate(rewardsOpacity.value, [0, 1], [0.95, 1]) }],
  }));

  const titleGlowStyle = useAnimatedStyle(() => ({
    textShadowRadius: interpolate(titleGlow.value, [0.6, 1], [8, 20]),
    textShadowColor: themeColor,
  }));

  const handleClaimReward = async () => {
    if (!mission.completed || localClaimed) return;
    
    setClaiming(true);
    setVideoLoaded(false);
    
    // Show reward video immediately
    setShowRewardVideo(true);
    
    // Claim reward in background (don't wait for it)
    missionService.claimMissionReward(walletId, mission.id)
      .then(async () => {
        console.log("Mission reward claimed successfully");
        // Set flag to refresh missions when going back
        try {
          await AsyncStorage.setItem('shouldRefreshMissions', 'true');
        } catch (error) {
          console.error('Failed to set refresh flag:', error);
        }
      })
      .catch((err: any) => {
        console.error("Claim mission reward error:", err);
        // Don't show alert if already claimed
        if (!err?.message?.includes("already claimed")) {
          Alert.alert("Error", err?.message || "Something went wrong");
        }
      });
  };

  const progressPercentage = Math.min(
    (mission.progress / mission.requirement.target) * 100,
    100
  );

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: CLOUDINARY_URLS.MISSIONREWARDS.BG_IMAGE }}
        style={styles.bgImage}
        resizeMode="cover"
      />

      <LottieView source={require("./Glowing sparks.json")} autoPlay loop style={styles.particlesTL} />
      <LottieView source={require("./Glowing sparks.json")} autoPlay loop style={styles.particlesBR} />

      {/* Fullscreen Reward Video Modal */}
      <Modal
        visible={showRewardVideo}
        transparent={false}
        animationType="fade"
        onRequestClose={() => {
          setShowRewardVideo(false);
          setLocalClaimed(true);
          setClaiming(false);
        }}
      >
        <StatusBar hidden />
        <View style={styles.videoOverlay}>
          {!videoLoaded && (
            <View style={styles.videoLoaderContainer}>
              <ActivityIndicator size="large" color="#FFD700" />
              <Text style={styles.loadingText}>Loading reward...</Text>
            </View>
          )}
          <Video
            source={{ uri: CLOUDINARY_URLS.MISSIONREWARDS.MISSION_COMPLETE_VIDEO }}
            style={styles.fullscreenVideo}
            resizeMode="cover"
            repeat={false}
            muted={false}
            paused={false}
            controls={false}
            playInBackground={false}
            playWhenInactive={false}
            ignoreSilentSwitch="ignore"
            rate={1.0}
            volume={1.0}
            onLoad={(data: any) => {
              console.log("Video loaded successfully, duration:", data.duration);
              setVideoLoaded(true);
              
              // Set a more accurate timeout based on video duration
              if (data.duration) {
                setTimeout(() => {
                  console.log("Video should have ended by now, closing...");
                  setShowRewardVideo(false);
                  setLocalClaimed(true);
                  setClaiming(false);
                  setVideoLoaded(false);
                }, (data.duration + 0.5) * 1000); // Add 0.5s buffer
              }
            }}
            onEnd={() => {
              console.log("Video playback ended naturally via onEnd");
              setTimeout(() => {
                setShowRewardVideo(false);
                setLocalClaimed(true);
                setClaiming(false);
                setVideoLoaded(false);
              }, 300);
            }}
            onError={(error: any) => {
              console.error("Video playback error:", error);
              setShowRewardVideo(false);
              setLocalClaimed(true);
              setClaiming(false);
              setVideoLoaded(false);
            }}
            onLoadStart={() => {
              console.log("Video loading started");
            }}
            onProgress={(data: any) => {
              // Only log every second to reduce spam
              if (data.currentTime > 0 && Math.floor(data.currentTime) !== Math.floor(data.currentTime - 0.3)) {
                console.log(`Video: ${Math.floor(data.currentTime)}s / ${Math.floor(data.seekableDuration)}s`);
              }
            }}
          />
          
          {/* Skip Button - Bottom Right */}
          {videoLoaded && (
            <TouchableOpacity
              style={styles.skipButton}
              onPress={() => {
                console.log("Skip button pressed");
                setShowRewardVideo(false);
                setLocalClaimed(true);
                setClaiming(false);
                setVideoLoaded(false);
              }}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={["#FFD700", "#FFA500"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.skipButtonGradient}
              >
                <Icon name="play-forward" size={22} color="#000" />
                <Text style={styles.skipButtonText}>SKIP</Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
        </View>
      </Modal>

      {/* Larger Back Button */}
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Image
          source={{ uri: CLOUDINARY_URLS.MISSIONREWARDS.BACK_BUTTON }}
          style={styles.backIcon}
          resizeMode="contain"
        />
      </TouchableOpacity>

      <View style={styles.content}>
        {/* LEFT SIDE */}
        <View style={styles.left}>
          <LinearGradient
            colors={isWeekly ? ["#9D4EDD33", "#00000033"] : ["#4A90E233", "#00000033"]}
            style={styles.typeBadge}
          >
            <Icon name={isWeekly ? "calendar" : "today"} size={16} color={themeColor} />
            <Text style={styles.typeText}>{isWeekly ? "WEEKLY" : "DAILY"} MISSION</Text>
          </LinearGradient>

          {/* Mission Card */}
          <Animated.View style={[styles.missionCardContainer, floatStyle]}>
            {/* Glass Background */}
            {Platform.OS !== "web" ? (
              <BlurView style={styles.glassBg} blurType="dark" blurAmount={20} />
            ) : (
              <View style={[styles.glassBg, { backgroundColor: "rgba(0,0,0,0.5)" }]} />
            )}

            {/* Glow Rim */}
            <LinearGradient
              colors={["transparent", glowColor, themeColor + "88"]}
              style={styles.glowRim}
            />

            {/* Frame */}
            <Image
              source={{
                uri: isWeekly
                  ? CLOUDINARY_URLS.MISSIONREWARDS.WEEK_MISSION_CARD
                  : CLOUDINARY_URLS.MISSIONREWARDS.FRAMETHREE,
              }}
              style={styles.missionFrame}
              resizeMode="contain"
            />

            {/* Status Pill */}
            <View style={styles.statusWrap}>
              <View
                style={[
                  styles.statusPill,
                  localClaimed
                    ? styles.statusClaimed
                    : mission.completed
                    ? styles.statusDone
                    : styles.statusActive,
                ]}
              >
                <Icon
                  name={
                    localClaimed
                      ? "checkmark-done"
                      : mission.completed
                      ? "checkmark"
                      : "time"
                  }
                  size={14}
                  color="#fff"
                />
                <Text style={styles.statusText}>
                  {localClaimed ? "CLAIMED" : mission.completed ? "DONE" : "ACTIVE"}
                </Text>
              </View>
            </View>

            {/* Mission Image */}
            <View style={styles.cardInner}>
              {mission.image ? (
                <Image source={{ uri: mission.image }} style={styles.missionImg} />
              ) : (
                <View style={styles.placeholderIcon}>
                  <Icon name="rocket" size={48} color={themeColor} />
                </View>
              )}
            </View>
          </Animated.View>

          {/* Stars */}
          <Animated.View style={[styles.starsRow, pulseStyle]}>
            {Array.from({ length: mission.stars || 3 }).map((_, i) => (
              <LottieView
                key={i}
                source={require("./Gold Star.json")}
                autoPlay
                loop
                style={styles.starAnim}
              />
            ))}
          </Animated.View>
        </View>

        {/* RIGHT SIDE */}
        <View style={styles.right}>
          <View style={styles.titleRow}>
            <Animated.Text style={[styles.title, titleGlowStyle]}>
              {mission.title}
            </Animated.Text>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[styles.aimBtn, activeTab === 'stats' && styles.aimBtnActive]}
                onPress={() => setActiveTab('stats')}
                activeOpacity={0.8}
              >
                <Icon name="analytics-outline" size={18} color={activeTab === 'stats' ? themeColor : '#fff'} />
                <Text style={[styles.aimBtnText, activeTab === 'stats' && styles.aimBtnTextActive]}>Stats</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.aimBtn, activeTab === 'rewards' && styles.aimBtnActive]}
                onPress={() => setActiveTab('rewards')}
                activeOpacity={0.8}
              >
                <Icon name="gift-outline" size={18} color={activeTab === 'rewards' ? '#FFD700' : '#fff'} />
                <Text style={[styles.aimBtnText, activeTab === 'rewards' && styles.aimBtnTextActive]}>Rewards</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Info Cards Container - Stats and Rewards overlay in same position */}
          <View style={styles.infoCardsContainer}>
            {/* STATS CARD - Themed Glass */}
            <Animated.View style={[styles.infoCard, statsStyle]}>
              <BlurView style={styles.statsBlur} blurType="dark" blurAmount={16} />
              <LinearGradient
                colors={[themeColor + "33", accentColor + "11"]}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.statsInner}>
                <View style={styles.statsGrid}>
                  <View style={styles.statItem}>
                    <Icon name="flag" size={20} color={accentColor} />
                    <Text style={styles.statValue}>{mission.requirement?.target || 0}</Text>
                    <Text style={styles.statLabel}>Target</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Icon name="trending-up" size={20} color="#7ED321" />
                    <Text style={styles.statValue}>{mission.progress}</Text>
                    <Text style={styles.statLabel}>Progress</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Icon name="pie-chart" size={20} color="#FFD700" />
                    <Text style={styles.statValue}>{Math.round(progressPercentage)}%</Text>
                    <Text style={styles.statLabel}>Done</Text>
                  </View>
                </View>

                <View style={styles.progressBar}>
                  <View style={styles.progressBg}>
                    <LinearGradient
                      colors={mission.completed ? ["#7ED321", "#50C878"] : [themeColor, accentColor]}
                      style={{ width: `${progressPercentage}%`, height: "100%" }}
                    />
                  </View>
                </View>
              </View>
            </Animated.View>

            {/* Rewards Card - Show on Hold - Same position as Stats */}
            <Animated.View style={[styles.infoCard, rewardsStyle]}>
              <BlurView style={styles.statsBlur} blurType="dark" blurAmount={16} />
              <LinearGradient
                colors={["#FFD70033", "#FFD70011"]}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.rewardsInner}>
                <View style={styles.rewardsRow}>
                  <View style={styles.rewardItem}>
                    <Animated.View style={rotateStyle}>
                      <Icon name="disc" size={28} color="#FFD700" />
                    </Animated.View>
                    <Text style={styles.rewardAmount}>{mission.rewardCoins}</Text>
                    <Text style={styles.rewardLabel}>Coins</Text>
                  </View>

                  <View style={styles.rewardItem}>
                    <Icon name="flash" size={28} color="#4A90E2" />
                    <Text style={styles.rewardAmount}>{mission.rewardXP}</Text>
                    <Text style={styles.rewardLabel}>XP</Text>
                  </View>

                  {mission.hasNFTReward && mission.nftRewardImage && (
                    <View style={styles.rewardItem}>
                      <Image 
                        source={{ uri: mission.nftRewardImage }} 
                        style={styles.nftRewardImage}
                        resizeMode="contain"
                      />
                      <Text style={styles.rewardLabel}>NFT Reward</Text>
                    </View>
                  )}
                </View>
              </View>
            </Animated.View>
          </View>

          {/* Claim Button */}
          <View style={styles.actionsRow}>
            {mission.completed && !localClaimed ? (
              <TouchableOpacity
                style={styles.claimBtn}
                onPress={handleClaimReward}
                disabled={claiming}
              >
                <LinearGradient colors={["#FFD700", "#FFC107"]} style={styles.claimGradient}>
                  <Icon name="gift" size={20} color="#000" />
                  <Text style={styles.claimText}>
                    {claiming ? "CLAIMING..." : "CLAIM REWARD"}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            ) : localClaimed ? (
              <View style={styles.claimedPill}>
                <Icon name="checkmark-circle" size={22} color="#000" />
                <Text style={styles.claimedText}>CLAIMED</Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>
    </View>
  );
};

export default ViewMissionScreen;