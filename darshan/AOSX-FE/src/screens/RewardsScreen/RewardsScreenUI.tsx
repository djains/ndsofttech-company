import React, { useMemo } from "react";
import {
  View,
  Image,
  Text,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
} from "react-native";
import LottieView from "lottie-react-native";
import styles from "./RewardsScreenStyles";
import { CLOUDINARY_URLS } from "../../constants/cloudinary";
import { DAYS_LABELS } from "./RewardsScreenHelpers";
import AlertModal from "../../components/AlertModal";
import { WalletConnectionModal } from "../HomeScreen/components";
import { useAuth } from "../WaxWallet/context/AuthContext";
import type { RewardsResponse, ClaimResponse } from "./services/rewardsApi";
import type { AlertModalState } from "./RewardsScreenLogic";

type RewardsScreenUIProps = {
  hasLoadedOnce: boolean;
  isLoading: boolean;
  authLoading: boolean;
  rewardsData: RewardsResponse | null;
  selectedToggle: "free" | "premium";
  showModal: boolean;
  claimedReward: ClaimResponse["claimed"] | null;
  selectedDay: number;
  nftsLoading: boolean;
  showUpgradeModal: boolean;
  upgrading: boolean;
  alertModal: AlertModalState;
  showWalletModal: boolean;
  forceShowUI: boolean;
  handleModalClose: () => void;
  handleChestClick: (dayIndex: number) => void;
  handleUpgradeToPremium: () => void;
  handleToggleChange: (toggle: "free" | "premium") => void;
  handleWalletConnect: () => Promise<void>;
  setAlertModal: React.Dispatch<React.SetStateAction<AlertModalState>>;
  setShowUpgradeModal: (show: boolean) => void;
  setShowWalletModal: (show: boolean) => void;
  navigation: any;
};

