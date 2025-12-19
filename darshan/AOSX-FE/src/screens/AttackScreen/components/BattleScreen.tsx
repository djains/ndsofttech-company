import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ImageBackground,
  Image,
} from "react-native";
import { styles } from "../AttackScreen.styles";
import { Bot, Player, Equipment } from "../../../services/battleService";
import { CLOUDINARY_URLS } from "../../../constants/cloudinary";

interface BattleScreenProps {
  player: Player | null;
  selectedBot: Bot | null;
  selectedEquipment: Record<string, Equipment | null>;
  currentPlayerHealth: number;
  currentPlayerStamina: number;
  currentBotHealth: number;
  onAttack: () => void;
  onSurrender: () => void;
}

export const BattleScreen: React.FC<BattleScreenProps> = ({
  player,
  selectedBot,
  selectedEquipment,
  currentPlayerHealth,
  currentPlayerStamina,
  currentBotHealth,
  onAttack,
  onSurrender,
}) => {
  const playerHealthPercent = Math.round(
    (currentPlayerHealth / (player?.maxHealth || 100)) * 100
  );
  const playerStaminaPercent = Math.round(
    (currentPlayerStamina / (player?.maxStamina || 100)) * 100
  );
  const botHealthPercent = Math.round(
    (currentBotHealth / (selectedBot?.health || 100)) * 100
  );

  return (
    <View style={styles.container}>
      <ImageBackground
        source={{ uri: CLOUDINARY_URLS.BATTLESCREEN.bg }}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        <View style={styles.battleContainer}>
          {/* Player Card */}
          <View style={styles.battleCard}>
            {/* Frame Header */}
            <Image
              source={{ uri: CLOUDINARY_URLS.BATTLESCREEN.frameHeader }}
              style={styles.frameHeader}
              resizeMode="contain"
            />

            {/* Main Container with Dark Background */}
            <View style={styles.statsCardBackground}>
              {/* Character Avatar */}
              <View style={styles.avatarContainer}>
                <Image
                  source={{
                    uri:
                      selectedEquipment.avatar?.image ||
                      player?.img ||
                      "https://res.cloudinary.com/djcierone/image/upload/v1763715368/profile_character_ydvv0s.png",
                  }}
                  style={styles.avatarImage}
                  resizeMode="cover"
                />
              </View>

              {/* Character Name */}
              <Text style={styles.battleCharacterName}>
                {player?.name ||
                  `${player?.walletId?.slice(0, 8)}...` ||
                  "Player"}
              </Text>

              {/* Health and Stamina - Horizontal Row */}
              <View style={styles.healthStaminaRow}>
                <View style={styles.statItemHorizontal}>
                  <Text style={styles.statLabelHorizontal}>❤️ Health</Text>
                  <View style={styles.statCircleHorizontal}>
                    <Text style={styles.statValueHorizontal}>
                      {playerHealthPercent}%
                    </Text>
                  </View>
                </View>

                <View style={styles.statItemHorizontal}>
                  <Text style={styles.statLabelHorizontal}>⚡ Stamina</Text>
                  <View
                    style={[
                      styles.statCircleHorizontal,
                      styles.staminaCircleHorizontal,
                    ]}
                  >
                    <Text style={styles.statValueHorizontal}>
                      {playerStaminaPercent}%
                    </Text>
                  </View>
                </View>
              </View>

              {/* Attack & Defense Row */}
              <View style={styles.attackDefenseRowNew}>
                <View style={styles.attackDefenseItemNew}>
                  <Text style={styles.attackDefenseIcon}>⚔️</Text>
                  <Text style={styles.attackDefenseLabel}>Attack</Text>
                  <Text style={styles.attackDefenseValue}>
                    {player?.attack || 61}
                  </Text>
                </View>
                <View style={styles.attackDefenseItemNew}>
                  <Text style={styles.attackDefenseIcon}>🛡️</Text>
                  <Text style={styles.attackDefenseLabel}>Defense</Text>
                  <Text style={styles.attackDefenseValue}>
                    {player?.defense || 95}
                  </Text>
                </View>
              </View>
            </View>

            {/* Frame Footer */}
            <Image
              source={{ uri: CLOUDINARY_URLS.BATTLESCREEN.frameFooter }}
              style={styles.frameFooter}
              resizeMode="contain"
            />
          </View>

          {/* Center Action Buttons */}
          <View style={styles.centerActionButtons}>
            <View style={styles.buttonsInnerContainer}>
              <View style={styles.attackButtonContainer}>
                <TouchableOpacity onPress={onAttack}>
                  <Image
                    source={{
                      uri: CLOUDINARY_URLS.BATTLESCREEN.attackButton,
                    }}
                    style={styles.attackButtonImage}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              </View>
              <View style={styles.surrenderButtonContainer}>
                <TouchableOpacity onPress={onSurrender}>
                  <Image
                    source={{
                      uri: CLOUDINARY_URLS.BATTLESCREEN.surrenderButton,
                    }}
                    style={styles.surrenderButtonImage}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Enemy Card */}
          <View style={styles.battleCard}>
            {/* Frame Header */}
            <Image
              source={{ uri: CLOUDINARY_URLS.BATTLESCREEN.frameHeader }}
              style={styles.frameHeader}
              resizeMode="contain"
            />

            {/* Main Container with Dark Background */}
            <View style={styles.statsCardBackground}>
              {/* Character Avatar */}
              <View style={styles.avatarContainer}>
                <Image
                  source={{
                    uri:
                      selectedBot?.img ||
                      "https://picsum.photos/seed/enemy/200/200",
                  }}
                  style={styles.avatarImage}
                  resizeMode="cover"
                />
              </View>

              {/* Character Name */}
              <Text style={styles.battleCharacterName}>
                {selectedBot?.name || "Flame drifter"}
              </Text>

              {/* Health Only */}
              <View style={styles.healthStaminaRow}>
                <View style={styles.statItemHorizontal}>
                  <Text style={styles.statLabelHorizontal}>❤️ Health</Text>
                  <View style={styles.statCircleHorizontal}>
                    <Text style={styles.statValueHorizontal}>
                      {botHealthPercent}%
                    </Text>
                  </View>
                </View>
              </View>

              {/* Attack & Defense Row */}
              <View style={styles.attackDefenseRowNew}>
                <View style={styles.attackDefenseItemNew}>
                  <Text style={styles.attackDefenseIcon}>⚔️</Text>
                  <Text style={styles.attackDefenseLabel}>Attack</Text>
                  <Text style={styles.attackDefenseValue}>
                    {selectedBot?.attack || 87}
                  </Text>
                </View>
                <View style={styles.attackDefenseItemNew}>
                  <Text style={styles.attackDefenseIcon}>🛡️</Text>
                  <Text style={styles.attackDefenseLabel}>Defense</Text>
                  <Text style={styles.attackDefenseValue}>
                    {selectedBot?.defense || 25}
                  </Text>
                </View>
              </View>
            </View>

            {/* Frame Footer */}
            <Image
              source={{ uri: CLOUDINARY_URLS.BATTLESCREEN.frameFooter }}
              style={styles.frameFooter}
              resizeMode="contain"
            />
          </View>
        </View>
      </ImageBackground>
    </View>
  );
};
