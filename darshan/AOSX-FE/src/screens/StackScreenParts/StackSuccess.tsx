import React, { useMemo, useState, useCallback, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useNavigation } from "../../navigation/useNavigation";
import {
  View,
  Text,
  Image,
  ImageBackground,
  TouchableOpacity,
  useWindowDimensions,
  ScrollView,
} from "react-native";
import Video from "react-native-video";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { createStackSuccessStyles } from "./StackStyle/StackSuccess.styles";
import {
  STACK_BACK,
  STACK_SUMMARYCARD,
  CLAIM_BUTTON,
  UNSTAKE_BUTTON,
} from "./utils/StackScreenConstants";
import LinearGradient from "react-native-linear-gradient";


const StakeSuccess = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const styles = useMemo(
    () => createStackSuccessStyles(width, height),
    [width, height]
  );

  const [showCelebration, setShowCelebration] = useState(false);
  const [showRewardPopup, setShowRewardPopup] = useState(false);
  const [rewardAmount, setRewardAmount] = useState(0);
  const [videoKey, setVideoKey] = useState(0);

  const [records, setRecords] = useState<any[]>([]);
  const [pendingAction, setPendingAction] = useState<{
    id: string;
    status: "Claimed" | "Unstaked" | null;
  } | null>(null);

  const loadRecords = useCallback(async () => {
    try {
      const prev = await AsyncStorage.getItem("stake_records");
      const list = prev ? JSON.parse(prev) : [];
      setRecords(Array.isArray(list) ? list : []);
    } catch {
      setRecords([]);
    }
  }, []);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  useFocusEffect(
    useCallback(() => {
      loadRecords();
    }, [loadRecords])
  );

  const totals = useMemo(() => {
    return {
      totalStaked: records.reduce((sum, r) => sum + (Number(r.amount) || 0), 0),
      totalPending: records.reduce(
        (sum, r) => sum + (Number(r.pendingReward) || 0),
        0
      ),
    };
  }, [records]);

  const handleClaim = useCallback(async (id: string, reward: number) => {
    setRewardAmount(reward);
    setPendingAction({ id, status: "Claimed" });
    setShowCelebration(true);
    setVideoKey((k) => k + 1);
  }, []);

  const handleUnstake = useCallback(async (id: string) => {
    setRewardAmount(0);
    setPendingAction({ id, status: "Unstaked" });
    setShowCelebration(true);
    setVideoKey((k) => k + 1);
  }, []);

  const handleProgress = async ({ currentTime, seekableDuration }: any) => {
    if (seekableDuration > 0 && seekableDuration - currentTime <= 0.1) {
      setShowCelebration(false);
      setShowRewardPopup(true);

      if (pendingAction) {
        const updated = records.map((r) =>
          r.id === pendingAction.id ? { ...r, status: pendingAction.status } : r
        );
        setRecords(updated);
        await AsyncStorage.setItem("stake_records", JSON.stringify(updated));
      }

      setPendingAction(null);
    }
  };

  return (
    <View style={styles.container}>

      {/* Background Media (Video or Image fallback) */}
      {showCelebration ? (
        <Video
          key={videoKey}
          source={{
            uri: "https://res.cloudinary.com/dafbo82ya/video/upload/v1763620982/Firefly_Add_soft_magical_motion_inside_the_forest._The_glowing_blue_orb_at_the_center_begins_pulsing_fgpvp0.mp4",
          }}
          style={styles.backgroundMedia}
          resizeMode="cover"
          paused={false}
          repeat={false}
          onProgress={handleProgress}
        />
      ) : (
        <Image
          source={{
            uri: "https://res.cloudinary.com/dafbo82ya/image/upload/v1763618163/Gemini_Generated_Image_dvkfkwdvkfkwdvkf_i80qmx.png",
          }}
          style={styles.backgroundMedia}
          resizeMode="cover"
        />
      )}

      <View style={styles.overlay} />

      <View style={styles.content}>

        {/* ================= UI HIDDEN DURING VIDEO ================= */}
        {!showCelebration && !showRewardPopup && (
          <>
            {/* Summary Row */}
            <View style={styles.summaryRow}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <Image source={{ uri: STACK_BACK }} style={styles.backButtonImage} resizeMode="contain" />
              </TouchableOpacity>

              <View style={styles.summaryCardsWrapper}>
                <ImageBackground source={{ uri: STACK_SUMMARYCARD }} style={styles.summaryCard} imageStyle={styles.summaryCardImage}>
                  <View style={styles.summaryCardContent}>
                    <Icon name="wallet" size={width * 0.028} color="#fff" />
                    <View style={styles.summaryTextBlock}>
                      <Text style={styles.summaryTitle}>Balance</Text>
                      <Text style={styles.summaryValue}>000</Text>
                    </View>
                  </View>
                </ImageBackground>

                <ImageBackground source={{ uri: STACK_SUMMARYCARD }} style={styles.summaryCard} imageStyle={styles.summaryCardImage}>
                  <View style={styles.summaryCardContent}>
                    <Icon name="lock-check" size={width * 0.028} color="#fff" />
                    <View style={styles.summaryTextBlock}>
                      <Text style={styles.summaryTitle}>Total Staked</Text>
                      <Text style={styles.summaryValue}>{totals.totalStaked}</Text>
                    </View>
                  </View>
                </ImageBackground>

                <ImageBackground source={{ uri: STACK_SUMMARYCARD }} style={styles.summaryCard} imageStyle={styles.summaryCardImage}>
                  <View style={styles.summaryCardContent}>
                    <Icon name="clock-alert" size={width * 0.028} color="#fff" />
                    <View style={styles.summaryTextBlock}>
                      <Text style={styles.summaryTitle}>Total Pending</Text>
                      <Text style={styles.summaryValue}>{totals.totalPending}</Text>
                    </View>
                  </View>
                </ImageBackground>
              </View>
            </View>

            {/* Table */}
          

            {/* Table */}
{/* Table */}
<ImageBackground
  source={{
    uri: "https://res.cloudinary.com/dafbo82ya/image/upload/v1764062970/Gemini_Generated_Image_wf5f0wf5f0wf5f0w-removebg-preview_xxa66d.png",
  }}
  style={styles.tableContainer}
  imageStyle={styles.tableBorderImage}
>
  {/* 👇 This wrapper keeps header/rows inside the frame */}
  <View style={styles.tableInner}>
    <View style={styles.tableHeader}>
      <Text style={styles.headerText}>Date</Text>
      <Text style={styles.headerText}>Amount</Text>
      <Text style={styles.headerText}>Reward</Text>
      <Text style={styles.headerText}>Status</Text>
      <Text style={styles.headerText}>Action</Text>
    </View>

    <ScrollView style={styles.tableBody} showsVerticalScrollIndicator={false}>
      {records.map((r) => (
        <View key={r.id} style={styles.tableRow}>
          <Text style={styles.cellText}>{r.date}</Text>
          <Text style={styles.cellText}>{r.amount}</Text>
          <Text style={styles.cellText}>{r.pendingReward}</Text>
          <Text style={styles.cellText}>{r.status || "Active"}</Text>

          <View style={styles.actionCell}>
            {/* Claim Button */}
            <TouchableOpacity
              onPress={() => handleClaim(r.id, r.pendingReward)}
              style={styles.actionButton}
              activeOpacity={0.8}
            >
              <ImageBackground
                source={{ uri: CLAIM_BUTTON }}
                style={styles.actionButton}
                imageStyle={styles.actionButtonImage}
              />
            </TouchableOpacity>

            {/* Unstake Button */}
            <TouchableOpacity
              onPress={() => handleUnstake(r.id)}
              style={styles.actionButton}
              activeOpacity={0.8}
            >
              <ImageBackground
                source={{ uri: UNSTAKE_BUTTON }}
                style={styles.actionButton}
                imageStyle={styles.actionButtonImage}
              />
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  </View>
</ImageBackground>



          </>
        )}

        {/* ================= POPUP AFTER VIDEO ================= */}
        {showRewardPopup && (
          <View style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
            justifyContent: "center",
            alignItems: "center",
          }}>
            <View style={{
              backgroundColor: "#1B3C53",
              padding: width * 0.02,
              borderRadius: 20,
              width: width * 0.45,
              alignItems: "center",
              borderWidth: 2,
              borderColor: "#8ABEB9",
            }}>
              <Text style={{
                color: "#A4CCD9",
                fontSize: width * 0.02,
                fontWeight: "900",
                marginBottom: 10,
              }}>
                🎉 Wohoo!
              </Text>

              <Text style={{
                color: "#fff",
                fontSize: width * 0.02,
                fontWeight: "900",
                textAlign: "center",
              }}>
                You {pendingAction?.status === "Unstaked" ? "unstaked successfully!" : `claimed ${rewardAmount} rewards!`}
              </Text>

              <TouchableOpacity
                onPress={() => setShowRewardPopup(false)}
                style={{
                  marginTop: 20,
                  backgroundColor: "#A4CCD9",
                  paddingVertical: 10,
                  paddingHorizontal: 20,
                  borderRadius: 10,
                }}
              >
                <Text style={{ color: "#1B3C53", fontWeight: "900", fontSize: 16 }}>
                  BACK
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

      </View>
    </View>
  );
};

export default StakeSuccess;
