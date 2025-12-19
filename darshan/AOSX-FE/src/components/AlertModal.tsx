import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Platform,
} from "react-native";
import { BlurView } from "@react-native-community/blur";
import LinearGradient from "react-native-linear-gradient";
import { styles } from "./styles/AlertModal.styles";

interface AlertModalProps {
  visible: boolean;
  type: "success" | "error" | "info";
  title: string;
  message: string;
  onClose: () => void;
  buttonText?: string;
  onDismiss?: () => void; // Optional separate handler for × button
}

const AlertModal: React.FC<AlertModalProps> = ({
  visible,
  type,
  title,
  message,
  onClose,
  buttonText = "OK",
  onDismiss,
}) => {
  const icons = {
    success: "✔",
    error: "✖",
    info: "ℹ",
  };

  const colors = {
    success: "#22c55e",
    error: "#ef4444",
    info: "#3b82f6",
  };

  // Use onDismiss for × button if provided, otherwise use onClose
  const handleDismiss = onDismiss || onClose;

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
            <ModalBody title={title} message={message} onClose={onClose} onDismiss={handleDismiss} color={colors[type]} icon={icons[type]} />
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
            <ModalBody title={title} message={message} onClose={onClose} onDismiss={handleDismiss} color={colors[type]} icon={icons[type]} />
          </LinearGradient>
        )}
      </View>
    </Modal>
  );
};

const ModalBody = ({
  icon,
  color,
  title,
  message,
  onClose,
  onDismiss,
}: {
  icon: string;
  color: string;
  title: string;
  message: string;
  onClose: () => void;
  onDismiss: () => void;
}) => (
  <View style={styles.content}>
    {/* Close Button - uses onDismiss */}
    <TouchableOpacity style={styles.closeBtn} onPress={onDismiss} activeOpacity={0.8}>
      <Text style={styles.closeBtnText}>×</Text>
    </TouchableOpacity>

    {/* Icon Circle */}
    <View style={[styles.iconCircle, { backgroundColor: color + "33", borderColor: color }]}>
      <Text style={[styles.iconText, { color }]}>{icon}</Text>
    </View>

    {/* Title */}
    <Text style={styles.title}>{title}</Text>

    {/* Message */}
    <Text style={styles.message}>{message}</Text>

    {/* Button */}
    <TouchableOpacity style={[styles.okButton, { backgroundColor: color + "22", borderColor: color }]} onPress={onClose}>
      <Text style={styles.okText}>OK</Text>
    </TouchableOpacity>
  </View>
);

export default AlertModal;
