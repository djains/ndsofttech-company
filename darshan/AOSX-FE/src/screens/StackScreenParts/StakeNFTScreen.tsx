import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  Image,
  ImageBackground,
  FlatList,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
} from "react-native";
import axios from "axios";
import {
  fetchStakeOptions,
  createStake,
  fetchUserStakes,
  claimStake,
  unstake,
} from "./services/stakeApi";
import { useAuth } from "../WaxWallet/context/AuthContext";
import { useGameNavigation } from "../../navigation/GameNavigator";
import { useFocusEffect } from "../../navigation/useNavigation";
import { RewardModal } from "./components/RewardModal";
import AlertModal from "../../components/AlertModal";
import StakedNFTDisplay from "./StakedNFTDisplay";
import { WalletConnectionModal } from "../HomeScreen/components";
import { CLOUDINARY_URLS } from "../../constants/cloudinary";

export default function StakeNFTScreen() {
  const { session, loginWithAnchor, isLoading: authLoading, cancelAuthentication, error: authError, clearError } = useAuth();
  const navigation = useGameNavigation();
  const [activeTab, setActiveTab] = useState<'stake' | 'staked'>('stake');
  const [nfts, setNfts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [stakeOptions, setStakeOptions] = useState<any[]>([]);
  const [stakes, setStakes] = useState<any[]>([]);
  const [modal, setModal] = useState<any>({ visible: false, nft: null });
  const [rewardModal, setRewardModal] = useState<any>({ visible: false, stake: null });
  const [showLoginAlert, setShowLoginAlert] = useState(false);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showWalletErrorAlert, setShowWalletErrorAlert] = useState(false);
  const [alertModal, setAlertModal] = useState<{ visible: boolean; type: 'success' | 'error'; title: string; message: string }>({
    visible: false,
    type: 'success',
    title: '',
    message: ''
  });
  const [confirmUnstake, setConfirmUnstake] = useState(false);

  const USER_ID = session?.accountName || "demo-user";
  const WALLET_ADDRESS = session?.accountName || "adityaaditya";
  
  const NFT_URL = `https://test.wax.api.atomicassets.io/atomicassets/v1/assets?collection_name=agesofswords&owner=${WALLET_ADDRESS}&limit=1000&page=1`;

  const loadData = useCallback(async () => {
    setLoading(true);

    try {
      // Check if user is logged in
      if (!session?.accountName) {
        setShowLoginAlert(true);
        setLoading(false);
        return;
      }

      // Fetch stakes first to filter out staked NFTs
      const s = await fetchUserStakes(USER_ID);
      setStakes(s);

      // Get staked NFT IDs (only active stakes)
      const stakedNFTIds = s
        .filter((stake: any) => !stake.claimed)
        .map((stake: any) => stake.nft.asset_id);

      // Fetch all NFTs from user's wallet
      const nftRes = await axios.get(NFT_URL);
      const allAssets = nftRes.data.data.map((a: any) => ({
        asset_id: a.asset_id,
        template_id: a.template?.template_id || null,
        name: a.data?.name || a.template?.immutable_data?.name,
        image: `https://ipfs.neftyblocks.io/ipfs/${a.data?.img || a.template?.immutable_data?.img}`,
      }));

      // Filter out staked NFTs
      const availableAssets = allAssets.filter(
        (asset: any) => !stakedNFTIds.includes(asset.asset_id)
      );

      setNfts(availableAssets);

      const opts = await fetchStakeOptions();
      setStakeOptions(opts);
    } catch (error) {
      console.error("Error loading data:", error);
      setAlertModal({
        visible: true,
        type: 'error',
        title: 'Error',
        message: 'Failed to load NFTs from your wallet'
      });
    }

    setLoading(false);
  }, [USER_ID, NFT_URL, session]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle wallet connection errors
  useEffect(() => {
    if (authError) {
      setShowWalletErrorAlert(true);
    }
  }, [authError]);

  // Refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  function isStaked(id: string) {
    return stakes.some((s) => s.nft.asset_id === id && !s.claimed);
  }

  async function handleStake(option: any) {
    try {
      // Send only essential NFT data (without image URL)
      const nftData = {
        asset_id: modal.nft.asset_id,
        template_id: modal.nft.template_id,
        name: modal.nft.name,
      };

      const stakeData = {
        walletId: USER_ID,
        nft: nftData,
        apy: option.apy,
        durationSec: option.durationSec,
      };

      console.log('📤 [STAKE NFT] Sending data:', JSON.stringify(stakeData, null, 2));
      
      await createStake(stakeData);

      setModal({ visible: false, nft: null });
      setAlertModal({
        visible: true,
        type: 'success',
        title: 'Success',
        message: 'NFT Staked!'
      });

      // Reload data to refresh stakes and filter NFTs
      await loadData();
    } catch (error: any) {
      console.error("Error staking:", error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to stake NFT';
      setAlertModal({
        visible: true,
        type: 'error',
        title: 'Error',
        message: errorMessage
      });
    }
  }

  async function handleStakeActions(nft: any) {
    const stake = stakes.find((s) => s.nft.asset_id === nft.asset_id);

    if (!stake) return;

    // Open reward modal to show details
    setRewardModal({ visible: true, stake });
  }

  async function handleClaim() {
    if (!rewardModal.stake) return;

    try {
      const r = await claimStake(rewardModal.stake._id);
      setRewardModal({ visible: false, stake: null });
      setAlertModal({
        visible: true,
        type: 'success',
        title: 'Success!',
        message: `Claimed: ${r.earned.toFixed(10)} AOSX tokens!`
      });
      await loadData();
    } catch (error: any) {
      console.error("Error claiming:", error);
      setAlertModal({
        visible: true,
        type: 'error',
        title: 'Error',
        message: error.response?.data?.message || "Failed to claim stake"
      });
    }
  }

  function handleUnstake() {
    if (!rewardModal.stake) return;
    setConfirmUnstake(true);
  }

  async function confirmUnstakeAction() {
    try {
      const r = await unstake(rewardModal.stake._id);
      setRewardModal({ visible: false, stake: null });
      setConfirmUnstake(false);
      setAlertModal({
        visible: true,
        type: 'success',
        title: 'Unstaked!',
        message: `Earned: ${r.earned.toFixed(10)} AOSX tokens`
      });
      await loadData();
    } catch (error: any) {
      console.error("Error unstaking:", error);
      setConfirmUnstake(false);
      setAlertModal({
        visible: true,
        type: 'error',
        title: 'Error',
        message: error.response?.data?.message || "Failed to unstake"
      });
    }
  }

  if (loading)
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFD700" />
        <Text style={styles.loadingText}>Loading NFTs...</Text>
      </View>
    );

  return (
    <ImageBackground
      source={{ uri: CLOUDINARY_URLS.STAKESCREEN.bg_image }}
      style={styles.container}
      resizeMode="cover"
    >
      {/* Header with Tabs */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Image
            source={{ uri: CLOUDINARY_URLS.STAKESCREEN.back }}
            style={styles.backButtonImage}
            resizeMode="contain"
          />
        </TouchableOpacity>
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'stake' && styles.activeTab]}
            onPress={() => setActiveTab('stake')}
          >
            <Text style={[styles.tabText, activeTab === 'stake' && styles.activeTabText]}>
              Stake NFTs
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'staked' && styles.activeTab]}
            onPress={() => setActiveTab('staked')}
          >
            <Text style={[styles.tabText, activeTab === 'staked' && styles.activeTabText]}>
              Staked NFTs
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Content based on active tab */}
      {activeTab === 'stake' ? (
        <FlatList
        numColumns={3}
        data={nfts}
        keyExtractor={(item) => item.asset_id}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => (
          <View style={styles.nftCard}>
            <Image 
              source={{ uri: item.image }} 
              style={styles.nftImage}
              resizeMode="cover"
            />
            <Text numberOfLines={1} style={styles.nftName}>
              {item.name}
            </Text>

            {isStaked(item.asset_id) ? (
              <TouchableOpacity
                onPress={() => handleStakeActions(item)}
                style={[styles.actionButton, styles.stakedButton]}
              >
                <Text style={styles.buttonText}>Staked</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={() => setModal({ visible: true, nft: item })}
                style={[styles.actionButton, styles.stakeButton]}
              >
                <Text style={styles.buttonText}>Stake</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />
      ) : (
        <StakedNFTDisplay />
      )}

      {/* Stake options modal */}
      <Modal visible={modal.visible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Select Stake Duration</Text>

            <ScrollView 
              style={styles.modalScrollView}
              showsVerticalScrollIndicator={true}
            >
              {stakeOptions.map((opt: any) => (
                <TouchableOpacity
                  key={opt.id}
                  onPress={() => handleStake(opt)}
                  style={styles.optionButton}
                >
                  <Text style={styles.optionText}>
                    {opt.label} — {Math.round(opt.apy * 100)}% APY
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity
              onPress={() => setModal({ visible: false })}
              style={styles.cancelButton}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Reward Details Modal */}
      <RewardModal
        visible={rewardModal.visible}
        stake={rewardModal.stake}
        onClose={() => setRewardModal({ visible: false, stake: null })}
        onClaim={handleClaim}
        onUnstake={handleUnstake}
      />

      {/* Login Alert Modal */}
      <AlertModal
        visible={showLoginAlert}
        type="info"
        title="Login Required"
        message="Please connect your wallet to view your NFTs"
        onClose={() => {
          setShowLoginAlert(false);
          setShowWalletModal(true);
        }}
        onDismiss={() => setShowLoginAlert(false)}
        buttonText="OK"
      />

      {/* Wallet Connection Modal */}
      <WalletConnectionModal
        visible={showWalletModal}
        onClose={() => {
          if (authLoading) {
            // If authentication is in progress, cancel it
            cancelAuthentication();
          }
          setShowWalletModal(false);
        }}
        onConnectAnchor={async () => {
          try {
            await loginWithAnchor();
            setShowWalletModal(false);
            // Reload data after successful connection
            await loadData();
          } catch (error) {
            // Error is handled by AuthContext and shown to user
          }
        }}
        isConnecting={authLoading}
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

      {/* Wallet Connection Error Alert */}
      <AlertModal
        visible={showWalletErrorAlert}
        type="error"
        title="Wallet Connection Failed"
        message={authError || "Failed to connect wallet. Please try again."}
        onClose={() => {
          setShowWalletErrorAlert(false);
          clearError();
        }}
      />
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a2e",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#1a1a2e",
  },
  loadingText: {
    color: "#fff",
    marginTop: 10,
    fontSize: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    backgroundColor: "#16213e",
    // borderBottomWidth: 1,
    // borderBottomColor: "#FFD700",
  },
  backButton: {
    padding: 8,
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  backButtonImage: {
    width: 65,
    height: 65,
    left:10,
  },
  tabContainer: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 20,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: "transparent",
  },
  activeTab: {
    backgroundColor: "#0f3460",
    borderColor: "#FFD700",
  },
  tabText: {
    color: "#aaa",
    fontSize: 16,
    fontWeight: "600",
  },
  activeTabText: {
    color: "#FFD700",
    fontWeight: "bold",
  },

  listContainer: {
    padding: 10,
  },
  nftCard: {
    width: "33%",
    padding: 6,
    alignItems: "center",
    marginBottom: 10,
  },
  nftImage: {
    height: 160,
    width: "100%",
    aspectRatio: 1,
    borderRadius: 10,
    
    borderWidth: 2,
    borderColor: "#c7ab11ff",
    backgroundColor: "#000",
  },
  nftName: {
    color: "#fff",
    marginTop: 4,
    fontSize: 12,
    textAlign: "center",
  },
  actionButton: {
    padding: 8,
    borderRadius: 6,
    marginTop: 6,
    width: "80%",
  },
  stakeButton: {
    backgroundColor: "#0f3460",
    borderColor: "#FFD700",
    borderWidth: 1,
  },
  stakedButton: {
    backgroundColor: "#666",
    borderColor: "#FFD700",
    borderWidth: 1,
  },
  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContainer: {
    backgroundColor: "#16213e",
    padding: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#FFD700",
    maxHeight: "80%",
    width: "90%",
    maxWidth: 500,
  },
  modalScrollView: {
    maxHeight: 400,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFD700",
    marginBottom: 16,
    textAlign: "center",
  },
  optionButton: {
    padding: 12,
    borderWidth: 1,
    borderColor: "#FFD700",
    borderRadius: 6,
    marginTop: 10,
    backgroundColor: "#0f3460",
  },
  optionText: {
    color: "#fff",
    fontSize: 14,
    textAlign: "center",
  },
  cancelButton: {
    padding: 12,
    marginTop: 16,
  },
  cancelButtonText: {
    textAlign: "center",
    color: "#ff6b6b",
    fontSize: 16,
    fontWeight: "bold",
  },
});
