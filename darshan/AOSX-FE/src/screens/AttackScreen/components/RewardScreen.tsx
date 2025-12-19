import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ImageBackground,
  Image,
} from "react-native";
import { styles } from "../AttackScreen.styles";
import { CLOUDINARY_URLS } from "../../../constants/cloudinary";

interface RewardScreenProps {
  battleReward: any;
  onClaimReward: () => void;
}

export const RewardScreen: React.FC<RewardScreenProps> = ({
  battleReward,
  onClaimReward,
}) => {
  const levelingResult = battleReward.levelingResult;
  const leveledUp = levelingResult?.leveledUp;

  return (
    <View style={styles.container}>
      <ImageBackground
        source={{
          uri: CLOUDINARY_URLS.BATTLESCREEN.bg,
        }}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        {/* Horizontal Popup Modal */}
        <View style={styles.rewardPopupOverlay}>
          <View style={styles.rewardHorizontalContainer}>
            {/* Frame Background */}
            <ImageBackground
              source={{ uri: CLOUDINARY_URLS.BATTLESCREEN.attackLoadoutFrame }}
              style={styles.rewardHorizontalFrame}
              resizeMode="stretch"
            >
              <View style={styles.rewardHorizontalContent}>
                {/* Victory Title - Top Center */}
                <Text style={styles.rewardTitle}> VICTORY!</Text>

                {/* Main Content Layout */}
                <View style={styles.rewardMainContent}>
                  {/* Top Row - XP and Coins */}
                  <View style={styles.rewardTopRow}>
                    <View style={styles.rewardStatBox}>
                      <Text style={styles.rewardStatIcon}>⭐</Text>
                      <Text style={styles.rewardStatValue}>
                        +{battleReward.xp || 0}
                      </Text>
                      <Text style={styles.rewardStatLabel}>XP Gained</Text>
                    </View>

                    <View style={styles.rewardStatBox}>
                      <Text style={styles.rewardStatIcon}>💰</Text>
                      <Text style={styles.rewardStatValue}>
                        +{battleReward.coins}
                      </Text>
                      <Text style={styles.rewardStatLabel}>Coins</Text>
                    </View>

                    {leveledUp && (
                      <View style={styles.rewardStatBox}>
                        <Text style={styles.rewardStatIcon}>🎊</Text>
                        <Text style={styles.rewardStatValue}>
                          {levelingResult.oldLevel} → {levelingResult.newLevel}
                        </Text>
                        <Text style={styles.rewardStatLabel}>Level Up!</Text>
                      </View>
                    )}
                  </View>

                  {/* Bottom Section - NFT Reward */}
                  {battleReward.nft ? (
                    <View style={styles.rewardNftSection}>
                      <View style={styles.rewardNftLeft}>
                        <Image
                          source={{ uri: battleReward.nft.img }}
                          style={styles.rewardNftImageLarge}
                          resizeMode="contain"
                        />
                      </View>
                      <View style={styles.rewardNftRight}>
                        <Text style={styles.rewardNftTitle}>🎁 New Item!</Text>
                        <Text style={styles.rewardNftName}>
                          {battleReward.nft.name}
                        </Text>
                        <Text style={styles.rewardNftRarity}>
                          {battleReward.nft.rarity
                            ? battleReward.nft.rarity.toUpperCase()
                            : "COMMON"}
                        </Text>
                        <View style={styles.rewardNftStatsRow}>
                          <Text style={styles.rewardNftStats}>
                            ⚔️ {battleReward.nft.ap || 0}
                          </Text>
                          <Text style={styles.rewardNftStats}>
                            🛡️ {battleReward.nft.dp || 0}
                          </Text>
                        </View>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.rewardNoNftSection}>
                      <Text style={styles.rewardNoNftIcon}>💔</Text>
                      <Text style={styles.rewardNoNftText}>
                        No equipment dropped this time
                      </Text>
                    </View>
                  )}
                </View>

                {/* Claim Button - Bottom Center */}
                <TouchableOpacity
                  style={styles.claimButtonImage}
                  onPress={onClaimReward}
                >
                  <Image
                    source={{ uri: CLOUDINARY_URLS.BATTLESCREEN.claimButton }}
                    style={styles.claimButtonImageStyle}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              </View>
            </ImageBackground>
          </View>
        </View>
      </ImageBackground>
    </View>
  );
};
