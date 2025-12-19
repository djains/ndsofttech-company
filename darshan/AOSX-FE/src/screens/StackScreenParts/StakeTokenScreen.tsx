import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  TextInput,
  Image,
} from "react-native";
import {
  fetchTokenStakeOptions,
  createTokenStake,
} from "../../services/tokenStakeApi";
import { useAuth } from "../WaxWallet/context/AuthContext";
import { useGameNavigation } from "../../navigation/GameNavigator";
import { useFocusEffect } from "../../navigation/useNavigation";
import AlertModal from "../../components/AlertModal";
import StakedTokensDisplay from "./StakedTokensDisplay";
import { CLOUDINARY_URLS } from '../../constants/cloudinary';

export default function StakeTokenScreen() {
  const { session } = useAuth();
  const navigation = useGameNavigation();
  const [activeTab, setActiveTab] = useState<'stake' | 'staked'>('stake');
  const [loading, setLoading] = useState(false);
  const [stakeOptions, setStakeOptions] = useState<any[]>([]);
  const [modal, setModal] = useState<any>({ visible: false });
  const [stakeAmount, setStakeAmount] = useState("");
  const [alertModal, setAlertModal] = useState<{ visible: boolean; type: 'success' | 'error'; title: string; message: string }>({
    visible: false,
    type: 'success',
    title: '',
    message: ''
  });

  const USER_ID = session?.accountName || "demo-user";

  const loadData = useCallback(async () => {
    setLoading(true);

    try {
      const opts = await fetchTokenStakeOptions();
      setStakeOptions(opts);
    } catch (error) {
      console.error("Error loading stake options:", error);
      setAlertModal({
        visible: true,
        type: 'error',
        title: 'Error',
        message: 'Failed to load stake options'
      });
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  async function handleStake(option: any) {
    try {
      const amount = parseFloat(stakeAmount);

      if (!amount || amount <= 0) {
        setAlertModal({
          visible: true,
          type: 'error',
          title: 'Error',
          message: 'Please enter a valid amount'
        });
        return;
      }

      await createTokenStake({
        walletId: USER_ID,
        amount,
        apy: option.apy,
        durationSec: option.durationSec,
      });

      setModal({ visible: false });
      setStakeAmount("");
      
      setAlertModal({
        visible: true,
        type: 'success',
        title: 'Success',
        message: `Staked ${amount} AOSX tokens!`
      });

      // Switch to staked tab after successful stake
      setTimeout(() => {
        setActiveTab('staked');
      }, 1500);
    } catch (error) {
      console.error("Error staking:", error);
      setAlertModal({
        visible: true,
        type: 'error',
        title: 'Error',
        message: 'Failed to stake tokens'
      });
    }
  }

  if (loading)
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFD700" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );

  return (
    <View style={styles.container}>
      {/* Background Image */}
      <Image
        source={{ uri: CLOUDINARY_URLS.STAKESCREEN.bg_image }}
        style={styles.backgroundMedia}
        resizeMode="cover"
      />

      {/* Overlay */}
      <View style={styles.overlay} />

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
              Stake Tokens
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'staked' && styles.activeTab]}
            onPress={() => setActiveTab('staked')}
          >
            <Text style={[styles.tabText, activeTab === 'staked' && styles.activeTabText]}>
              Staked Tokens
            </Text>
          </TouchableOpacity>
        </View>
      </View>


      {/* Content based on active tab */}
      {activeTab === 'stake' ? (
        <View style={styles.content}>
          <View style={styles.contentWrapper}>
            <Image
              source={{ uri: CLOUDINARY_URLS.STAKESCREEN.table_frame }}
              style={styles.contentFrame}
              resizeMode="stretch"
              // pointerEvents="none"
            />
            <View style={styles.contentInner}>
              <Text style={styles.label}>Enter Amount to Stake</Text>
              <TextInput
                value={stakeAmount}
                onChangeText={setStakeAmount}
                placeholder="Enter amount"
                placeholderTextColor="rgba(255,255,255,0.5)"
                keyboardType="numeric"
                style={styles.input}
              />

              <TouchableOpacity
                style={styles.continueButton}
                onPress={() => {
                  const amount = parseFloat(stakeAmount);
                  if (!amount || amount <= 0) {
                    setAlertModal({
                      visible: true,
                      type: 'error',
                      title: 'Error',
                      message: 'Please enter a valid amount'
                    });
                    return;
                  }
                  setModal({ visible: true });
                }}
              >
                <Image
                  source={{ uri: CLOUDINARY_URLS.STAKESCREEN.continue_button }}
                  style={styles.continueButtonImage}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      ) : (
        <StakedTokensDisplay />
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

      {/* Alert Modal */}
      <AlertModal
        visible={alertModal.visible}
        type={alertModal.type}
        title={alertModal.title}
        message={alertModal.message}
        onClose={() => setAlertModal({ ...alertModal, visible: false })}
        buttonText="OK"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    position: 'relative',
  },
  backgroundMedia: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },
  overlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0,0,0,0.55)",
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
  content: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  label: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 16,
  },
  input: {
    width: "80%",
    maxWidth: 200,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderWidth: 2,
    borderColor: "#FFD700",
    borderRadius: 10,
    padding: 15,
    color: "#fff",
    fontSize: 18,
    textAlign: "center",
    marginBottom: 24,
  },
  continueButton: {
    width: "60%",
    maxWidth: 200,
  
    padding: 0,
   
  },
  continueButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },
  continueButtonImage: {
    width: '100%',
    height: 50,
    alignSelf: 'center',
        // backgroundColor: "rgba(255, 255, 255, 0.1)",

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
  frameOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    zIndex: 10,
    alignItems: 'center'
  },
  frameOverlayImage: {
    width: '50%',
    height: '100%'
  },
  contentWrapper: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    paddingVertical: 20,
  },
  contentFrame: {
    position: 'absolute',
    width: '50%',
    height: ' 120%',
    top: 0,
    zIndex: 0,
  },
  contentInner: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
    paddingVertical: 20,
  }
});
