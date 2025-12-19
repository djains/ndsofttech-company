import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ImageBackground,
} from "react-native";
import { styles } from "../AttackScreen.styles";
import { Equipment } from "../../../services/battleService";
import { CLOUDINARY_URLS } from "../../../constants/cloudinary";

interface LoadoutSelectionProps {
  selectedEquipment: Record<string, Equipment | null>;
  onOpenSelection: (type: string) => void;
  onUnequip: (type: string) => void;
  activeSlot?: string | null;
}

export const LoadoutSelection: React.FC<LoadoutSelectionProps> = ({
  selectedEquipment,
  onOpenSelection,
  onUnequip,
  activeSlot,
}) => {
  const slotOrder = ["avatar", "weapon", "armor", "helmet", "shield", "boots"];

  return (
    <View style={styles.loadoutSlotsGrid}>
      {slotOrder.map((type) => {
        const equipment = selectedEquipment[type];
        const isActive = activeSlot === type;
        return (
          <TouchableOpacity
            key={type}
            style={[
              styles.loadoutGridSlot,
              isActive && styles.loadoutGridSlotActive,
            ]}
            onPress={() => onOpenSelection(type)}
            onLongPress={() => equipment && onUnequip(type)}
            activeOpacity={0.7}
          >
            <ImageBackground
              source={{ uri: CLOUDINARY_URLS.BATTLESCREEN.letterPage }}
              style={styles.loadoutSlotBackground}
              resizeMode="cover"
            >
              <View style={styles.loadoutSlotContent}>
                {equipment ? (
                  <>
                    <Image
                      source={{ uri: equipment.image }}
                      style={styles.loadoutGridImage}
                      resizeMode="cover"
                    />
                    <TouchableOpacity
                      style={styles.loadoutUnequipButton}
                      onPress={(e) => {
                        e.stopPropagation();
                        onUnequip(type);
                      }}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.loadoutUnequipText}>✕</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <View style={styles.loadoutGridEmpty}>
                    <Text style={styles.loadoutGridEmptyText}>+</Text>
                  </View>
                )}
              </View>
            </ImageBackground>
            <Text style={styles.loadoutGridLabel} numberOfLines={1}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};