export const RewardsScreenUI: React.FC<RewardsScreenUIProps> = ({
  hasLoadedOnce,
  isLoading,
  authLoading,
  rewardsData,
  selectedToggle,
  showModal,
  claimedReward,
  selectedDay,
  nftsLoading,
  showUpgradeModal,
  upgrading,
  alertModal,
  showWalletModal,
  forceShowUI,
  handleModalClose,
  handleChestClick,
  handleUpgradeToPremium,
  handleToggleChange,
  handleWalletConnect,
  setAlertModal,
  setShowUpgradeModal,
  setShowWalletModal,
  navigation,
}) => {
  const { loginWithAnchor, isLoading: walletAuthLoading, session, cancelAuthentication, error: authError, clearError } = useAuth();
  const frameUrl = useMemo(
    () =>
      selectedToggle === "free"
        ? CLOUDINARY_URLS.REWARDS.FREE_REWARD_FRAME
        : CLOUDINARY_URLS.REWARDS.PREMIUM_REWARD_FRAME,
    [selectedToggle]
  );

  const boxUrl = useMemo(
    () =>
      selectedToggle === "free"
        ? CLOUDINARY_URLS.REWARDS.FREE_REWARD_BOX
        : CLOUDINARY_URLS.REWARDS.PREMIUM_REWARD_BOX,
    [selectedToggle]
  );

  // Loading state - VERY restrictive loading condition to prevent infinite loading
  // Only show loading if we're in the initial auth loading phase AND haven't been forced to show UI
  const shouldShowLoading = !forceShowUI && !hasLoadedOnce && authLoading && isLoading && !rewardsData;

  if (shouldShowLoading) {
    return (
      <View style={styles.container}>
        <Image
          style={styles.backgroundVideo}
          source={{ uri: CLOUDINARY_URLS.REWARDS.BG_IMAGE }}
        />
        <View style={styles.background}>
          <Text style={{ color: "#fff", marginTop: 50, fontSize: 20 }}>
            Loading Daily Rewards…
          </Text>
        </View>
      </View>
    );
  }

  // If we have no rewards data, create fallback data immediately
  const displayData = rewardsData || {
    walletId: 'no-wallet',
    isSubscribed: false,
    currentDay: 1,
    days: Array.from({ length: 7 }, (_, i) => ({
      day: i + 1,
      free: {
        tokenAmount: 100 + (i * 50),
        nftImage1: '',
        nftImage2: '',
        status: 'locked' as const
      },
      premium: {
        tokenAmount: 200 + (i * 100),
        nftImage1: '',
        nftImage2: '',
        status: 'locked' as const
      }
    }))
  };

  return (
    <>
    <View style={styles.container}>
      <Image
        source={{ uri: CLOUDINARY_URLS.REWARDS.BG_IMAGE }}
        style={styles.backgroundVideo}
      />

      {/* Birds Animation - Behind all cards */}
      <LottieView
        source={require("./animations/reward_birds_animation.json")}
        autoPlay
        loop
        style={styles.birdsAnimation}
        speed={0.8}
        hardwareAccelerationAndroid
        renderMode="HARDWARE"
      />

      <View style={styles.background}>
        {/* Banner */}
        <Image
          source={{ uri: CLOUDINARY_URLS.REWARDS.DAILY_REWARDS }}
          style={styles.dailyRewardsBanner}
          resizeMode="contain"
        />

        {/* Close */}
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => navigation.navigate("Home" as never)}
        >
          <Image
            source={{ uri: CLOUDINARY_URLS.REWARDS.XBUTTON }}
            style={styles.closeButtonImage}
          />
        </TouchableOpacity>

        {/* Fantasy Toggle Bar with Free and Premium */}
        <View style={styles.leftButtonsContainer}>
          {/* Free Button */}
          <TouchableOpacity
            style={[
              styles.freeButton,
              selectedToggle === "free" && styles.selectedButton,
            ]}
            onPress={() => handleToggleChange("free")}
          >
            {selectedToggle === "free" && (
              <LottieView
                source={require("./animations/Red_Pulsing_Dot.json")}
                autoPlay
                loop
                style={styles.buttonPulseAnimation}
              />
            )}
            <Image
              source={{ uri: CLOUDINARY_URLS.REWARDS.FREE }}
              style={[
                styles.freeButtonImage,
                selectedToggle === "free" && styles.selectedButtonImage,
              ]}
              resizeMode="contain"
            />
          </TouchableOpacity>

          {/* Premium Button */}
          <TouchableOpacity
            style={[
              styles.premiumButton,
              selectedToggle === "premium" && styles.selectedButton,
            ]}
            onPress={() => handleToggleChange("premium")}
          >
            {selectedToggle === "premium" && (
              <LottieView
                source={require("./animations/Red_Pulsing_Dot.json")}
                autoPlay
                loop
                style={styles.buttonPulseAnimation}
              />
            )}
            <Image
              source={{ uri: CLOUDINARY_URLS.REWARDS.PREMIUM }}
              style={[
                styles.premiumButtonImage,
                selectedToggle === "premium" && styles.selectedButtonImage,
              ]}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>

        {/* Cards */}
        <View style={styles.cardsContainer}>
          <View style={styles.leftSection}>
            <View style={styles.topRow}>
              {[0, 1, 2].map((index) => {
                if (!displayData?.days?.[index]) return null;
                const day = displayData.days[index];
                const isClaimed =
                  selectedToggle === "free"
                    ? day.free.status === "claimed"
                    : day.premium.status === "claimed";
                const isAvailable =
                  selectedToggle === "free"
                    ? day.free.status === "available"
                    : day.premium.status === "available";
                const showLightEffect = session?.accountName && isAvailable;

                return (
                  <TouchableOpacity
                    key={index}
                    style={[styles.cardBox, isClaimed && styles.claimedCard]}
                    onPress={() => handleChestClick(index)}
                  >
                    <Image
                      source={{ uri: frameUrl }}
                      style={[styles.cardImage, isClaimed && styles.claimedImage]}
                      resizeMode="contain"
                    />

                    {showLightEffect && (
                      <LottieView
                        source={require("./animations/light_effect.json")}
                        autoPlay
                        loop
                        style={styles.lightEffect}
                      />
                    )}

                    <Image
                      source={{ uri: boxUrl }}
                      style={styles.chestOverlay}
                      resizeMode="contain"
                    />

                    {!isClaimed && (
                      <Text style={styles.dayText}>{DAYS_LABELS[index]}</Text>
                    )}

                    {isClaimed && (
                      <View style={styles.claimedOverlay}>
                        <Text style={styles.claimedText}>✓</Text>
                        <Text style={styles.claimedLabel}>CLAIMED</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.bottomRow}>
              {[3, 4, 5].map((index) => {
                if (!displayData?.days?.[index]) return null;
                const day = displayData.days[index];
                const isClaimed =
                  selectedToggle === "free"
                    ? day.free.status === "claimed"
                    : day.premium.status === "claimed";
                const isAvailable =
                  selectedToggle === "free"
                    ? day.free.status === "available"
                    : day.premium.status === "available";
                const showLightEffect = session?.accountName && isAvailable;

                return (
                  <TouchableOpacity
                    key={index}
                    style={[styles.cardBox, isClaimed && styles.claimedCard]}
                    onPress={() => handleChestClick(index)}
                  >
                    <Image
                      source={{ uri: frameUrl }}
                      style={[styles.cardImage, isClaimed && styles.claimedImage]}
                      resizeMode="contain"
                    />

                    {showLightEffect && (
                      <LottieView
                        source={require("./animations/light_effect.json")}
                        autoPlay
                        loop
                        style={styles.lightEffect}
                      />
                    )}

                    <Image
                      source={{ uri: boxUrl }}
                      style={styles.chestOverlay}
                      resizeMode="contain"
                    />

                    {!isClaimed && (
                      <Text style={styles.dayText}>{DAYS_LABELS[index]}</Text>
                    )}

                    {isClaimed && (
                      <View style={styles.claimedOverlay}>
                        <Text style={styles.claimedText}>✓</Text>
                        <Text style={styles.claimedLabel}>CLAIMED</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Day 7 - Large card on the right */}
          <TouchableOpacity
            style={[
              styles.day7Card,
              displayData?.days[6] &&
                (selectedToggle === "free"
                  ? displayData.days[6].free.status === "claimed"
                  : displayData.days[6].premium.status === "claimed") &&
                styles.claimedCard,
            ]}
            onPress={() => handleChestClick(6)}
          >
            <View style={styles.day7Glow} />
            <Image
              source={{ uri: frameUrl }}
              style={[
                styles.cardImage,
                displayData?.days[6] &&
                  (selectedToggle === "free"
                    ? displayData.days[6].free.status === "claimed"
                    : displayData.days[6].premium.status === "claimed") &&
                  styles.claimedImage,
              ]}
              resizeMode="contain"
            />
            {session?.accountName && displayData?.days[6] &&
              (selectedToggle === "free"
                ? displayData.days[6].free.status === "available"
                : displayData.days[6].premium.status === "available") && (
              <LottieView
                source={require("./animations/light_effect.json")}
                autoPlay
                loop
                style={styles.day7LightEffect}
              />
            )}
            <Image
              source={{ uri: boxUrl }}
              style={styles.day7ChestOverlay}
              resizeMode="contain"
            />
            {!(displayData?.days[6] &&
              (selectedToggle === "free"
                ? displayData.days[6].free.status === "claimed"
                : displayData.days[6].premium.status === "claimed")) && (
              <Text style={styles.day7Text}>{DAYS_LABELS[6]}</Text>
            )}
            {displayData?.days[6] &&
              (selectedToggle === "free"
                ? displayData.days[6].free.status === "claimed"
                : displayData.days[6].premium.status === "claimed") && (
                <View style={styles.claimedOverlay}>
                  <Text style={styles.claimedText}>✓</Text>
                  <Text style={styles.claimedLabel}>CLAIMED</Text>
                </View>
              )}
          </TouchableOpacity>
        </View>

        {/* Claimed Modal */}
        <Modal visible={showModal} transparent animationType="fade">
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={handleModalClose}
          >
            <TouchableOpacity
              style={styles.modalContainer}
              activeOpacity={1}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={styles.modalHeader}>
                <Text style={styles.modalHeaderTitle}>🎉 Reward Claimed!</Text>
                <TouchableOpacity onPress={handleModalClose}>
                  <Text style={styles.modalCloseButtonText}>✕</Text>
                </TouchableOpacity>
              </View>

              {claimedReward && (
                <>
                  <Text style={styles.modalDayText}>{DAYS_LABELS[selectedDay]}</Text>

                  <View style={styles.rewardRow}>
                    <View style={styles.rewardBox}>
                      <Text style={styles.rewardLabel}>Tokens</Text>
                      <Text style={styles.rewardValue}>
                        {claimedReward.tokenAmount.toFixed(2)} AOSX
                      </Text>
                    </View>

                    {nftsLoading ? (
                      <ActivityIndicator size="large" color="#FFD700" />
                    ) : claimedReward.nfts?.length ? (
                      <View style={styles.rewardBox}>
                        {claimedReward.nfts.map((nft, i) => (
                          <Image
                            key={i}
                            source={{ uri: nft.nftImageurl }}
                            style={styles.nftPreview}
                          />
                        ))}
                      </View>
                    ) : null}
                  </View>

                  <TouchableOpacity
                    onPress={handleModalClose}
                    style={styles.modalButton}
                  >
                    <Text style={styles.modalButtonText}>Claim!</Text>
                  </TouchableOpacity>
                </>
              )}
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>

        {/* Upgrade modal */}
        <Modal
          visible={showUpgradeModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowUpgradeModal(false)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setShowUpgradeModal(false)}
          >
            <TouchableOpacity
              style={styles.modalContainer}
              activeOpacity={1}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={styles.modalHeader}>
                <Text style={styles.modalHeaderTitle}>👑 Upgrade to Premium</Text>
                <TouchableOpacity onPress={() => setShowUpgradeModal(false)}>
                  <Text style={styles.modalCloseButtonText}>✕</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.upgradeDescription}>
                Unlock premium rewards with higher token amounts and exclusive
                NFTs!
              </Text>

              <View style={styles.modalButtonRow}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.upgradeButton]}
                  onPress={handleUpgradeToPremium}
                  disabled={upgrading}
                >
                  <Text style={styles.modalButtonText}>
                    {upgrading ? "Upgrading..." : "Upgrade Now"}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setShowUpgradeModal(false)}
                  disabled={upgrading}
                >
                  <Text style={styles.cancelButtonText}>Maybe Later</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>

       
      </View>
    </View>
    
    {/* AlertModal outside main container for full-screen coverage */}
    <AlertModal
      visible={alertModal.visible}
      type={alertModal.type}
      title={alertModal.title}
      message={alertModal.message}
      onClose={() => {
        alertModal.onClose?.() ??
          setAlertModal((prev) => ({ ...prev, visible: false }));
      }}
      onDismiss={() => {
        // Just close the alert modal without triggering the custom onClose
        setAlertModal((prev) => ({ ...prev, visible: false }));
      }}
    />

    {/* Wallet Connection Modal */}
    <WalletConnectionModal
      visible={showWalletModal}
      onClose={() => {
        if (walletAuthLoading) {
          // If authentication is in progress, cancel it
          cancelAuthentication();
        }
        setShowWalletModal(false);
      }}
      onConnectAnchor={handleWalletConnect}
      isConnecting={walletAuthLoading}
    />
    </>
  );
};
