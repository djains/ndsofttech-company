import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
} from 'react-native';

const { width } = Dimensions.get('window');

interface CustomAlertProps {
  visible: boolean;
  type: 'success' | 'error';
  title: string;
  message: string;
  onClose: () => void;
}

const CustomAlert: React.FC<CustomAlertProps> = ({
  visible,
  type,
  title,
  message,
  onClose,
}) => {
  const scaleAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (visible) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }).start();
    } else {
      scaleAnim.setValue(0);
    }
  }, [visible]);

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.modalContainer,
            { transform: [{ scale: scaleAnim }] },
          ]}
        >
          {/* Scroll/Parchment Background */}
          <View style={styles.scrollContainer}>
            {/* Top of scroll */}
            <View style={styles.scrollTop} />

            {/* Middle content area */}
            <View style={styles.scrollMiddle}>
              {/* Icon */}
              <View
                style={[
                  styles.iconContainer,
                  type === 'success' ? styles.successIcon : styles.errorIcon,
                ]}
              >
                <Text style={styles.iconText}>
                  {type === 'success' ? '' : ''}
                </Text>
              </View>

              {/* Title */}
              <Text style={styles.title}>{title}</Text>

              {/* Message */}
              <Text style={styles.message}>{message}</Text>

              {/* Button */}
              <TouchableOpacity
                style={styles.button}
                onPress={onClose}
                activeOpacity={0.8}
              >
                <View style={styles.buttonInner}>
                  <Text style={styles.buttonText}>OK</Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* Bottom of scroll */}
            <View style={styles.scrollBottom} />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: width * 0.85,
    maxWidth: 400,
  },
  scrollContainer: {
    backgroundColor: '#2a1810',
    borderRadius: 15,
    borderWidth: 3,
    borderColor: '#8B6F47',
    overflow: 'hidden',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  scrollTop: {
    height: 20,
    backgroundColor: '#3d2817',
    borderBottomWidth: 2,
    borderBottomColor: '#8B6F47',
  },
  scrollMiddle: {
    backgroundColor: '#f4e4c1',
    paddingHorizontal: 25,
    paddingVertical: 30,
    alignItems: 'center',
  },
  scrollBottom: {
    height: 20,
    backgroundColor: '#3d2817',
    borderTopWidth: 2,
    borderTopColor: '#8B6F47',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
  },
  successIcon: {
    backgroundColor: '#4CAF50',
    borderColor: '#2E7D32',
  },
  errorIcon: {
    backgroundColor: '#F44336',
    borderColor: '#C62828',
  },
  iconText: {
    fontSize: 50,
    fontWeight: 'bold',
    color: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2a1810',
    marginBottom: 12,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.1)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  message: {
    fontSize: 16,
    color: '#4a3728',
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 22,
  },
  button: {
    width: '100%',
    backgroundColor: '#8B6F47',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#5d4a32',
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  buttonInner: {
    paddingVertical: 14,
    paddingHorizontal: 30,
    alignItems: 'center',
    backgroundColor: 'rgba(139, 111, 71, 0.9)',
  },
  buttonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#f4e4c1',
    letterSpacing: 1,
  },
});

export default CustomAlert;