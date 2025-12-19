import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  ImageBackground,
} from "react-native";
import { styles } from "../AttackScreen.styles";
import { Equipment } from "../../../services/battleService";
import { CLOUDINARY_URLS } from "../../../constants/cloudinary";

interface EquipmentGridProps {
  nftCategories: any;
  activeCategory: string;
  selectedEquipment: Record<string, Equipment | null>;
  onSelectEquipment: (equipment: Equipment) => void;
}

export const EquipmentGrid: React.FC<EquipmentGridProps> = ({
  nftCategories,
  activeCategory,
  selectedEquipment,
  onSelectEquipment,
}) => {
  return (
    <View style={styles.equipmentContainer}>
      {nftCategories[activeCategory]?.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.equipmentScrollContent}
        >
          {nftCategories[activeCategory].map((nft: any) => {
            const equipment: Equipment = {
              id: nft.assetId,
              assetId: nft.assetId,
              name: nft.name,
              img: nft.img,
              image: nft.img,
              type: activeCategory,
              rarity: nft.rarity,
              tier: nft.tier,
              ap: nft.ap,
              dp: nft.dp,
            };
            const isSelected =
              (selectedEquipment as any)[activeCategory]?.id === equipment.id;

            return (
              <TouchableOpacity
                key={equipment.id}
                onPress={() => onSelectEquipment(equipment)}
                activeOpacity={0.7}
              >
                <ImageBackground
                  source={{ uri: CLOUDINARY_URLS.BATTLESCREEN.letterPage }}
                  style={[
                    styles.equipmentCard,
                    isSelected && styles.equipmentCardSelected,
                  ]}
                  resizeMode="stretch"
                >
                  <View style={styles.equipmentCardContent}>
                    <Image
                      source={{ uri: equipment.image }}
                      style={styles.equipmentImage}
                      resizeMode="cover"
                    />
                    <View style={styles.equipmentDetails}>
                      <Text style={styles.equipmentName} numberOfLines={1}>
                        {equipment.name}
                      </Text>
                      <Text style={styles.equipmentRarity}>
                        {equipment.rarity}
                      </Text>
                      <Text style={styles.equipmentStats}>
                        AP: {equipment.ap} | DP: {equipment.dp}
                      </Text>
                    </View>
                    {isSelected && (
                      <View style={styles.selectedBadge}>
                        <Text style={styles.selectedBadgeText}>✓</Text>
                      </View>
                    )}
                  </View>
                </ImageBackground>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      ) : (
        <Text style={{ color: "#fff", padding: 20 }}>
          No {activeCategory} available. Win battles to earn more items!
        </Text>
      )}
    </View>
  );
};
