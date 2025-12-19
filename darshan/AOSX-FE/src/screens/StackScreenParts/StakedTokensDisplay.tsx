import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  View,
  Text,
  ImageBackground,
  TouchableOpacity,
  useWindowDimensions,
  ScrollView,
  Image,
  FlatList,
} from "react-native";
import { useFocusEffect } from "../../navigation/useNavigation";
import { useAuth } from "../WaxWallet/context/AuthContext";
import {
  fetchUserTokenStakes,
  claimTokenStake,
  unstakeTokens,
  createTokenStake,
} from "../../services/tokenStakeApi";
import { createStackSuccessStyles } from "./StackStyle/StackSuccess.styles";
import {
  CLAIM_BUTTON,
  UNSTAKE_BUTTON,
} from "./utils/StackScreenConstants";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { RewardModal } from "./components/RewardModal";
import AlertModal from "../../components/AlertModal";
import { CLOUDINARY_URLS } from '../../constants/cloudinary';

const StakedTokensDisplay = () => {
  const { session } = useAuth();
  const { width, height } = useWindowDimensions();
  const styles = useMemo(
    () => createStackSuccessStyles(width, height),
    [width, height]
  );

  const [stakes, setStakes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedStake, setSelectedStake] = useState<any>(null);
  const [showRewardModal, setShowRewardModal] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [alertModal, setAlertModal] = useState<{ visible: boolean; type: 'success' | 'error'; title: string; message: string }>({
    visible: false,
    type: 'success',
    title: '',
    message: ''
  });
  const [confirmUnstake, setConfirmUnstake] = useState(false);

  const USER_ID = session?.accountName || "demo-user";

  const imagePreloadQueue = useRef<string[]>([]);
  const preloadImage = useCallback((uri: string) => {
    if (!uri || imagePreloadQueue.current.includes(uri)) return;
    imagePreloadQueue.current.push(uri);
    Image.prefetch(uri).catch(() => {
      // Silently handle preload failures
    });
  }, []);

  const preloadUIImages = useCallback(() => {
    preloadImage(CLOUDINARY_URLS.STAKESCREEN.bg_image);
    preloadImage(CLOUDINARY_URLS.STAKESCREEN.table_frame);
    preloadImage(CLOUDINARY_URLS.STAKESCREEN.summary_card_frame);
    preloadImage(CLOUDINARY_URLS.STAKESCREEN.card_bg);
    preloadImage(CLAIM_BUTTON);
    preloadImage(UNSTAKE_BUTTON);
  }, [preloadImage]);

  const loadStakes = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchUserTokenStakes(USER_ID);
      setStakes(data);
    } catch (error) {
      console.error("Error loading token stakes:", error);
    } finally {
      setLoading(false);
    }
  }, [USER_ID]);

  useEffect(() => {
    preloadUIImages();
  }, [preloadUIImages]);

  useEffect(() => {
    loadStakes();
  }, [loadStakes]);

  useFocusEffect(
    useCallback(() => {
      loadStakes();
    }, [loadStakes])
  );

  const filteredStakes = useMemo(() => {
    if (showHistory) {
      // Show only claimed stakes
      return stakes.filter(s => s.claimed);
    } else {
      // Show only active and ready stakes
      return stakes.filter(s => !s.claimed);
    }
  }, [stakes, showHistory]);

  const sortedStakes = useMemo(() => {
    // Keep Ready (completed) and Active (not claimed) stakes at the top,
    // and push claimed stakes to the bottom. Within each group sort by startTime desc.
    return [...filteredStakes].sort((a: any, b: any) => {
      const rank = (s: any) => {
        if (s.claimed) return 2; // claimed -> bottom
        if (s.completed) return 0; // completed/ready -> top
        return 1; // active -> top after completed
      };
      const ra = rank(a);
      const rb = rank(b);
      if (ra !== rb) return ra - rb;
      return new Date(b.startTime).getTime() - new Date(a.startTime).getTime();
    });
  }, [filteredStakes]);

  const totals = useMemo(() => {
  return {
    totalStaked: stakes.filter(s => !s.claimed).length,
    activeStakes: stakes.filter(s => !s.claimed).length,
    totalRewards: stakes.reduce((sum, s) => sum + (s.earned || 0), 0),
  };
}, [stakes]);


  const handleClaim = useCallback(async () => {
    if (!selectedStake) return;

    try {
      const result = await claimTokenStake(selectedStake._id);
      setShowRewardModal(false);
      setSelectedStake(null);
      // Ensure data is refreshed to reflect claimed status
      await loadStakes();
      // Show success after data is refreshed
      setAlertModal({
        visible: true,
        type: 'success',
        title: 'Success!',
        message: `Claimed: ${result.earned.toFixed(10)} AOSX tokens!`
      });
    } catch (error: any) {
      setAlertModal({
        visible: true,
        type: 'error',
        title: 'Error',
        message: error.response?.data?.message || "Failed to claim stake"
      });
    }
  }, [selectedStake, loadStakes]);

  const handleUnstake = useCallback(() => {
    if (!selectedStake) return;
    setConfirmUnstake(true);
  }, [selectedStake]);

  const confirmUnstakeAction = useCallback(async () => {
    try {
      const result = await unstakeTokens(selectedStake._id);
      setShowRewardModal(false);
      setSelectedStake(null);
      setConfirmUnstake(false);
      setAlertModal({
        visible: true,
        type: 'success',
        title: 'Unstaked!',
        message: `Earned: ${result.earned.toFixed(10)} AOSX tokens`
      });
      await loadStakes();
    } catch (error: any) {
      setConfirmUnstake(false);
      setAlertModal({
        visible: true,
        type: 'error',
        title: 'Error',
        message: error.response?.data?.message || "Failed to unstake"
      });
    }
  }, [selectedStake, loadStakes]);

  const handleRowClick = useCallback((stake: any) => {
    const modalStake = {
      ...stake,
      nft: {
        asset_id: `token-${stake._id}`,
        name: `${stake.amount} AOSX Tokens`,
        image: "https://via.placeholder.com/150?text=AOSX"
      },
      principal: stake.amount
    };
    setSelectedStake(modalStake);
    setShowRewardModal(true);
  }, []);

  const handleClaimPress = useCallback(async (stake: any) => {
    try {
      // Claim the reward
      const claimResult = await claimTokenStake(stake._id);
      
      // Reload stakes to reflect claimed status
      await loadStakes();
      
      // Show success alert
      setAlertModal({
        visible: true,
        type: 'success',
        title: 'Success!',
        message: `Claimed: ${claimResult.earned.toFixed(10)} AOSX tokens!`
      });
    } catch (error: any) {
      console.error("Claim error:", error);
      setAlertModal({
        visible: true,
        type: 'error',
        title: 'Error',
        message: error.response?.data?.message || error.message || "Failed to claim stake"
      });
    }
  }, [loadStakes, USER_ID]);

  const handleUnstakePress = useCallback((stake: any) => {
    const modalStake = {
      ...stake,
      nft: {
        asset_id: `token-${stake._id}`,
        name: `${stake.amount} AOSX Tokens`,
        image: "https://via.placeholder.com/150?text=AOSX"
      },
      principal: stake.amount
    };
    setSelectedStake(modalStake);
    setConfirmUnstake(true);
  }, []);

  const formatDate = useCallback((dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString('en-US', { hour12: false });
  }, []);

  const renderStakeRow = useCallback((item: { item: any; index: number }) => {
    const stake = item.item;
    return (
      <TouchableOpacity
        style={styles.tableRow}
        onPress={() => handleRowClick(stake)}
        activeOpacity={0.7}
      >
        <Text style={styles.cellDate}>
          {formatDate(stake.startTime)}
        </Text>

        <Text style={styles.celltokens}>{stake.amount}</Text>

        <Text style={styles.cellReward}>
          {stake.earned?.toFixed(10) || "0.0000000000"}
        </Text>

        <Text style={styles.cellStatus}>
          {stake.claimed ? "Claimed" : stake.completed ? "Ready" : "Active"}
        </Text>

        <View style={styles.actionCell}>
          {!stake.claimed && stake.completed && (
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                handleClaimPress(stake);
              }}
              style={[
                styles.actionButton,
                {
                  zIndex: 3,
                  elevation: 6,
                  height: Math.max(40, height * 0.06),
                  marginVertical: 0,
                  position: 'relative',
                },
              ]}
              activeOpacity={0.8}
            >
              <ImageBackground
                source={{ uri: CLOUDINARY_URLS.STAKESCREEN.claim_button }}
                style={{
                  width: '100%',
                  height: Math.max(40, height * 0.2),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                imageStyle={{
                  width: '100%',
                  height: '100%',
                  resizeMode: 'stretch',
                }}
              />
            </TouchableOpacity>
          )}

          {!stake.claimed && stake.completed && (
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                handleUnstakePress(stake);
              }}
              style={[
                styles.actionButton,
                {
                  zIndex: 1,
                  elevation: 2,
                  height: Math.max(40, height * 0.06),
                  marginVertical: 0,
                  position: 'relative',
                },
              ]}
              activeOpacity={0.8}
            >
              <ImageBackground
                source={{ uri: CLOUDINARY_URLS.STAKESCREEN.unstake_button }}
                style={{
                  width: '100%',
                  height: Math.max(40, height * 0.2),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                imageStyle={{
                  width: '100%',
                  height: '110%',
                  resizeMode: 'stretch',
                }}
              />
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    );
  }, [styles, formatDate, handleRowClick, handleClaimPress, handleUnstakePress, height]);

  return (
    <View style={styles.container}>
      <Image
              source={{ uri: CLOUDINARY_URLS.STAKESCREEN.bg_image }}
              style={styles.backgroundMedia}
              resizeMode="cover"
            />

      <View style={styles.overlay} />

      <View style={styles.content}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryCardsWrapper}>
            <ImageBackground
              source={{ uri: CLOUDINARY_URLS.STAKESCREEN.summary_card_frame }}
              style={styles.summaryCard}
              imageStyle={{ resizeMode: 'stretch' }}
            >
              <View style={styles.summaryCardContent}>
                <View style={styles.summaryTextBlock}>
                  <Text style={styles.summaryTitle}>Total Staked</Text>
                  <Text style={styles.summaryValue}>{totals.totalStaked.toFixed(2)}</Text>
                </View>
              </View>
            </ImageBackground>

            <ImageBackground
              source={{ uri: CLOUDINARY_URLS.STAKESCREEN.summary_card_frame }}
              style={styles.summaryCard}
              imageStyle={{ resizeMode: 'stretch' }}
            >
              <View style={styles.summaryCardContent}>
                <View style={styles.summaryTextBlock}>
                  <Text style={styles.summaryTitle}>Active Stakes</Text>
                  <Text style={styles.summaryValue}>{totals.activeStakes}</Text>
                </View>
              </View>
            </ImageBackground>

            <ImageBackground
              source={{ uri: CLOUDINARY_URLS.STAKESCREEN.summary_card_frame }}
              style={styles.summaryCard}
              imageStyle={{ resizeMode: 'stretch' }}
            >
              <View style={styles.summaryCardContent}>
                <View style={styles.summaryTextBlock}>
                  <Text style={styles.summaryTitle}>Total Rewards</Text>
                  <Text style={styles.summaryValue}>
                    {totals.totalRewards.toFixed(4)}
                  </Text>
                </View>
              </View>
            </ImageBackground>
          </View>

          {/* History Button */}
          <TouchableOpacity
            style={styles.historyButton}
            onPress={() => setShowHistory(!showHistory)}
            activeOpacity={0.8}
          >
            <Image
              source={{ uri: CLOUDINARY_URLS.STAKESCREEN.history_button }}
              style={styles.historyButtonImage}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.tableContainer}>
          <View style={styles.tableInner}>
            <View style={styles.tableHeader}>
              <Text style={styles.headerDate}>Date</Text>
              <Text style={styles.headerNFT}>Amount</Text>
              <Text style={styles.headerReward}>Reward</Text>
              <Text style={styles.headerStatus}>Status</Text>
              <Text style={styles.headerAction}>Action</Text>
            </View>

            <FlatList
              data={sortedStakes}
              renderItem={renderStakeRow}
              keyExtractor={(item) => item._id}
              initialNumToRender={10}
              maxToRenderPerBatch={10}
              updateCellsBatchingPeriod={50}
              style={styles.tableBody}
              showsVerticalScrollIndicator={false}
            />
          </View>

          {/* Frame Overlay */}
          <View style={styles.tableFrameOverlay} pointerEvents="none">
            <Image
              source={{ uri: CLOUDINARY_URLS.STAKESCREEN.table_frame }}
              style={{ width: "100%", height: "100%" }}
              resizeMode="stretch"
            />
          </View>
        </View>
      </View>

      <RewardModal
        visible={showRewardModal}
        stake={selectedStake}
        onClose={() => {
          setShowRewardModal(false);
          setSelectedStake(null);
        }}
        onClaim={handleClaim}
        onUnstake={handleUnstake}
      />

      {/* Alert Modal */}
      <AlertModal
        visible={alertModal.visible}
        type={alertModal.type}
        title={alertModal.title}
        message={alertModal.message}
        onClose={() => setAlertModal({ ...alertModal, visible: false })}
        buttonText="OK"
      />

      {/* Confirm Unstake Modal */}
      <AlertModal
        visible={confirmUnstake}
        type="error"
        title="Unstake Early?"
        message="You will only receive rewards for the elapsed time. Continue?"
        onClose={confirmUnstakeAction}
        onDismiss={() => setConfirmUnstake(false)}
        buttonText="Unstake"
      />
    </View>
  );
};

export default StakedTokensDisplay;
