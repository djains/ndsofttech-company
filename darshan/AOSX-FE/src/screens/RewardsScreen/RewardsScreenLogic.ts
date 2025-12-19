import { useState, useCallback, useRef, useEffect } from "react";
import { Animated } from "react-native";
import { useNavigation, useFocusEffect } from "../../navigation/useNavigation";
import { useAuth } from "../WaxWallet/context/AuthContext";
import {
  fetchUserRewards,
  claimReward,
  type RewardsResponse,
  type ClaimResponse,
} from "./services/rewardsApi";
import { RewardsCache } from "./reward_services/rewardsCache";
import { getApiBaseUrl } from "../../config/api";
import { preloadRewardsAssets } from "./RewardsScreenHelpers";

export type AlertModalState = {
  visible: boolean;
  type: "success" | "error" | "info";
  title: string;
  message: string;
  onClose: undefined | (() => void);
};

export const useRewardsLogic = () => {
  const navigation = useNavigation();
  const { session, isLoading: authLoading, error: authError, loginWithAnchor } = useAuth();

  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [isLoading, setIsLoading] = useState(false); // Start with false to be less aggressive
  const [forceShowUI, setForceShowUI] = useState(false);
  const [rewardsData, setRewardsData] = useState<RewardsResponse | null>(null);
  const [selectedToggle, setSelectedToggle] = useState<"free" | "premium">("free");

  const [showModal, setShowModal] = useState(false);
  const [claimedReward, setClaimedReward] = useState<ClaimResponse["claimed"] | null>(null);
  const [selectedDay, setSelectedDay] = useState(0);
  const [nftsLoading, setNftsLoading] = useState(false);
  const [claiming, setClaiming] = useState(false);

  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [upgrading, setUpgrading] = useState(false);

  const [alertModal, setAlertModal] = useState<AlertModalState>({
    visible: false,
    type: "info",
    title: "",
    message: "",
    onClose: undefined,
  });

  const [showWalletModal, setShowWalletModal] = useState(false);

  const walletId = session?.accountName ?? null;
  const togglePosition = useRef(new Animated.Value(0)).current;
  const previousWalletRef = useRef<string | null>(null);


  // Preload images once
  useEffect(() => {
    preloadRewardsAssets();
  }, []);

  // Reset state when wallet address changes (login/logout)
  useEffect(() => {
    if (previousWalletRef.current !== walletId) {
      console.log('[REWARDS] Wallet changed, resetting state and fetching fresh data');
      setHasLoadedOnce(false);
      setRewardsData(null);
      setIsLoading(false); // Reset loading state
      previousWalletRef.current = walletId;
    }
  }, [walletId]);

  // Load rewards
  const loadRewards = useCallback(
    async (forceRefresh = false) => {

      
      try {
        // Set loading state if this is the first load or force refresh
        if (!hasLoadedOnce || forceRefresh) {
          setIsLoading(true);
        }

        // Show rewards for all users, even without wallet connection
        if (!walletId) {
          // User without wallet connected - show locked rewards
          setRewardsData({
            walletId: 'no-wallet',
            isSubscribed: false,
            currentDay: 1,
            days: Array.from({ length: 7 }, (_, i) => ({
              day: i + 1,
              free: {
                tokenAmount: 100 + (i * 50), // Show actual token amounts
                nftImage1: '',
                nftImage2: '',
                status: 'locked' as const
              },
              premium: {
                tokenAmount: 200 + (i * 100), // Show actual premium amounts
                nftImage1: '',
                nftImage2: '',
                status: 'locked' as const
              }
            }))
          });
          setIsLoading(false);
          setHasLoadedOnce(true);
          return;
        }

        // Try to fetch user rewards if we have a wallet
        const data = await fetchUserRewards(walletId, forceRefresh);
        setRewardsData(data);
        setHasLoadedOnce(true);

      } catch (error: any) {
        console.error("[REWARDS] load error:", error);
        
        // Set fallback data to prevent blank screen
        setRewardsData({
          walletId: walletId || 'no-wallet',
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
        });
        setHasLoadedOnce(true);
        
        // Only show error alert if it's not a wallet/guest related error
        if (!error.message?.includes('wallet') && !error.message?.includes('guest')) {
          setAlertModal({
            visible: true,
            type: "error",
            title: "Connection Error",
            message: "Unable to load rewards. Please check your internet connection and try again.",
            onClose: undefined,
          });
        }
      } finally {
        setIsLoading(false);
        setHasLoadedOnce(true);
      }
    },
    [walletId, hasLoadedOnce]
  );

  // Initial load - force refresh when wallet changes
  useEffect(() => {
    if (!authLoading) {
      // Force refresh to get fresh data from backend
      loadRewards(true);
    }
  }, [authLoading, walletId]);

  // Ensure we always have data loaded, even if authentication fails
  useEffect(() => {
    // If we're not loading auth anymore and haven't loaded once, force load
    if (!authLoading && !hasLoadedOnce && !isLoading) {
      console.log('[REWARDS] Authentication finished but no data loaded, forcing load...');
      loadRewards(true);
    }
  }, [authLoading, hasLoadedOnce, isLoading, loadRewards]);

  // Handle authentication errors - ensure we still show UI
  useEffect(() => {
    if (authError && !authLoading && !hasLoadedOnce) {
      setForceShowUI(true);
      loadRewards(true);
    }
  }, [authError, authLoading, hasLoadedOnce, loadRewards]);

  // Show wallet connection error in AlertModal
  useEffect(() => {
    if (authError && !authLoading) {
      setAlertModal({
        visible: true,
        type: "error",
        title: "Wallet Connection Failed",
        message: authError,
        onClose: undefined,
      });
    }
  }, [authError, authLoading]);

  // Force show UI immediately if needed
  useEffect(() => {
    if (!hasLoadedOnce && !rewardsData && !authLoading) {
      setForceShowUI(true);
      loadRewards(true);
    }
  }, [hasLoadedOnce, rewardsData, authLoading, loadRewards]);

  // Additional safety net - force show UI if auth error exists
  useEffect(() => {
    if (authError && !authLoading) {
      setForceShowUI(true);
      setIsLoading(false);
      setHasLoadedOnce(true);
    }
  }, [authError, authLoading]);

  // Immediate check - if auth is not loading and we have no data, force show UI
  useEffect(() => {
    if (!authLoading && !hasLoadedOnce && !rewardsData && !isLoading) {
      setForceShowUI(true);
      loadRewards(true);
    }
  }, [authLoading, hasLoadedOnce, rewardsData, isLoading, loadRewards]);



  // Instant cached data when screen focused
  useFocusEffect(
    useCallback(() => {
      RewardsCache.getRewards()
        .then((cached) => {
          if (cached) {
            setRewardsData(cached);
          }
        })
        .catch((e) => {
          console.warn("[REWARDS] cache read fail:", e);
        });
    }, [])
  );

  // Close claimed modal
  const handleModalClose = useCallback(() => {
    setShowModal(false);
    setClaimedReward(null);
    setNftsLoading(false);
  }, []);

  // Handle chest click with optimistic updates
  const handleChestClick = useCallback(
    async (dayIndex: number) => {
      if (!rewardsData || claiming || isLoading) return;
      if (!walletId) {
        setAlertModal({
          visible: true,
          type: "info",
          title: "Connect Wallet",
          message: "Please connect your wallet first to claim rewards.",
          onClose: () => {
            setAlertModal((prev) => ({ ...prev, visible: false }));
            setShowWalletModal(true);
          },
        });
        return;
      }

      const dayData = rewardsData.days[dayIndex];
      const rewardTypeKey = selectedToggle === "free" ? "free" : "premium";
      const currentStatus =
        rewardTypeKey === "free" ? dayData.free.status : dayData.premium.status;

      if (currentStatus === "claimed") {
        setAlertModal({
          visible: true,
          type: "info",
          title: "Already Claimed",
          message: `You have already claimed this ${rewardTypeKey} reward.`,
          onClose: undefined,
        });
        return;
      }

      if (currentStatus === "locked") {
        setAlertModal({
          visible: true,
          type: "info",
          title: "Locked",
          message: `This reward is locked. Come back tommorow.`,
          onClose: undefined,
        });
        return;
      }

      setClaiming(true);

      const actualDay = dayIndex + 1;
      const optimistic: ClaimResponse["claimed"] = {
        day: actualDay,
        rewardType: selectedToggle,
        tokenAmount:
          selectedToggle === "free"
            ? dayData.free.tokenAmount
            : dayData.premium.tokenAmount,
        nfts: [],
      };

      setSelectedDay(dayIndex);
      setClaimedReward(optimistic);
      setShowModal(true);

      const prevDays = rewardsData.days;
      const newDays = [...prevDays];
      if (selectedToggle === "free") {
        newDays[dayIndex] = {
          ...newDays[dayIndex],
          free: { ...newDays[dayIndex].free, status: "claimed" },
        };
      } else {
        newDays[dayIndex] = {
          ...newDays[dayIndex],
          premium: { ...newDays[dayIndex].premium, status: "claimed" },
        };
      }
      setRewardsData({ ...rewardsData, days: newDays });

      try {
        const response = await claimReward(
          actualDay,
          selectedToggle === "free" ? "free" : "pass",
          walletId
        );
        if (response.success && response.claimed) {
          setClaimedReward(response.claimed);
          setNftsLoading(false);

          const fresh = await fetchUserRewards(walletId, true);
          setRewardsData(fresh);
        } else {
          setRewardsData((prev) => {
            if (!prev) return prev;
            const rolled = [...prev.days];
            rolled[dayIndex] = prevDays[dayIndex];
            return { ...prev, days: rolled };
          });
          setShowModal(false);
          setClaimedReward(null);
          setAlertModal({
            visible: true,
            type: "error",
            title: "Unable to Claim",
            message: response.message || "Failed to claim reward.",
            onClose: undefined,
          });
        }
      } catch (err: any) {
        setRewardsData((prev) => {
          if (!prev) return prev;
          const rolled = [...prev.days];
          rolled[dayIndex] = prevDays[dayIndex];
          return { ...prev, days: rolled };
        });
        setShowModal(false);
        setClaimedReward(null);
        setAlertModal({
          visible: true,
          type: "error",
          title: "Unable to Claim",
          message: err?.message || "Please try again.",
          onClose: undefined,
        });
      } finally {
        setClaiming(false);
      }
    },
    [rewardsData, walletId, selectedToggle, claiming, isLoading, navigation]
  );

  // Handle upgrade to premium
  const handleUpgradeToPremium = useCallback(async () => {
    if (!walletId) {
      setAlertModal({
        visible: true,
        type: "info",
        title: "Connect Wallet",
        message: "Please connect your wallet first to upgrade to premium.",
        onClose: () => {
          setAlertModal((prev) => ({ ...prev, visible: false }));
          setShowWalletModal(true);
        },
      });
      return;
    }

    setUpgrading(true);
    try {
      const upgradeUrl = `${getApiBaseUrl()}/rewards/upgrade`;
      console.log("🚀 [UPGRADE] Request URL:", upgradeUrl);
      console.log("🚀 [UPGRADE] Wallet Address:", walletId);
      const res = await fetch(upgradeUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ walletId: walletId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setRewardsData((prev) => (prev ? { ...prev, isSubscribed: true } : prev));
        setSelectedToggle("premium");
        setShowUpgradeModal(false);
        setAlertModal({
          visible: true,
          type: "success",
          title: "Upgraded",
          message: "You have been upgraded to Premium.",
          onClose: undefined,
        });
        loadRewards(true);
      } else {
        setAlertModal({
          visible: true,
          type: "error",
          title: "Upgrade Failed",
          message: data.message || "Failed to upgrade.",
          onClose: undefined,
        });
      }
    } catch (err: any) {
      setAlertModal({
        visible: true,
        type: "error",
        title: "Upgrade Error",
        message: err?.message || "Please try again.",
        onClose: undefined,
      });
    } finally {
      setUpgrading(false);
    }
  }, [walletId, loadRewards, navigation]);

  // Handle wallet connection
  const handleWalletConnect = useCallback(async () => {
    try {
      await loginWithAnchor();
      setShowWalletModal(false);
    } catch (error) {
      // Error is handled by AuthContext and shown to user
    }
  }, [loginWithAnchor]);

  // Handle toggle change
  const handleToggleChange = useCallback(
    (toggle: "free" | "premium") => {
      if (selectedToggle !== toggle) {
        if (toggle === "premium" && rewardsData && !rewardsData.isSubscribed) {
          setShowUpgradeModal(true);
          return;
        }
        setSelectedToggle(toggle);
        Animated.spring(togglePosition, {
          toValue: toggle === "free" ? 0 : 1,
          friction: 7,
          useNativeDriver: true,
        }).start();
      }
    },
    [selectedToggle, rewardsData, togglePosition]
  );

  return {
    // State
    hasLoadedOnce,
    isLoading,
    authLoading,
    rewardsData,
    selectedToggle,
    showModal,
    claimedReward,
    selectedDay,
    nftsLoading,
    claiming,
    showUpgradeModal,
    upgrading,
    alertModal,
    togglePosition,
    showWalletModal,
    forceShowUI,
    
    // Actions
    setAlertModal,
    setShowUpgradeModal,
    setShowWalletModal,
    handleModalClose,
    handleChestClick,
    handleUpgradeToPremium,
    handleToggleChange,
    handleWalletConnect,
    navigation,
  };
};
