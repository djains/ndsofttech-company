import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  Modal,
  TouchableWithoutFeedback,
  Dimensions,
  Platform,
  ImageBackground,
} from "react-native";
import { styles } from "../AttackScreen.styles";
import { Equipment } from "../../../services/battleService";
import { CLOUDINARY_URLS } from "../../../constants/cloudinary";

const { height } = Dimensions.get("window");

interface EquipmentModalProps {
  visible: boolean;
  currentSelectingType: string | null;
  nftCategories: any;
  selectedEquipment: Record<string, Equipment | null>;
  onClose: () => void;
  onSelectEquipment: (equipment: Equipment) => void;
}

export const EquipmentModal: React.FC<EquipmentModalProps> = ({
  visible,
  currentSelectingType,
  nftCategories,
  selectedEquipment,
  onClose,
  onSelectEquipment,
}) => {
  const items = currentSelectingType
    ? nftCategories[currentSelectingType] || []
    : [];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  Select{" "}
                  {currentSelectingType
                    ? currentSelectingType.charAt(0).toUpperCase() +
                      currentSelectingType.slice(1)
                    : "Item"}
                </Text>
                <TouchableOpacity
                  onPress={onClose}
                  style={styles.modalCloseButton}
                >
                  <Text style={styles.modalCloseText}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.modalGrid}
                style={{
                  maxHeight: height * 0.55,
                  paddingVertical: 15,
                }}
              >
                {items.length === 0 ? (
                  <View
                    style={{
                      width: Dimensions.get("window").width - 40,
                      alignItems: "center",
                      justifyContent: "center",
                      paddingVertical: 40,
                    }}
                  >
                    <Text style={{ color: "#999", fontSize: 16 }}>
                      No items available in this category
                    </Text>
                  </View>
                ) : (
                  items.map((nft: any) => {
                    const equipment: Equipment = {
                      id: nft.assetId,
                      assetId: nft.assetId,
                      name: nft.name,
                      img: nft.img,
                      image: nft.img,
                      type: currentSelectingType || "",
                      rarity: nft.rarity,
                      tier: nft.tier,
                      ap: nft.ap,
                      dp: nft.dp,
                    };
                    const isSelected =
                      equipment.type &&
                      (selectedEquipment as any)[equipment.type]?.id ===
                        equipment.id;

                    return (
                      <TouchableOpacity
                        key={equipment.id}
                        style={[
                          styles.modalCard,
                          isSelected && styles.modalCardSelected,
                        ]}
                        onPress={() => onSelectEquipment(equipment)}
                        activeOpacity={0.7}
                      >
                        <ImageBackground
                          source={{
                            uri: CLOUDINARY_URLS.BATTLESCREEN.letterPage,
                          }}
                          style={styles.modalCardBackground}
                          resizeMode="cover"
                        >
                          <View style={styles.modalCardContent}>
                            <Image
                              source={{ uri: equipment.image }}
                              style={styles.modalImage}
                              resizeMode="cover"
                            />
                            <View style={styles.modalCardDetails}>
                              <Text
                                style={styles.modalCardName}
                                numberOfLines={1}
                              >
                                {equipment.name}
                              </Text>
                              <Text style={styles.modalCardRarity}>
                                {equipment.rarity}
                              </Text>
                              <Text style={styles.modalCardStats}>
                                AP: {equipment.ap} | DP: {equipment.dp}
                              </Text>
                            </View>
                            {isSelected && (
                              <View style={styles.modalSelectedBadge}>
                                <Text style={styles.modalSelectedBadgeText}>
                                  ✓
                                </Text>
                              </View>
                            )}
                          </View>
                        </ImageBackground>
                      </TouchableOpacity>
                    );
                  })
                )}
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};
