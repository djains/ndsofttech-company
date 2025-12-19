import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Platform,
} from "react-native";
import { BlurView } from "@react-native-community/blur";
import LinearGradient from "react-native-linear-gradient";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface StakeOptionsModalProps {
  visible: boolean;
  onClose: () => void;
  onStake: () => void;
  onViewStake: () => void;
}

const StakeOptionsModal: React.FC<StakeOptionsModalProps> = ({
  visible,
  onClose,
  onStake,
  onViewStake,
}) => {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      statusBarTranslucent={true}
      presentationStyle="overFullScreen"
    >
      <View style={styles.overlay}>
        {Platform.OS === "ios" ? (
          <BlurView blurType="dark" blurAmount={20} style={styles.card}>
            <ModalBody onClose={onClose} onStake={onStake} onViewStake={onViewStake} />
          </BlurView>
        ) : (
          <LinearGradient
            colors={[
              "rgba(0, 0, 0, 0.65)",
              "rgba(20, 20, 35, 0.85)",
              "rgba(0, 0, 0, 0.65)",
            ]}
            style={styles.card}
          >
            <ModalBody onClose={onClose} onStake={onStake} onViewStake={onViewStake} />
          </LinearGradient>
        )}
      </View>
    </Modal>
  );
};

const ModalBody = ({
  onClose,
  onStake,
  onViewStake,
}: {
  onClose: () => void;
  onStake: () => void;
  onViewStake: () => void;
}) => (
  <View style={styles.content}>
    {/* Close Button */}
    <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.8}>
      <Text style={styles.closeBtnText}>×</Text>
    </TouchableOpacity>

    {/* Icon Circle */}
    {/* <View style={[styles.iconCircle, { backgroundColor: "#3b82f6" + "33", borderColor: "#3b82f6" }]}>
      <Text style={[styles.iconText, { color: "#3b82f6" }]}>🎯</Text>
    </View> */}

    {/* Title */}
    <Text style={styles.title}>Stake NFT</Text>

    {/* Message */}
    <Text style={styles.message}>Choose an option</Text>

    {/* Buttons */}
    <TouchableOpacity
      style={[styles.optionButton, { backgroundColor: "#22c55e" + "22", borderColor: "#22c55e" }]}
      onPress={onStake}
    >
      <Text style={styles.optionText}>Stake</Text>
    </TouchableOpacity>

    {/* <TouchableOpacity
      style={[styles.optionButton, { backgroundColor: "#3b82f6" + "22", borderColor: "#3b82f6" }]}
      onPress={onViewStake}
    >
      <Text style={styles.optionText}>View Stake</Text>
    </TouchableOpacity> */}

    <TouchableOpacity
      style={[styles.optionButton, { backgroundColor: "#ef4444" + "22", borderColor: "#ef4444" }]}
      onPress={onClose}
    >
      <Text style={styles.optionText}>Cancel</Text>
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    width: SCREEN_WIDTH * 0.4,
    borderRadius: 26,
    borderWidth: 1.5,
    overflow: "hidden",
    borderColor: "rgba(255,255,255,0.12)",
    shadowColor: "#000",
    shadowOpacity: 0.5,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 15,
  },
  content: {
    width: "100%",
    padding: 25,
    alignItems: "center",
  },
  closeBtn: {
    position: "absolute",
    top: 14,
    right: 14,
    width: 40,
    height: 40,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.07)",
  },
  closeBtnText: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "600",
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    marginTop: 10,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  iconText: {
    fontSize: 36,
    fontWeight: "bold",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#fff",
    textAlign: "center",
    marginBottom: 8,
  },
  message: {
    fontSize: 15,
    color: "rgba(220,220,220,0.75)",
    textAlign: "center",
    marginBottom: 22,
    lineHeight: 22,
  },
  optionButton: {
    width: "80%",
    borderRadius: 12,
    borderWidth: 1.5,
    paddingVertical: 12,
    alignItems: "center",
    marginBottom: 12,
  },
  optionText: {
    fontSize: 17,
    fontWeight: "700",
    color: "#fff",
  },
});

export default StakeOptionsModal;
