import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ImageBackground,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
  Modal,
} from "react-native";
import { useNavigation } from "../../navigation/useNavigation";
import { styles } from "./AttackScreen.styles";
import {
  battleService,
  Bot,
  Player,
  Equipment,
} from "../../services/battleService";
import { CLOUDINARY_URLS } from "../../constants/cloudinary";
import { useAuth } from "../WaxWallet/context/AuthContext";
import { VideoScreen } from "./components/VideoScreen";
import { BattleScreen } from "./components/BattleScreen";
import { RewardScreen } from "./components/RewardScreen";
import { LoadoutSelection } from "./components/LoadoutSelection";
import { EquipmentGrid } from "./components/EquipmentGrid";
import { CategoryTabs } from "./components/CategoryTabs";
import { EquipmentModal } from "./components/EquipmentModal";
import AlertModal from "../../components/AlertModal";
import { WalletConnectionModal } from "../HomeScreen/components";

const AttackScreen = () => {
  const navigation = useNavigation();
  const { session, loginWithAnchor, isLoading: authLoading, cancelAuthentication, error: authError, clearError } = useAuth();
  const [currentStep, setCurrentStep] = useState<
    "selection" | "battle" | "attack_video" | "reward"
  >("selection");
  const [loading, setLoading] = useState(false);
  const [bots, setBots] = useState<Bot[]>([]);
  const [selectedBot, setSelectedBot] = useState<Bot | null>(null);
  const [player, setPlayer] = useState<Player | null>(null);

  // Battle stats
  const [currentBotHealth, setCurrentBotHealth] = useState(100);
  const [currentBotStamina, setCurrentBotStamina] = useState(100);
  const [currentPlayerHealth, setCurrentPlayerHealth] = useState(100);
  const [currentPlayerStamina, setCurrentPlayerStamina] = useState(100);

  // Damage display
  const [lastPlayerDamage, setLastPlayerDamage] = useState(0);
  const [lastBotDamage, setLastBotDamage] = useState(0);
  const [lastPlayerStaminaDamage, setLastPlayerStaminaDamage] = useState(0);
  const [lastBotStaminaDamage, setLastBotStaminaDamage] = useState(0);

  // Rewards
  const [battleReward, setBattleReward] = useState<any>(null);

  // NFT Equipment from API
  const [nftCategories, setNftCategories] = useState<any>({
    avatar: [],
    weapon: [],
    armor: [],
    helmet: [],
    shield: [],
    boots: [],
  });

  // Use logged-in user's wallet address
  const walletId = session?.accountName;

  // Add validation to prevent userId errors
  useEffect(() => {
    if (walletId) {
      console.log("AttackScreen: walletId available:", walletId);
    } else {
      console.log("AttackScreen: walletId not available, session:", session);
    }
  }, [walletId, session]);

  // Show wallet connection alert if no wallet connected
  const [showWalletAlert, setShowWalletAlert] = useState(!walletId);
  const [showWalletModal, setShowWalletModal] = useState(false);

  // Surrender confirmation modal
  const [showSurrenderModal, setShowSurrenderModal] = useState(false);
  const [surrenderLoading, setSurrenderLoading] = useState(false);

  // Error modal for surrender
  const [showSurrenderErrorModal, setShowSurrenderErrorModal] = useState(false);
  const [surrenderErrorMessage, setSurrenderErrorMessage] = useState("");

  // Health depletion alert modal
  const [showHealthDepletedModal, setShowHealthDepletedModal] = useState(false);

  // Battle defeat alert modal
  const [showBattleDefeatModal, setShowBattleDefeatModal] = useState(false);

  // Wallet connection error alert modal
  const [showWalletErrorModal, setShowWalletErrorModal] = useState(false);

  // Handle Anchor wallet connection
  const handleAnchorConnect = async () => {
    try {
      await loginWithAnchor();
      setShowWalletModal(false);
      // After successful connection, the component will re-render with walletId
    } catch (err) {
      // Error is handled by AuthContext and shown in AlertModal
    }
  };

  if (!walletId) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#000",
        }}
      >
        <ImageBackground
          source={{
            uri: CLOUDINARY_URLS.BATTLESCREEN.bg,
          }}
          style={styles.backgroundImage}
          resizeMode="cover"
        >
          <AlertModal
            visible={showWalletAlert}
            type="info"
            title="Wallet Connection Required"
            message="Please connect your wallet to access the battle system and manage your NFTs."
            onClose={() => {
              setShowWalletAlert(false);
              setShowWalletModal(true);
            }}
            onDismiss={() => {
              setShowWalletAlert(false);
              navigation.goBack();
            }}
          />

          <WalletConnectionModal
            visible={showWalletModal}
            onClose={() => {
              if (authLoading) {
                // If authentication is in progress, cancel it
                cancelAuthentication();
              }
              setShowWalletModal(false);
              navigation.goBack();
            }}
            onConnectAnchor={handleAnchorConnect}
            isConnecting={authLoading}
          />
        </ImageBackground>
      </View>
    );
  }

  const getRecoveryTimeRemaining = (
    current: number,
    max: number,
    lastRecoveryAt?: string
  ): string => {
    if (current >= max) return "Full";
    const RECOVERY_MS = 5 * 60 * 1000;
    const recoveryRate = max / RECOVERY_MS;
    const remaining = max - current;
    const timeNeeded = remaining / recoveryRate;
    const minutes = Math.ceil(timeNeeded / 60000);
    return `${minutes}m`;
  };

  const [selectedEquipment, setSelectedEquipment] = useState<
    Record<string, Equipment | null>
  >({
    avatar: null,
    weapon: null,
    shield: null,
    armor: null,
    helmet: null,
    boots: null,
  });

  const [selectionModalVisible, setSelectionModalVisible] = useState(false);
  const [currentSelectingType, setCurrentSelectingType] = useState<
    string | null
  >(null);
  const [activeCategory, setActiveCategory] = useState<string>("avatar");
  const [statsBreakdown, setStatsBreakdown] = useState<any>(null);

  useEffect(() => {
    if (walletId) {
      fetchData();
    }
  }, [walletId]);

  // Calculate stats whenever equipment changes
  useEffect(() => {
    calculateStats();
  }, [selectedEquipment]);

  // Handle wallet connection errors
  useEffect(() => {
    if (authError) {
      setShowWalletErrorModal(true);
    }
  }, [authError]);

  const calculateStats = async () => {
    try {
      if (!walletId) {
        console.error(
          "AttackScreen: walletId not available for calculateStats"
        );
        setStatsBreakdown(null);
        return;
      }

      // Only calculate if we have at least one piece of equipment
      const hasEquipment = Object.values(selectedEquipment).some(
        (item) => item !== null
      );
      if (!hasEquipment) {
        setStatsBreakdown(null);
        return;
      }

      const breakdown = await battleService.calculateStatsPreview(
        walletId,
        selectedEquipment
      );
      setStatsBreakdown(breakdown);
    } catch (error: any) {
      console.error("Failed to calculate stats:", error);
      // Don't show error to user, just log it
      // Stats will remain null and won't be displayed
      setStatsBreakdown(null);
    }
  };

  const fetchData = async () => {
    if (!walletId) {
      console.error("AttackScreen: walletId is not available");
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      // DON'T unequip items - preserve player's equipment!
      // Equipment is set ONCE when player is created and should persist

      console.log("AttackScreen: Fetching data for walletId:", walletId);

      // Show all available NFTs (wallet + MongoDB) for loadout selection
      // walletOnly should be false to include both wallet NFTs and stored NFTs (starter + won items)
      const walletOnly = false;
      console.log("AttackScreen: Session info:", {
        accountName: session?.accountName,
        walletId,
        walletOnly,
        note: "Showing all NFTs (wallet + MongoDB) for loadout selection",
      });

      const [botsData, playerData, nftData] = await Promise.all([
        battleService.getAllBots(),
        battleService.getPlayerStats(walletId),
        battleService.getUserNFTsCategorized(walletId, walletOnly),
      ]);

      console.log("AttackScreen: NFT data received:", {
        total: nftData.total,
        walletOnly: nftData.walletOnly,
        categories: Object.keys(nftData.categories)
          .map(
            (k) =>
              `${k}: ${
                nftData.categories[k as keyof typeof nftData.categories].length
              }`
          )
          .join(", "),
      });

      // Log detailed NFT information for debugging
      Object.keys(nftData.categories).forEach((category) => {
        const items =
          nftData.categories[category as keyof typeof nftData.categories];
        if (items.length > 0) {
          console.log(
            `AttackScreen: ${category} NFTs:`,
            items.map((item) => ({
              name: item.name,
              assetId: item.assetId,
              schema: item.schema,
              source:
                item.schema === "starter"
                  ? "MongoDB-Starter"
                  : item.schema === "battle"
                  ? "MongoDB-Won"
                  : "Wallet",
            }))
          );
        }
      });

      setBots(botsData);

      if (!playerData) {
        setPlayer(null);
        setSelectedEquipment({
          avatar: null,
          weapon: null,
          shield: null,
          armor: null,
          helmet: null,
          boots: null,
        });
        console.log(
          "AttackScreen: Setting NFT categories:",
          nftData.categories
        );
        setNftCategories(nftData.categories);
        setCurrentPlayerHealth(100);
        setCurrentPlayerStamina(100);
        setLoading(false);
        return;
      }

      setPlayer(playerData);

      // Use nftData.categories as the source of truth
      const mergedCategories: any = { ...nftData.categories };

      // If wallet-only mode, don't add starter NFTs from player collection
      if (nftData.walletOnly) {
        console.log(
          "AttackScreen: Wallet-only mode - using only blockchain NFTs"
        );
        console.log(
          "AttackScreen: Wallet NFT counts:",
          Object.keys(mergedCategories)
            .map((k) => `${k}: ${mergedCategories[k].length}`)
            .join(", ")
        );
        setNftCategories(mergedCategories);
      } else {
        // Helper function to check if NFT exists (by assetId or templateId)
        const nftExists = (category: any[], item: any): boolean => {
          return category.some(
            (nft: any) =>
              nft.assetId === item.assetId ||
              (item.templateId &&
                nft.templateId === item.templateId &&
                nft.assetId === item.assetId)
          );
        };

        // Add items from player's collection (won items) that aren't already in the API response
        if (playerData.collection && playerData.collection.length > 0) {
          playerData.collection.forEach((item: any) => {
            const category = item.category || "other";
            if (mergedCategories[category]) {
              if (!nftExists(mergedCategories[category], item)) {
                mergedCategories[category].push({
                  assetId: item.assetId,
                  templateId: item.templateId,
                  name: item.name,
                  img: item.img,
                  category: item.category,
                  schema: item.schema,
                  rarity: item.rarity,
                  tier: item.tier,
                  ap: item.ap || "0",
                  dp: item.dp || "0",
                });
              }
            }
          });
        }

        setNftCategories(mergedCategories);
      }

      // Start with empty equipment slots - user must manually select equipment
      // This ensures NFTs are only shown in left frame when manually selected
      setSelectedEquipment({
        avatar: null,
        weapon: null,
        shield: null,
        armor: null,
        helmet: null,
        boots: null,
      });

      setCurrentPlayerHealth(playerData.health);
      setCurrentPlayerStamina(playerData.stamina);
    } catch (error) {
      Alert.alert("Error", "Failed to load battle data");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenSelection = (type: string) => {
    setCurrentSelectingType(type);
  };

  const handleUnequip = (type: string) => {
    setSelectedEquipment((prev) => ({
      ...prev,
      [type]: null,
    }));
    setCurrentSelectingType(null);
  };

  const handleSelectEquipment = async (equipment: Equipment) => {
    if (!equipment.type) return;
    if (!walletId) {
      console.error(
        "AttackScreen: walletId not available for handleSelectEquipment"
      );
      return;
    }

    setSelectedEquipment((prev) => ({
      ...prev,
      [equipment.type!]: equipment,
    }));
    setSelectionModalVisible(false);
    setCurrentSelectingType(null);

    if (equipment.assetId && player?.collection) {
      try {
        const collectionItem = player.collection.find(
          (item) => item.assetId === equipment.assetId
        );

        if (collectionItem) {
          const response = await battleService.equipItem(
            walletId,
            collectionItem._id,
            equipment.type!
          );

          if (response.stats && player) {
            setPlayer({
              ...player,
              attack: response.stats.attack,
              defense: response.stats.defense,
              equipment: response.equipment,
            });
          }
        }
      } catch (error: any) {
        console.error("Failed to equip item:", error);
      }
    }
  };

  const handleStartFighting = () => {
    // Check which equipment is missing
    const missingEquipment = Object.entries(selectedEquipment)
      .filter(([_, item]) => item === null)
      .map(([type, _]) => type.charAt(0).toUpperCase() + type.slice(1));

    if (missingEquipment.length > 0) {
      Alert.alert(
        "Incomplete Loadout",
        `Please select: ${missingEquipment.join(", ")}`
      );
      return;
    }

    if (bots.length === 0) {
      Alert.alert("Error", "No bots available");
      return;
    }

    if (player) {
      if (player.health <= 0) {
        const recoveryTime = getRecoveryTimeRemaining(
          player.health,
          player.maxHealth,
          player.lastRecoveryAt
        );
        Alert.alert(
          "No Health",
          `Your health is depleted. Wait ${recoveryTime} for recovery or come back later.`
        );
        return;
      }

      if (player.stamina <= 0) {
        const recoveryTime = getRecoveryTimeRemaining(
          player.stamina,
          player.maxStamina,
          player.lastRecoveryAt
        );
        Alert.alert(
          "No Stamina",
          `Your stamina is depleted. Wait ${recoveryTime} for recovery or come back later.`
        );
        return;
      }
    }

    // Matchmaking: Select bot based on player level
    const playerLevel = player?.level || 1;
    const matchedBot = selectBotByLevel(bots, playerLevel);

    if (!matchedBot) {
      Alert.alert(
        "No Bots Available",
        "No suitable opponents found for your level."
      );
      return;
    }

    setSelectedBot(matchedBot);
    setCurrentBotHealth(matchedBot.health);
    setCurrentBotStamina(0); // Bots don't have stamina

    // Skip intro video and go directly to battle
    handleIntroVideoEnd(matchedBot);
  };

  // Matchmaking function: Select bot within ±1 level of player
  const selectBotByLevel = (
    availableBots: Bot[],
    playerLevel: number
  ): Bot | null => {
    if (availableBots.length === 0) return null;

    // Only allow bots: same level, one level below, or one level above
    const minLevel = Math.max(1, playerLevel - 1);
    const maxLevel = playerLevel + 1;

    // Filter bots within allowed level range (±1 level)
    const suitableBots = availableBots.filter(
      (bot) => bot.level >= minLevel && bot.level <= maxLevel
    );

    // If no bots in allowed range, return null (no match)
    if (suitableBots.length === 0) {
      console.log(
        `[MATCHMAKING] No bots found in allowed range ${minLevel}-${maxLevel} for player level ${playerLevel}`
      );
      return null;
    }

    // Randomly select from suitable bots
    const randomIndex = Math.floor(Math.random() * suitableBots.length);
    const selectedBot = suitableBots[randomIndex];

    console.log(
      `[MATCHMAKING] Player Level: ${playerLevel}, Selected Bot: ${selectedBot.name} (Level ${selectedBot.level}), Available: ${suitableBots.length} bots`
    );

    return selectedBot;
  };

  const handleIntroVideoEnd = async (bot?: any) => {
    const battleBot = bot || selectedBot;
    if (!battleBot) return;
    if (!walletId) {
      console.error(
        "AttackScreen: walletId not available for handleIntroVideoEnd"
      );
      return;
    }

    setLoading(true);
    try {
      const session = await battleService.startBattle(walletId, battleBot._id);

      if (!player) {
        const newPlayer: Player = {
          walletId: walletId,
          maxHealth: session.player.health,
          health: session.player.health,
          maxStamina: session.player.stamina,
          stamina: session.player.stamina,
          attack: session.player.attack,
          defense: session.player.defense,
          img: session.player.img,
          level: 1,
          xp: 0,
          equipment: session.player.equipment,
          collection: [],
          wins: 0,
          losses: 0,
          draws: 0,
          totalBattles: 0,
          totalDamageDealt: 0,
          totalCoins: 0,
          totalCollectionItems: 0,
        };
        setPlayer(newPlayer);
      }

      setCurrentPlayerHealth(session.player.health);
      setCurrentPlayerStamina(session.player.stamina);
      setCurrentBotHealth(session.bot.health);
      setCurrentBotStamina(session.bot.stamina);
      setLastPlayerDamage(0);
      setLastBotDamage(0);
      setLastPlayerStaminaDamage(0);
      setLastBotStaminaDamage(0);
      setCurrentStep("battle");
    } catch (error: any) {
      // Check if it's a health depletion error
      if (
        error.message &&
        (error.message.includes("health_zero") ||
          error.message.includes("stamina_zero"))
      ) {
        setShowHealthDepletedModal(true);
      } else {
        Alert.alert(
          "Error Starting Battle",
          error.message ||
            "Failed to start battle. Please check your connection and try again."
        );
      }
      setCurrentStep("selection");
    } finally {
      setLoading(false);
    }
  };

  const handleAttackVideoEnd = () => {
    setCurrentStep("battle");
  };

  const showBattleResult = (result: string, reward: any, _playerStats: any) => {
    if (result === "player_win") {
      setBattleReward(reward);
      setCurrentStep("reward");
    } else if (result === "bot_win") {
      setShowBattleDefeatModal(true);
    } else if (result === "draw") {
      Alert.alert("Draw!", "The battle ended in a draw.", [
        {
          text: "OK",
          onPress: () => {
            setCurrentStep("selection");
            fetchData();
          },
        },
      ]);
    }
  };

  const handleAttack = async () => {
    if (!selectedBot) return;
    if (!walletId) {
      console.error("AttackScreen: walletId not available for handleAttack");
      return;
    }

    setLoading(true);

    try {
      const response = await battleService.attack(walletId, selectedBot._id);

      const newPlayerHealth = response.outcome.player.health;
      const newPlayerStamina = response.outcome.player.stamina;
      const newBotHealth = response.outcome.bot.health;
      const newBotStamina = response.outcome.bot.stamina;

      console.log("AttackScreen: Updating health/stamina values:", {
        newPlayerHealth,
        newPlayerStamina,
        newBotHealth,
        playerMaxHealth: player?.maxHealth,
        playerMaxStamina: player?.maxStamina,
      });

      setCurrentPlayerHealth(newPlayerHealth);
      setCurrentPlayerStamina(newPlayerStamina);
      setCurrentBotHealth(newBotHealth);
      setCurrentBotStamina(newBotStamina);
      setLastPlayerDamage(response.outcome.playerDamage);
      setLastBotDamage(response.outcome.botDamage);
      setLastPlayerStaminaDamage(response.outcome.playerStaminaDamage);
      setLastBotStaminaDamage(response.outcome.botStaminaDamage);

      if (player) {
        setPlayer({
          ...player,
          health: newPlayerHealth,
          stamina: newPlayerStamina,
        });
      }

      if (response.outcome.result === "ongoing") {
        setCurrentStep("attack_video");
      } else {
        showBattleResult(
          response.outcome.result,
          response.reward,
          response.playerStats
        );
      }
    } catch (error: any) {
      Alert.alert(
        "Attack Failed",
        error.message ||
          "Failed to attack. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSurrender = () => {
    if (!selectedBot) return;
    if (!walletId) {
      console.error("AttackScreen: walletId not available for handleSurrender");
      return;
    }
    setShowSurrenderModal(true);
  };

  const confirmSurrender = async () => {
    if (!selectedBot || !walletId) return;

    setSurrenderLoading(true);
    try {
      await battleService.surrender(walletId, selectedBot._id);
      setShowSurrenderModal(false);

      // Show success message and return to selection
      setCurrentStep("selection");
      fetchData();
    } catch (error: any) {
      setShowSurrenderModal(false);
      setSurrenderErrorMessage(
        error.message || "Failed to surrender. Please try again."
      );
      setShowSurrenderErrorModal(true);
    } finally {
      setSurrenderLoading(false);
    }
  };

  const handleClaimReward = () => {
    setCurrentStep("selection");
    setBattleReward(null);
    fetchData();
  };

  const isEquipmentComplete = () => {
    const allFilled = Object.values(selectedEquipment).every(
      (item) => item !== null
    );
    console.log(
      "Equipment check:",
      selectedEquipment,
      "All filled:",
      allFilled
    );
    return allFilled;
  };

  const hasAnyEquipment = () =>
    Object.values(selectedEquipment).some((item) => item !== null);

  const getButtonText = () => {
    if (!hasAnyEquipment()) return "Select Equipment to Begin";
    if (!selectedEquipment.avatar) return "Select Avatar to Continue";
    if (!isEquipmentComplete()) return "Complete Your Loadout";
    return "⚔️ ENTER BATTLE ⚔️";
  };

  // Surrender Confirmation Modal Component
  const SurrenderModal = () => (
    <Modal
      visible={showSurrenderModal}
      transparent={true}
      animationType="fade"
      statusBarTranslucent={true}
      presentationStyle="overFullScreen"
    >
      <View style={styles.surrenderModalOverlay}>
        <View style={styles.surrenderModalContainer}>
          <ImageBackground
            source={{ uri: CLOUDINARY_URLS.BATTLESCREEN.attackLoadoutFrame }}
            style={styles.surrenderModalBackground}
            resizeMode="stretch"
          >
            <View style={styles.surrenderModalContent}>
              {/* Close Button */}
              <TouchableOpacity
                style={styles.surrenderModalCloseButton}
                onPress={() => setShowSurrenderModal(false)}
                activeOpacity={0.8}
              >
                <Text style={styles.surrenderModalCloseText}>×</Text>
              </TouchableOpacity>

              {/* Icon */}
              <View style={styles.surrenderModalIconContainer}>
                <Text style={styles.surrenderModalIcon}>⚠️</Text>
              </View>

              {/* Title */}
              <Text style={styles.surrenderModalTitle}>Surrender Battle</Text>

              {/* Message */}
              <Text style={styles.surrenderModalMessage}>
                Are you sure you want to surrender? You will lose this battle
                and return to the loadout screen.
              </Text>

              {/* Buttons */}
              <View style={styles.surrenderModalButtonContainer}>
                <TouchableOpacity
                  style={[
                    styles.surrenderModalButton,
                    styles.surrenderModalCancelButton,
                  ]}
                  onPress={() => setShowSurrenderModal(false)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.surrenderModalCancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.surrenderModalButton,
                    styles.surrenderModalSurrenderButton,
                  ]}
                  onPress={confirmSurrender}
                  disabled={surrenderLoading}
                  activeOpacity={0.8}
                >
                  {surrenderLoading ? (
                    <ActivityIndicator size="small" color="#FFF" />
                  ) : (
                    <Text style={styles.surrenderModalSurrenderText}>
                      Surrender
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </ImageBackground>
        </View>
      </View>
    </Modal>
  );

  // Reward screen
  if (currentStep === "reward" && battleReward) {
    return (
      <RewardScreen
        battleReward={battleReward}
        onClaimReward={handleClaimReward}
      />
    );
  }

  // Attack video
  if (currentStep === "attack_video") {
    return (
      <VideoScreen
        videoUrl={CLOUDINARY_URLS.BATTLESCREEN.ATTACK_EFFECT_VIDEO}
        onEnd={handleAttackVideoEnd}
        showSkip
      />
    );
  }

  // Battle UI
  if (currentStep === "battle") {
    return (
      <>
        <BattleScreen
          player={player}
          selectedBot={selectedBot}
          selectedEquipment={selectedEquipment}
          currentPlayerHealth={currentPlayerHealth}
          currentPlayerStamina={currentPlayerStamina}
          currentBotHealth={currentBotHealth}
          onAttack={handleAttack}
          onSurrender={handleSurrender}
        />
        <SurrenderModal />

        {/* Surrender Error Modal */}
        <AlertModal
          visible={showSurrenderErrorModal}
          type="error"
          title="Surrender Failed"
          message={surrenderErrorMessage}
          onClose={() => {
            setShowSurrenderErrorModal(false);
            setCurrentStep("selection");
            fetchData();
          }}
        />
      </>
    );
  }

  // Selection / loadout screen
  return (
    <View style={styles.container}>
      <ImageBackground
        source={{
          uri: CLOUDINARY_URLS.BATTLESCREEN.bg,
        }}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Image
              source={{ uri: CLOUDINARY_URLS.BATTLESCREEN.backButton }}
              style={styles.backButtonImage}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <View style={styles.titleWrapper}>
            <Image
              source={{
                uri: CLOUDINARY_URLS.BATTLESCREEN.prepareForBattleFrame,
              }}
              style={styles.titleImage}
              resizeMode="contain"
            />
          </View>
        </View>

        <View style={styles.loadoutMainContainer}>
          {/* Left Side - Equipment Slots with Frame */}
          <View style={styles.loadoutLeftPanel}>
            <ImageBackground
              source={{ uri: CLOUDINARY_URLS.BATTLESCREEN.attackLoadoutFrame }}
              style={styles.frameBackground}
              resizeMode="stretch"
            >
              <View style={styles.frameContent}>
                <Text style={styles.loadoutPanelTitle}>Select Loadout</Text>
                <LoadoutSelection
                  selectedEquipment={selectedEquipment}
                  onOpenSelection={handleOpenSelection}
                  onUnequip={handleUnequip}
                  activeSlot={currentSelectingType}
                />
              </View>
            </ImageBackground>
          </View>

          {/* Right Side - Item Selection or Ready Button with Frame */}
          <View style={styles.loadoutRightPanel}>
            <ImageBackground
              source={{ uri: CLOUDINARY_URLS.BATTLESCREEN.attackLoadoutFrame }}
              style={styles.frameBackground}
              resizeMode="stretch"
            >
              <View style={styles.frameContent}>
                {currentSelectingType ? (
                  <>
                    <Text style={styles.loadoutPanelTitle}>
                      {currentSelectingType.charAt(0).toUpperCase() +
                        currentSelectingType.slice(1)}
                    </Text>
                    <ScrollView
                      showsVerticalScrollIndicator={false}
                      contentContainerStyle={styles.rightPanelScroll}
                    >
                      {nftCategories[
                        currentSelectingType as keyof typeof nftCategories
                      ]?.length > 0 ? (
                        nftCategories[
                          currentSelectingType as keyof typeof nftCategories
                        ].map((nft: any) => {
                          const equipment: Equipment = {
                            id: nft.assetId,
                            assetId: nft.assetId,
                            name: nft.name,
                            img: nft.img,
                            image: nft.img,
                            type: currentSelectingType,
                            rarity: nft.rarity,
                            tier: nft.tier,
                            ap: nft.ap,
                            dp: nft.dp,
                          };
                          const isSelected =
                            (selectedEquipment as any)[currentSelectingType]
                              ?.id === equipment.id;

                          return (
                            <TouchableOpacity
                              key={equipment.id}
                              style={[
                                styles.rightPanelCard,
                                isSelected && styles.rightPanelCardSelected,
                              ]}
                              onPress={() => {
                                handleSelectEquipment(equipment);
                                setCurrentSelectingType(null);
                              }}
                              activeOpacity={0.7}
                            >
                              <Image
                                source={{ uri: equipment.image }}
                                style={styles.rightPanelImage}
                                resizeMode="cover"
                              />
                              <View style={styles.rightPanelDetails}>
                                <Text
                                  style={styles.rightPanelName}
                                  numberOfLines={1}
                                >
                                  {equipment.name}
                                </Text>
                                <Text style={styles.rightPanelRarity}>
                                  {equipment.rarity}
                                </Text>
                                <Text style={styles.rightPanelStats}>
                                  AP: {equipment.ap} | DP: {equipment.dp}
                                </Text>
                              </View>
                              {isSelected && (
                                <View style={styles.selectedBadge}>
                                  <Text style={styles.selectedBadgeText}>
                                    ✓
                                  </Text>
                                </View>
                              )}
                            </TouchableOpacity>
                          );
                        })
                      ) : (
                        <Text style={styles.noItemsText}>
                          No {currentSelectingType} available
                        </Text>
                      )}
                    </ScrollView>
                  </>
                ) : isEquipmentComplete() ? (
                  <ScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={styles.readyContainer}
                    showsVerticalScrollIndicator={false}
                  >
                    <Text style={styles.readyTitle}>Ready to Battle!</Text>

                    {/* Stats Breakdown */}
                    {statsBreakdown ? (
                      <View style={styles.statsBreakdownContainer}>
                        {/* Total Stats - Large Display */}
                        <View style={styles.totalStatsContainer}>
                          <View style={styles.totalStatBox}>
                            <Text style={styles.totalStatIcon}>⚔️</Text>
                            <Text style={styles.totalStatLabel}>
                              Total Attack
                            </Text>
                            <Text style={styles.totalStatValue}>
                              {statsBreakdown.attack.total}
                            </Text>
                          </View>
                          <View style={styles.totalStatBox}>
                            <Text style={styles.totalStatIcon}>🛡️</Text>
                            <Text style={styles.totalStatLabel}>
                              Total Defense
                            </Text>
                            <Text style={styles.totalStatValue}>
                              {statsBreakdown.defense.total}
                            </Text>
                          </View>
                        </View>

                        {/* Breakdown Details */}
                        <View>
                          <Text style={styles.breakdownTitle}>Breakdown</Text>

                          <View style={styles.breakdownRow}>
                            <Text style={styles.breakdownLabel}>
                              ⚔️ Attack:
                            </Text>
                            <View style={styles.breakdownValues}>
                              <Text style={styles.breakdownText}>
                                Base: {statsBreakdown.attack.base}
                              </Text>
                              <Text style={styles.breakdownText}>
                                Equipment: +{statsBreakdown.attack.equipment}
                              </Text>
                            </View>
                          </View>

                          <View style={styles.breakdownRow}>
                            <Text style={styles.breakdownLabel}>
                              🛡️ Defense:
                            </Text>
                            <View style={styles.breakdownValues}>
                              <Text style={styles.breakdownText}>
                                Base: {statsBreakdown.defense.base}
                              </Text>
                              <Text style={styles.breakdownText}>
                                Equipment: +{statsBreakdown.defense.equipment}
                              </Text>
                            </View>
                          </View>
                        </View>
                      </View>
                    ) : (
                      <View style={styles.statsBreakdownContainer}>
                        <ActivityIndicator size="large" color="#FFD700" />
                        <Text style={[styles.statsTitle, { marginTop: 10 }]}>
                          Calculating stats...
                        </Text>
                      </View>
                    )}

                    <TouchableOpacity
                      style={styles.readyButton}
                      onPress={handleStartFighting}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.readyButtonText}>
                        ⚔️ ENTER BATTLE ⚔️
                      </Text>
                    </TouchableOpacity>
                  </ScrollView>
                ) : (
                  <View style={styles.instructionContainer}>
                    <Text style={styles.instructionText}>
                      Select loadout to start battle
                    </Text>
                  </View>
                )}
              </View>
            </ImageBackground>
          </View>
        </View>
      </ImageBackground>

      {/* Health Depletion Alert Modal */}
      <AlertModal
        visible={showHealthDepletedModal}
        type="error"
        title="Health Depleted"
        message="Your health is depleted. Wait for 5 minutes for recovery or come back later."
        onClose={() => {
          setShowHealthDepletedModal(false);
          setCurrentStep("selection");
          fetchData();
        }}
      />

      {/* Battle Defeat Alert Modal */}
      <AlertModal
        visible={showBattleDefeatModal}
        type="error"
        title="Defeated!"
        message="You have been defeated in battle."
        onClose={() => {
          setShowBattleDefeatModal(false);
          setCurrentStep("selection");
          fetchData();
        }}
      />

      {/* Wallet Connection Error Alert Modal */}
      <AlertModal
        visible={showWalletErrorModal}
        type="error"
        title="Wallet Connection Failed"
        message={authError || "Failed to connect wallet. Please try again."}
        onClose={() => {
          setShowWalletErrorModal(false);
          clearError();
        }}
      />
    </View>
  );
};

export default AttackScreen;
