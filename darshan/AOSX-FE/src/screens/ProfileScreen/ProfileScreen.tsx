import React, {
  useEffect,
  useRef,
  useState,
  useMemo,
  memo,
  useCallback,
} from "react";
import {
  View,
  Image,
  TouchableOpacity,
  Text,
  ScrollView,
  Animated,
  Easing,
  ImageBackground,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { useNavigation } from "../../navigation/useNavigation";
import { CLOUDINARY_URLS } from "../../constants/cloudinary";
import OptimizedImage from "../../components/OptimizedImage";
import { styles } from "./ProfileScreen.styles";
import { useAuth } from "../WaxWallet/context/AuthContext";
import AlertModal from "../../components/AlertModal";
import { WalletConnectionModal } from "../HomeScreen/components";

/**
 * ProfileScreen.tsx
 * Optimized profile screen with external styles and proper navigation
 */

// Navigation type no longer needed with custom navigator

/* ---------------------- Types ---------------------- */
type InventoryTab =
  | "avatars"
  | "weapons"
  | "armors"
  | "helmets"
  | "shields"
  | "boots";

type Rarity =
  | "common"
  | "uncommon"
  | "rare"
  | "epic"
  | "legendary"
  | "mythic"
  | string;

interface Player {
  username: string;
  level: number;
  currentXp: number;
  nextLevelXp: number;
  walletAddress?: string;
  exp: number;
  health: number;
  maxHealth: number;
  stamina: number;
  maxStamina: number;
}

interface CombatStats {
  attack: number;
  defense: number;
  speed: number;
  luck: number;
  matches: number;
}

interface Performance {
  wins: number;
  losses: number;
  bestVictoryDamage: number;
}

// AlertModal component implementation
const WalletConnectionAlert: React.FC<{
  visible: boolean;
  onConnect: () => void;
  onDismiss: () => void;
}> = ({ visible, onConnect, onDismiss }) => {
  return (
    <AlertModal
      visible={visible}
      type="info"
      title="Wallet Connection Required"
      message="Please connect your wallet to access all profile features and manage your NFTs."
      onClose={onConnect}
      onDismiss={onDismiss}
    />
  );
};

// Required interfaces for the component
interface InventoryItem {
  id: string;
  name: string;
  rarity: Rarity;
  power?: number;
  quantity?: number;
  img?: string;
}

interface InventoryData {
  avatars: InventoryItem[];
  weapons: InventoryItem[];
  armors: InventoryItem[];
  helmets: InventoryItem[];
  shields: InventoryItem[];
  boots: InventoryItem[];
}

interface EquippedItems {
  avatar?: InventoryItem;
  weapon?: InventoryItem;
  armor?: InventoryItem;
  helmet?: InventoryItem;
  shield?: InventoryItem;
  boots?: InventoryItem;
  [key: string]: InventoryItem | undefined;
}

interface AlertModalState {
  visible: boolean;
  type: "success" | "error" | "info";
  title: string;
  message: string;
}

/* ---------------------- Component ---------------------- */
const ProfileScreen: React.FC = () => {
  const navigation = useNavigation();
  const {
    session,
    logout,
    loginWithAnchor,
    isLoading: authLoading,
    cancelAuthentication,
    error: authError,
    clearError,
  } = useAuth();
  const characterBounce = useRef(new Animated.Value(0)).current;

  // State for API data
  const [loading, setLoading] = useState(true);
  const [player, setPlayer] = useState<Player>({
    username: "Player",
    level: 1,
    currentXp: 0,
    nextLevelXp: 100,
    walletAddress: session?.accountName || "",
    exp: 0,
    health: 100,
    maxHealth: 100,
    stamina: 100,
    maxStamina: 100,
  });
  const [combatStats, setCombatStats] = useState<CombatStats>({
    attack: 0,
    defense: 0,
    speed: 0,
    luck: 0,
    matches: 0,
  });
  const [performance, setPerformance] = useState<Performance>({
    wins: 0,
    losses: 0,
    bestVictoryDamage: 0,
  });
  const [equippedItems, setEquippedItems] = useState<EquippedItems>({});
  const [inventoryData, setInventoryData] = useState<InventoryData>({
    avatars: [],
    weapons: [],
    armors: [],
    helmets: [],
    shields: [],
    boots: [],
  });

  const [activeInventoryTab, setActiveInventoryTab] =
    useState<InventoryTab>("avatars");

  // Alert Modal and Wallet Modal state
  const [alertModal, setAlertModal] = useState<AlertModalState>({
    visible: false,
    type: "info",
    title: "",
    message: "",
  });
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [showWalletErrorAlert, setShowWalletErrorAlert] = useState(false);
  const [userDismissedWalletPrompt, setUserDismissedWalletPrompt] =
    useState(false);

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleWalletConnectionNeeded = useCallback(() => {
    setAlertModal({
      visible: true,
      type: "info",
      title: "Connect Your Wallet",
      message:
        "Connect your wallet to view your complete profile, manage NFTs, and access all game features.",
    });
  }, []);

  const handleAlertModalClose = useCallback(() => {
    setAlertModal((prev) => ({ ...prev, visible: false }));
    setShowWalletModal(true);
  }, []);

  const handleAlertModalDismiss = useCallback(() => {
    setAlertModal((prev) => ({ ...prev, visible: false }));
    setUserDismissedWalletPrompt(true);
    // Don't navigate back, just stay on profile screen
  }, []);

  const handleWalletConnect = useCallback(async () => {
    try {
      await loginWithAnchor();
      setShowWalletModal(false);

      // Reset dismissed flag since wallet is now connected
      setUserDismissedWalletPrompt(false);

      // Show success message
      setShowSuccessAlert(true);

      // After successful connection, refresh the profile data

      // The useEffect with [session?.accountName] dependency will automatically
      // trigger and fetch the profile data for the newly connected wallet
    } catch (error) {
      // Error is handled by AuthContext and shown to user
    }
  }, [loginWithAnchor]);

  const handleHealthStaminaUpdate = useCallback(
    async (type: "health" | "stamina", change: number) => {
      const walletId = session?.accountName;
      if (!walletId) return;

      try {
        const { updateHealthStamina } = await import(
          "../../services/profileApi"
        );

        const currentValue = type === "health" ? player.health : player.stamina;
        const maxValue =
          type === "health" ? player.maxHealth : player.maxStamina;
        const newValue = Math.max(0, Math.min(maxValue, currentValue + change));

        const updates =
          type === "health" ? { health: newValue } : { stamina: newValue };

        await updateHealthStamina(walletId, updates);

        // Update local state immediately for better UX
        setPlayer((prev) => ({
          ...prev,
          [type]: newValue,
        }));
      } catch (error) {
        console.error(`Error updating ${type}:`, error);
      }
    },
    [
      session?.accountName,
      player.health,
      player.stamina,
      player.maxHealth,
      player.maxStamina,
    ]
  );

  const handleLogout = useCallback(async () => {
    try {
      console.log("ProfileScreen: Starting logout process...");

      // Import logout from loginApi to clear token
      const { removeToken } = await import(
        "../../screens/LoadingScreen/loginApi"
      );

      // Import RewardsCache to clear rewards data
      const { RewardsCache } = await import(
        "../RewardsScreen/reward_services/rewardsCache"
      );

      // Clear token from AsyncStorage
      await removeToken();
      console.log("ProfileScreen: Token removed from AsyncStorage");

      // Clear rewards cache from AsyncStorage
      await RewardsCache.clearCache();
      console.log("ProfileScreen: Rewards cache cleared");

      // Clear AuthContext session
      await logout();
      console.log("ProfileScreen: AuthContext session cleared");

      // Clear welcome modal flag so it shows again for next login
      const AsyncStorage = await import(
        "@react-native-async-storage/async-storage"
      );
      await AsyncStorage.default.removeItem("@aosx_has_seen_welcome");
      console.log("ProfileScreen: Welcome modal flag cleared");

      // Store logout flag to trigger immediate check in App.tsx
      await AsyncStorage.default.setItem("@aosx_logout_flag", "true");
      console.log("ProfileScreen: Logout flag set");

      console.log("ProfileScreen: Logout completed successfully");
    } catch (error) {
      console.error("ProfileScreen: Logout error:", error);
    }
  }, [logout]);

  // Handle wallet connection errors
  useEffect(() => {
    if (authError) {
      setShowWalletErrorAlert(true);
    }
  }, [authError]);

  // Load stored user data immediately on mount and check wallet connection
  useEffect(() => {
    const loadStoredUserData = async () => {
      try {
        const { getUserData } = await import(
          "../../screens/LoadingScreen/loginApi"
        );
        const storedUserData = await getUserData();

        if (storedUserData?.name) {
          setPlayer((prev) => ({
            ...prev,
            username: storedUserData.name,
          }));
        }

        // Check if wallet is connected
        const walletId = session?.accountName;
        if (!walletId && !userDismissedWalletPrompt) {
          // No wallet connected and user hasn't dismissed the prompt, show alert modal
          setAlertModal({
            visible: true,
            type: "info",
            title: "Wallet Connection Required",
            message:
              "Please connect your wallet to access your profile features and manage your NFTs.",
          });
        }
      } catch (error) {
        console.error("Error loading stored user data:", error);
      }
    };

    loadStoredUserData();
  }, [session?.accountName, userDismissedWalletPrompt]);

  // Fetch profile data from API
  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setLoading(true);

        // Get stored user data from login
        const { getUserData } = await import(
          "../../screens/LoadingScreen/loginApi"
        );
        const storedUserData = await getUserData();

        const walletId = session?.accountName || "";
        if (!walletId) {
          console.log("No wallet ID available - skipping profile fetch");
          setLoading(false);
          return;
        }

        try {
          const { getUserProfile } = await import("../../services/profileApi");
          console.log(
            "ProfileScreen: Calling getUserProfile with walletId:",
            walletId
          );
          const response = await getUserProfile(walletId);
          console.log("ProfileScreen: API response:", response);

          if (response && response.success && response.data) {
            const data = response.data;

            // Update player info - use stored user name as fallback
            setPlayer({
              username:
                data.profile.name ||
                data.profile.username ||
                storedUserData?.name ||
                session?.accountName?.slice(0, 8) + "..." ||
                "Player",
              level: data.profile.level,
              currentXp: data.profile.currentXp,
              nextLevelXp: data.profile.nextLevelXp,
              walletAddress: data.profile.walletId || "",
              exp: data.profile.exp,
              health: data.profile.health || 100,
              maxHealth: data.profile.maxHealth || 100,
              stamina: data.profile.stamina || 100,
              maxStamina: data.profile.maxStamina || 100,
            });

            // Update combat stats
            setCombatStats({
              attack: data.combatStats.attack,
              defense: data.combatStats.defense,
              speed: data.combatStats.speed,
              luck: data.combatStats.luck,
              matches: data.combatStats.matches,
            });

            // Update performance
            setPerformance({
              wins: data.performance.wins,
              losses: data.performance.losses,
              bestVictoryDamage: data.performance.best_victory_damage,
            });

            // Update inventory - map API data to component format
            setInventoryData({
              avatars: (data.inventory.avatars || []).map((item: any) => ({
                id: item.asset_id,
                name: item.name,
                rarity: item.rarity,
                power: Number(item.power || item.ap || 0),
                img: item.img,
              })),
              weapons: (data.inventory.weapons || []).map((item: any) => ({
                id: item.asset_id,
                name: item.name,
                rarity: item.rarity,
                power: Number(item.power || item.ap || 0),
                img: item.img,
              })),
              armors: (data.inventory.armors || []).map((item: any) => ({
                id: item.asset_id,
                name: item.name,
                rarity: item.rarity,
                power: Number(item.power || item.dp || 0),
                img: item.img,
              })),
              helmets: (data.inventory.helmets || []).map((item: any) => ({
                id: item.asset_id,
                name: item.name,
                rarity: item.rarity,
                power: Number(item.power || item.dp || 0),
                img: item.img,
              })),
              shields: (data.inventory.shields || []).map((item: any) => ({
                id: item.asset_id,
                name: item.name,
                rarity: item.rarity,
                power: Number(item.power || item.dp || 0),
                img: item.img,
              })),
              boots: (data.inventory.boots || []).map((item: any) => ({
                id: item.asset_id,
                name: item.name,
                rarity: item.rarity,
                power: Number(item.power || item.dp || 0),
                img: item.img,
              })),
            });

            // Update equipped items
            setEquippedItems({
              avatar: data.equipped.avatar
                ? {
                    id: data.equipped.avatar.asset_id,
                    name: data.equipped.avatar.name,
                    rarity: data.equipped.avatar.rarity,
                    power: Number(
                      data.equipped.avatar.power || data.equipped.avatar.ap || 0
                    ),
                    img: data.equipped.avatar.img,
                  }
                : undefined,
              weapon: data.equipped.weapon
                ? {
                    id: data.equipped.weapon.asset_id,
                    name: data.equipped.weapon.name,
                    rarity: data.equipped.weapon.rarity,
                    power: Number(
                      data.equipped.weapon.power || data.equipped.weapon.ap || 0
                    ),
                  }
                : undefined,
              armor: data.equipped.armor
                ? {
                    id: data.equipped.armor.asset_id,
                    name: data.equipped.armor.name,
                    rarity: data.equipped.armor.rarity,
                    power: Number(
                      data.equipped.armor.power || data.equipped.armor.dp || 0
                    ),
                  }
                : undefined,
              helmet: data.equipped.helmet
                ? {
                    id: data.equipped.helmet.asset_id,
                    name: data.equipped.helmet.name,
                    rarity: data.equipped.helmet.rarity,
                    power: Number(
                      data.equipped.helmet.power || data.equipped.helmet.dp || 0
                    ),
                  }
                : undefined,
              shield: data.equipped.shield
                ? {
                    id: data.equipped.shield.asset_id,
                    name: data.equipped.shield.name,
                    rarity: data.equipped.shield.rarity,
                    power: Number(
                      data.equipped.shield.power || data.equipped.shield.dp || 0
                    ),
                  }
                : undefined,
              boots: data.equipped.boots
                ? {
                    id: data.equipped.boots.asset_id,
                    name: data.equipped.boots.name,
                    rarity: data.equipped.boots.rarity,
                    power: Number(
                      data.equipped.boots.power || data.equipped.boots.dp || 0
                    ),
                  }
                : undefined,
            });
          }
        } catch (profileError: any) {
          console.error("Error fetching profile data from API:", profileError);

          // If profile API fails, still show basic user info from stored data
          if (storedUserData?.name) {
            setPlayer((prev) => ({
              ...prev,
              username: storedUserData.name,
              walletAddress: walletId,
            }));
          }

          // Set default values for failed API calls
          setCombatStats({
            attack: 0,
            defense: 0,
            speed: 0,
            luck: 0,
            matches: 0,
          });

          setPerformance({
            wins: 0,
            losses: 0,
            bestVictoryDamage: 0,
          });

          // Show user-friendly error message
          console.log(
            "Profile API is currently unavailable. Showing basic profile information."
          );

          // Only show error alert for server errors (500), not for missing profiles
          if (profileError.response?.status === 500) {
            setShowErrorAlert(true);
          }
        }
      } catch (error) {
        console.error("Error in fetchProfileData:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, [session?.accountName]);

  // Real-time health and stamina updates
  useEffect(() => {
    const updateHealthStamina = async () => {
      const walletId = session?.accountName;
      if (!walletId) {
        console.log("ProfileScreen: No wallet ID for health/stamina update");
        return;
      }

      try {
        console.log(
          "ProfileScreen: Updating health/stamina for wallet:",
          walletId
        );
        const { getUserProfile } = await import("../../services/profileApi");
        const response = await getUserProfile(walletId);

        if (response && response.success && response.data) {
          const newHealth = response.data.profile.health || 100;
          const newMaxHealth = response.data.profile.maxHealth || 100;
          const newStamina = response.data.profile.stamina || 100;
          const newMaxStamina = response.data.profile.maxStamina || 100;

          console.log("ProfileScreen: Health/Stamina update:", {
            health: newHealth,
            maxHealth: newMaxHealth,
            stamina: newStamina,
            maxStamina: newMaxStamina,
          });

          setPlayer((prev) => ({
            ...prev,
            health: newHealth,
            maxHealth: newMaxHealth,
            stamina: newStamina,
            maxStamina: newMaxStamina,
            level: response.data.profile.level || prev.level,
            exp: response.data.profile.exp || prev.exp,
          }));

          // Update combat stats in real-time
          setCombatStats({
            attack: response.data.combatStats.attack,
            defense: response.data.combatStats.defense,
            speed: response.data.combatStats.speed,
            luck: response.data.combatStats.luck,
            matches: response.data.combatStats.matches,
          });

          // Update performance in real-time
          setPerformance({
            wins: response.data.performance.wins,
            losses: response.data.performance.losses,
            bestVictoryDamage: response.data.performance.best_victory_damage,
          });
        }
      } catch (error) {
        console.error("ProfileScreen: Error updating health/stamina:", error);
      }
    };

    // Update every 3 seconds when wallet is connected (reduced from 5 seconds)
    const walletId = session?.accountName;
    if (walletId) {
      console.log(
        "ProfileScreen: Starting health/stamina real-time updates for:",
        walletId
      );
      const interval = setInterval(updateHealthStamina, 3000);
      return () => {
        console.log("ProfileScreen: Stopping health/stamina real-time updates");
        clearInterval(interval);
      };
    }
  }, [session?.accountName]);

  // --------- ANIMATION ----------
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(characterBounce, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(characterBounce, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [characterBounce]);

  const characterTranslateY = characterBounce.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -15],
  });

  // --------- HELPERS ----------
  // Removed unused xpPercent calculation

  const winRate = useMemo(() => {
    const total = performance.wins + performance.losses;
    if (!total) return 0;
    return Math.round((performance.wins / total) * 100);
  }, [performance.wins, performance.losses]);

  const truncateAddress = (addr?: string): string => {
    if (!addr) return "";
    if (addr.length <= 12) return addr;
    return `${addr.slice(0, 6)}...${addr.slice(-6)}`;
  };

  const rarityColor = (rarity?: Rarity): string => {
    switch ((rarity || "").toLowerCase()) {
      case "common":
        return "#9CA3AF"; // gray
      case "uncommon":
        return "#22C55E"; // green
      case "rare":
        return "#3B82F6"; // blue
      case "epic":
        return "#A855F7"; // purple
      case "legendary":
        return "#FACC15"; // gold
      case "mythic":
        return "#EC4899"; // mythic-ish
      default:
        return "#6B7280";
    }
  };

  const inventoryItems: InventoryItem[] =
    inventoryData[activeInventoryTab] || [];

  const renderEquippedRow = useCallback(
    (label: string, key: keyof EquippedItems) => {
      const item = equippedItems[key];
      const color = item ? rarityColor(item.rarity) : "#4B5563";
      return (
        <View style={styles.equippedRow} key={String(key)}>
          <Text style={styles.equippedLabel}>{label}</Text>
          <View style={[styles.equippedBadge, { borderColor: color }]}>
            <Text style={[styles.equippedName, { color }]} numberOfLines={1}>
              {item ? item.name : "None equipped"}
            </Text>
          </View>
        </View>
      );
    },
    [equippedItems]
  );

  // --------- UI ----------

  return (
    <View style={styles.screen}>
      {/* Background Image */}
      <OptimizedImage
        uri={CLOUDINARY_URLS.PROFILE.bg}
        style={styles.backgroundImage}
        resizeMode="cover"
      />

      {/* Back Button */}
      <TouchableOpacity style={styles.backButton} onPress={handleBack}>
        <OptimizedImage
          uri={CLOUDINARY_URLS.PROFILE.backButton}
          style={styles.backButtonImage}
          resizeMode="contain"
        />
      </TouchableOpacity>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <OptimizedImage
          uri={CLOUDINARY_URLS.PROFILE.logoutButton}
          style={styles.logoutButtonImage}
          resizeMode="contain"
        />
      </TouchableOpacity>

      <View style={styles.overlay}>
        {/* Banner at top with profile overlays */}
        <View style={styles.bannerContainer}>
          <OptimizedImage
            uri={CLOUDINARY_URLS.PROFILE.profileBanner}
            style={styles.bannerImage}
            resizeMode="contain"
          />
        </View>

        <View style={styles.content}>
          {/* Left: Character */}
          <View style={styles.characterColumn}>
            <Animated.Image
              source={{ uri: CLOUDINARY_URLS.PROFILE.profileCharacter }}
              style={[
                styles.characterImage,
                {
                  transform: [{ translateY: characterTranslateY as any }],
                },
              ]}
              resizeMode="contain"
            />
          </View>

          {/* Right: Scrollable Cards Container */}
          <ScrollView
            style={styles.cardsScrollView}
            contentContainerStyle={styles.cardsScrollContent}
            showsVerticalScrollIndicator={false}
            bounces={true}
            scrollEventThrottle={16}
          >
            {/* 1) Character Info Card */}
            <View style={styles.fullCardItem}>
              <ImageBackground
                source={{ uri: CLOUDINARY_URLS.PROFILE.characterInfoCard }}
                style={styles.cardImage}
                resizeMode="stretch"
              >
                <View style={styles.cardInner}>
                  {/* Left circle area – avatar */}
                  <View style={styles.characterInfoRow}>
                    <View style={styles.characterCircleWrapper}>
                      <Image
                        source={{
                          uri: CLOUDINARY_URLS.PROFILE.defaultProfilePicture,
                        }}
                        style={styles.characterCircleImage}
                        resizeMode="cover"
                      />
                    </View>

                    {/* Right side info */}
                    <View style={styles.characterInfoTable}>
                      <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Username</Text>
                        <Text style={styles.infoValue}>{player.username}</Text>
                      </View>
                      <TouchableOpacity
                        style={styles.infoRow}
                        onPress={handleWalletConnectionNeeded}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.infoLabel}>Wallet</Text>
                        <Text style={styles.infoValue}>
                          {player.walletAddress
                            ? truncateAddress(player.walletAddress)
                            : "Connect Wallet"}
                        </Text>
                      </TouchableOpacity>
                      <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Level</Text>
                        <Text style={styles.infoValue}>{player.level}</Text>
                      </View>
                      <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>EXP</Text>
                        <Text style={styles.infoValue}>{player.exp}</Text>
                      </View>
                    </View>
                  </View>

                  {/* Level, Experience, Health and Stamina display */}
                  <View style={styles.equippedSection}>
                    {/* Level Display */}
                    <View style={styles.levelDisplayRow}>
                      <Text style={styles.levelDisplayText}>
                        Level {player.level}
                      </Text>
                    </View>
                    {/* Experience Progress Bar */}
                    <View style={styles.healthStaminaRow}>
                      <Text style={styles.healthStaminaLabel}>EXP</Text>
                      <View style={styles.healthStaminaBarContainer}>
                        <View style={styles.healthStaminaBar}>
                          <LinearGradient
                            colors={[
                              "#53e689ff",
                              "#23a252ff",
                              "#0e4922ff",
                              "#04230eff",
                            ]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 0, y: 1 }}
                            style={[
                              styles.healthStaminaFill,
                              {
                                width: `${
                                  player.nextLevelXp > 0
                                    ? Math.min(
                                        100,
                                        Math.max(
                                          0,
                                          (player.currentXp /
                                            player.nextLevelXp) *
                                            100
                                        )
                                      )
                                    : 0
                                }%`,
                              },
                            ]}
                          />
                        </View>
                        <Text style={styles.healthStaminaText}>
                          {Math.round(player.currentXp)}/
                          {Math.round(player.nextLevelXp)}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.healthStaminaRow}>
                      <Text style={styles.healthStaminaLabel}>Health</Text>
                      <View style={styles.healthStaminaBarContainer}>
                        <View style={styles.healthStaminaBar}>
                          <LinearGradient
                            colors={[
                              "#f2c7cdff",
                              "#eaa6b2ff",
                              "#d46b7aff",
                              "#b83a4cff",
                              "#8e1f31ff",
                              "#5a101cff",
                              "#2e060dff",
                            ]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 0, y: 1 }}
                            style={[
                              styles.healthStaminaFill,
                              {
                                width: `${
                                  (player.health / player.maxHealth) * 100
                                }%`,
                              },
                            ]}
                          />
                        </View>
                        <Text style={styles.healthStaminaText}>
                          {Math.round(player.health)}/
                          {Math.round(player.maxHealth)}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.healthStaminaRow}>
                      <Text style={styles.healthStaminaLabel}>Stamina</Text>
                      <View style={styles.healthStaminaBarContainer}>
                        <View style={styles.healthStaminaBar}>
                          <LinearGradient
                            colors={[
                              "#00D4FF",
                              "#02A9E3",
                              "#056CBB",
                              "#0651A9",
                              "#090979",
                              "#020024",
                            ]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 0, y: 1 }}
                            style={[
                              styles.healthStaminaFill,
                              {
                                width: `${
                                  (player.stamina / player.maxStamina) * 100
                                }%`,
                              },
                            ]}
                          />
                        </View>
                        <Text style={styles.healthStaminaText}>
                          {Math.round(player.stamina)}/
                          {Math.round(player.maxStamina)}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              </ImageBackground>
            </View>

            {/* 2) Stats Card */}
            <View style={styles.fullCardItem}>
              <ImageBackground
                source={{ uri: CLOUDINARY_URLS.PROFILE.statsSection }}
                style={styles.cardImage}
                resizeMode="stretch"
              >
                <View style={styles.cardInner}>
                  {/* Stats grid */}
                  <View style={styles.statsGrid}>
                    <View style={styles.statItem}>
                      <Text style={styles.statLabel}>Attack Power</Text>
                      <Text style={styles.statValue}>{combatStats.attack}</Text>
                    </View>
                    <View style={styles.statItem}>
                      <Text style={styles.statLabel}>Defense Power</Text>
                      <Text style={styles.statValue}>
                        {combatStats.defense}
                      </Text>
                    </View>
                  </View>

                  {/* Mini performance table at bottom */}
                  <View style={styles.performanceTable}>
                    <View style={styles.performanceRow}>
                      <Text style={styles.performanceLabel}>Matches</Text>
                      <Text style={styles.performanceValue}>
                        {combatStats.matches}
                      </Text>
                    </View>
                    <View style={styles.performanceRow}>
                      <Text style={styles.performanceLabel}>Wins</Text>
                      <Text style={styles.performanceValue}>
                        {performance.wins}
                      </Text>
                    </View>
                    <View style={styles.performanceRow}>
                      <Text style={styles.performanceLabel}>Losses</Text>
                      <Text style={styles.performanceValue}>
                        {performance.losses}
                      </Text>
                    </View>
                    <View style={styles.performanceRow}>
                      <Text style={styles.performanceLabel}>Win Rate</Text>
                      <Text style={styles.performanceValue}>{winRate}%</Text>
                    </View>
                    <View style={styles.performanceRow}>
                      <Text style={styles.performanceLabel}>Best Victory</Text>
                      <Text style={styles.performanceValue}>
                        {performance.bestVictoryDamage} damage
                      </Text>
                    </View>
                  </View>
                </View>
              </ImageBackground>
            </View>

            {/* 3) Inventory Card */}
            <View style={styles.fullCardItem}>
              <ImageBackground
                source={{ uri: CLOUDINARY_URLS.PROFILE.inventory }}
                style={styles.cardImage}
                resizeMode="stretch"
              >
                <View style={styles.cardInner}>
                  {/* Tabs */}
                  <View style={styles.inventoryTabsRow}>
                    {(
                      [
                        "avatars",
                        "weapons",
                        "armors",
                        "helmets",
                        "shields",
                        "boots",
                      ] as InventoryTab[]
                    ).map((tab) => (
                      <TouchableOpacity
                        key={tab}
                        onPress={() => setActiveInventoryTab(tab)}
                        style={[
                          styles.inventoryTab,
                          activeInventoryTab === tab &&
                            styles.inventoryTabActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.inventoryTabText,
                            activeInventoryTab === tab &&
                              styles.inventoryTabTextActive,
                          ]}
                        >
                          {tab === "avatars" && "Avatars"}
                          {tab === "weapons" && "Weapons"}
                          {tab === "armors" && "Armors"}
                          {tab === "helmets" && "Helmets"}
                          {tab === "shields" && "Shields"}
                          {tab === "boots" && "Boots"}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {/* Inventory horizontal scroll */}
                  {inventoryItems.length === 0 ? (
                    <Text style={styles.emptyInventoryText}>
                      No items in this category.
                    </Text>
                  ) : (
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.inventoryScrollContent}
                      style={styles.inventoryScrollView}
                    >
                      {inventoryItems.map((item, index) => {
                        const color = rarityColor(item.rarity);
                        return (
                          <ImageBackground
                            key={`${activeInventoryTab}-${item.id || index}`}
                            source={{
                              uri: CLOUDINARY_URLS.BATTLESCREEN.letterPage,
                            }}
                            style={[
                              styles.inventoryItem,
                              { borderColor: color },
                            ]}
                            resizeMode="stretch"
                          >
                            <View style={styles.inventoryItemContent}>
                              {item.img && (
                                <Image
                                  source={{ uri: item.img }}
                                  style={styles.inventoryItemImage}
                                  resizeMode="cover"
                                />
                              )}
                              <Text
                                style={styles.inventoryItemName}
                                numberOfLines={1}
                              >
                                {item.name}
                              </Text>
                              {typeof item.power === "number" && (
                                <Text style={styles.inventoryItemSub}>
                                  Power: {item.power}
                                </Text>
                              )}
                              {typeof item.quantity === "number" && (
                                <Text style={styles.inventoryItemSub}>
                                  x{item.quantity}
                                </Text>
                              )}
                              <Text
                                style={[styles.inventoryItemRarity, { color }]}
                              >
                                {String(item.rarity).toUpperCase()}
                              </Text>
                            </View>
                          </ImageBackground>
                        );
                      })}
                    </ScrollView>
                  )}

                  {/* Summary line under grid (table-style) */}
                  <View style={styles.inventorySummaryRow}>
                    <Text style={styles.inventorySummaryLabel}>Category:</Text>
                    <Text style={styles.inventorySummaryValue}>
                      {activeInventoryTab === "avatars" && "Avatars"}
                      {activeInventoryTab === "weapons" && "Weapons"}
                      {activeInventoryTab === "armors" && "Armors"}
                      {activeInventoryTab === "helmets" && "Helmets"}
                      {activeInventoryTab === "shields" && "Shields"}
                      {activeInventoryTab === "boots" && "Boots"}
                    </Text>
                    <Text style={styles.inventorySummaryLabel}>Items:</Text>
                    <Text style={styles.inventorySummaryValue}>
                      {inventoryItems.length}
                    </Text>
                  </View>
                </View>
              </ImageBackground>
            </View>

            {/* If you later want a 4th "gap" card for more tables, you can add it here */}
          </ScrollView>
        </View>
      </View>

      {/* Wallet Connection Alert */}
      <WalletConnectionAlert
        visible={alertModal.visible}
        onConnect={handleAlertModalClose}
        onDismiss={handleAlertModalDismiss}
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
          setUserDismissedWalletPrompt(true);
        }}
        onConnectAnchor={handleWalletConnect}
        isConnecting={authLoading}
      />

      {/* Error Alert Modal */}
      <AlertModal
        visible={showErrorAlert}
        type="error"
        title="Server Error"
        message="The profile service is temporarily unavailable. Some features may not work properly. Please try again later."
        onClose={() => setShowErrorAlert(false)}
      />

      {/* Success Alert Modal */}
      <AlertModal
        visible={showSuccessAlert}
        type="success"
        title="Wallet Connected!"
        message="Your wallet has been successfully connected. Your profile is now loading with your wallet data."
        onClose={() => setShowSuccessAlert(false)}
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
    </View>
  );
};

export default memo(ProfileScreen);
