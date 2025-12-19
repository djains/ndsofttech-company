import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Platform,
  ScrollView,
  Image,
} from 'react-native';
import { BlurView } from '@react-native-community/blur';
import LinearGradient from 'react-native-linear-gradient';
import { CLOUDINARY_URLS } from '../../../constants/cloudinary';

// Wallet Icons - Replace these with actual icon files
const WALLET_ICONS = {
  wax: require('../images/wax.png'),
  bnb: require('../images/bnb.png'),
  anchor: require('../images/anchor.png'),
  wombat: require('../images/wombat.png'),
  cloudWallet: require('../images/cloud-wallet.webp'),
  rainbow: require('../images/rainbow.png'),
  base: require('../images/base.webp'),
  metamask: require('../images/metamask.png'),
  walletConnect: require('../images/walletconnect.png'),
};

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Responsive scaling
const REFERENCE_WIDTH = 852;
const REFERENCE_HEIGHT = 393;
const SCALE_FACTOR = Math.min(SCREEN_WIDTH / REFERENCE_WIDTH, SCREEN_HEIGHT / REFERENCE_HEIGHT);
const normalize = (size: number) => Math.round(size * SCALE_FACTOR);

type WalletCategory = 'WAX' | 'BNB' | null;

interface WalletConnectionModalProps {
  visible: boolean;
  onClose: () => void;
  onConnectAnchor: () => void;
  isConnecting?: boolean;
}

const WalletConnectionModal: React.FC<WalletConnectionModalProps> = ({
  visible,
  onClose,
  onConnectAnchor,
  isConnecting = false,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<WalletCategory>(null);

  const handleClose = () => {
    setSelectedCategory(null);
    onClose();
  };

  const handleWalletSelect = (wallet: string) => {
    if (wallet === 'Anchor') {
      onConnectAnchor();
      // Don't close the modal immediately - let the parent handle it
    } else {
      console.log(`Selected wallet: ${wallet}`);
      handleClose();
    }
  };

  const renderMainCategories = () => (
    <View style={styles.categoriesContainer}>
      <Text style={styles.title}>Connect Wallet</Text>
      <Text style={styles.subtitle}>Choose your blockchain</Text>

      <View style={styles.categoryGrid}>
        <View style={styles.categoryCard}>
          <TouchableOpacity
            style={styles.categoryIconButton}
            onPress={() => setSelectedCategory('WAX')}
            activeOpacity={0.7}
          >
            <Image 
              source={{uri: CLOUDINARY_URLS.HOME.WALLET_SELECTION.WAX}} 
              style={styles.categoryIconImage}
              resizeMode="cover"
            />
          </TouchableOpacity>
          <Text style={styles.categoryName}>WAX</Text>
          
        </View>

        <View style={styles.categoryCard}>
          <TouchableOpacity
            style={styles.categoryIconButton}
            onPress={() => setSelectedCategory('BNB')}
            activeOpacity={0.7}
          >
            <Image 
              source={{uri: CLOUDINARY_URLS.HOME.WALLET_SELECTION.BNB}} 
              style={styles.categoryIconImage}
              resizeMode="cover"
            />
          </TouchableOpacity>
          <Text style={styles.categoryName}>BNB Chain</Text>
        </View>
      </View>
    </View>
  );

  const renderWAXWallets = () => (
    <View style={styles.walletsContainer}>
      <View style={styles.headerRow}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setSelectedCategory(null)}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>WAX Wallets</Text>
      <Text style={styles.subtitle}>Select your wallet</Text>

      <ScrollView 
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.walletGrid}>
          <View style={[styles.walletCard, isConnecting && styles.walletButtonDisabled]}>
            <TouchableOpacity
              style={styles.walletIconButton}
              onPress={() => handleWalletSelect('Anchor')}
              disabled={isConnecting}
              activeOpacity={0.7}
            >
              <Image 
                source={{uri: CLOUDINARY_URLS.HOME.WALLET_SELECTION.ANCHOR}} 
                style={styles.walletIconImage}
                resizeMode="cover"
              />
            </TouchableOpacity>
            <Text style={styles.walletName}>Anchor</Text>
            <View style={styles.recommendedBadgeSmall}>
              <Text style={styles.recommendedTextSmall}>✓</Text>
            </View>
          </View>

          <View style={styles.walletCard}>
            <TouchableOpacity
              style={styles.walletIconButton}
              onPress={() => handleWalletSelect('Wombat')}
              activeOpacity={0.7}
            >
              <Image 
                source={{uri: CLOUDINARY_URLS.HOME.WALLET_SELECTION.WOMBAT}} 
                style={styles.walletIconImage}
                resizeMode="cover"
              />
            </TouchableOpacity>
            <Text style={styles.walletName}>Wombat</Text>
          </View>

          <View style={styles.walletCard}>
            <TouchableOpacity
              style={styles.walletIconButton}
              onPress={() => handleWalletSelect('Cloud Wallet')}
              activeOpacity={0.7}
            >
              <Image 
                source={{uri: CLOUDINARY_URLS.HOME.WALLET_SELECTION.WALLET_CONNECT}} 
                style={styles.walletIconImage}
                resizeMode="cover"
              />
            </TouchableOpacity>
            <Text style={styles.walletName}>Cloud Wallet</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );

  const renderBNBWallets = () => (
    <View style={styles.walletsContainer}>
      <View style={styles.headerRow}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setSelectedCategory(null)}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>BNB Wallets</Text>
      <Text style={styles.subtitle}>Select your wallet</Text>

      <ScrollView 
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.walletGrid}>
          <View style={styles.walletCard}>
            <TouchableOpacity
              style={styles.walletIconButton}
              onPress={() => handleWalletSelect('Rainbow')}
              activeOpacity={0.7}
            >
              <Image 
                source={{uri: CLOUDINARY_URLS.HOME.WALLET_SELECTION.RAINBOW}} 
                style={styles.walletIconImage}
                resizeMode="cover"
              />
            </TouchableOpacity>
            <Text style={styles.walletName}>Rainbow</Text>
          </View>

          <View style={styles.walletCard}>
            <TouchableOpacity
              style={styles.walletIconButton}
              onPress={() => handleWalletSelect('Base Account')}
              activeOpacity={0.7}
            >
              <Image 
                source={{uri: CLOUDINARY_URLS.HOME.WALLET_SELECTION.BASE}} 
                style={styles.walletIconImage}
                resizeMode="cover"
              />
            </TouchableOpacity>
            <Text style={styles.walletName}>Base</Text>
          </View>

          <View style={styles.walletCard}>
            <TouchableOpacity
              style={styles.walletIconButton}
              onPress={() => handleWalletSelect('MetaMask')}
              activeOpacity={0.7}
            >
              <Image 
                source={{uri: CLOUDINARY_URLS.HOME.WALLET_SELECTION.METAMASK}} 
                style={styles.walletIconImage}
                resizeMode="cover"
              />
            </TouchableOpacity>
            <Text style={styles.walletName}>MetaMask</Text>
          </View>

          <View style={styles.walletCard}>
            <TouchableOpacity
              style={styles.walletIconButton}
              onPress={() => handleWalletSelect('WalletConnect')}
              activeOpacity={0.7}
            >
              <Image 
                source={{uri: CLOUDINARY_URLS.HOME.WALLET_SELECTION.WALLET_CONNECT}} 
                style={styles.walletIconImage}
                resizeMode="cover"
              />
            </TouchableOpacity>
            <Text style={styles.walletName}>WalletConnect</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <View style={styles.modalOverlay}>
        {Platform.OS === 'ios' ? (
          <BlurView
            style={styles.blurContainer}
            blurType="dark"
            blurAmount={10}
            reducedTransparencyFallbackColor="rgba(0, 0, 0, 0.7)"
          >
            <View style={styles.modalContent}>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={handleClose}
                activeOpacity={0.8}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>

              {!selectedCategory && renderMainCategories()}
              {selectedCategory === 'WAX' && renderWAXWallets()}
              {selectedCategory === 'BNB' && renderBNBWallets()}
            </View>
          </BlurView>
        ) : (
          <View style={styles.glassContainer}>
            <LinearGradient
              colors={['rgba(0, 80, 112, 0.94)', 'rgba(2, 4, 7, 0.94)', 'rgba(86, 0, 88, 0.94)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientBackground}
            >
              <View style={styles.modalContent}>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={handleClose}
                  activeOpacity={0.8}
                >
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>

                {!selectedCategory && renderMainCategories()}
                {selectedCategory === 'WAX' && renderWAXWallets()}
                {selectedCategory === 'BNB' && renderBNBWallets()}
              </View>
            </LinearGradient>
          </View>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.47)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  blurContainer: {
    width: SCREEN_WIDTH * 0.9,
    maxWidth: normalize(450),
    maxHeight: SCREEN_HEIGHT * 0.8,
    borderRadius: normalize(24),
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(148, 163, 184, 0.3)',
    backgroundColor: 'rgba(30, 41, 59, 0.85)',
  },
  glassContainer: {
    width: SCREEN_WIDTH * 0.9,
    maxWidth: normalize(450),
    maxHeight: SCREEN_HEIGHT * 0.8,
    borderRadius: normalize(24),
    borderWidth: 2,
    borderColor: 'rgba(148, 163, 184, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.8,
    shadowRadius: 30,
    elevation: 20,
    overflow: 'hidden',
  },
  gradientBackground: {
    width: '100%',
    height: '100%',
    borderRadius: normalize(24),
  },
  modalContent: {
    width: '100%',
    height: '100%',
    padding: normalize(24),
    paddingTop: normalize(50),
  },
  closeButton: {
    position: 'absolute',
    top: normalize(16),
    right: normalize(16),
    width: normalize(36),
    height: normalize(36),
    borderRadius: normalize(18),
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  closeButtonText: {
    color: '#ef4444',
    fontSize: normalize(22),
    fontWeight: 'bold',
  },
  title: {
    fontSize: normalize(28),
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: normalize(6),
    textShadowColor: 'rgba(59, 130, 246, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: normalize(12),
    color: '#94a3b8',
    textAlign: 'center',
    marginBottom: normalize(28),
    fontWeight: '400',
  },
  categoriesContainer: {
    width: '100%',
    flex: 1,
  },
  categoryGrid: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: normalize(60),
    paddingHorizontal: normalize(20),
  },
  categoryCard: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryIconButton: {
    width: normalize(100),
    height: normalize(100),
    borderRadius: normalize(60),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: normalize(12),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  categoryName: {
    fontSize: normalize(18),
    fontWeight: '700',
    color: '#fff',
    marginBottom: normalize(4),
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  categoryDescription: {
    top: normalize(-34),
    fontSize: normalize(12),
    color: '#94a3b8',
    fontWeight: '400',
    textAlign: 'center',
  },
  walletsContainer: {
    flex: 1,
    width: '100%',
  },
  headerRow: {
    position: 'absolute',
    top: normalize(-34),
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    zIndex: 5,
  },
  backButton: {
    paddingVertical: normalize(8),
    paddingHorizontal: normalize(14),
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    borderRadius: normalize(10),
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.5)',
  },
  backButtonText: {
    color: '#60a5fa',
    fontSize: normalize(16),
    fontWeight: '600',
  },
  scrollContainer: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    paddingVertical: normalize(10),
    paddingHorizontal: normalize(8),
  },
  walletGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingHorizontal: normalize(10),
  },
  walletCard: {
    width: '22%',
    minWidth: normalize(65),
    maxWidth: normalize(80),
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: normalize(10),
    marginHorizontal: normalize(4),
    position: 'relative',
  },
  walletButtonDisabled: {
    opacity: 0.5,
  },
  walletIconButton: {
    width: normalize(65),
    height: normalize(65),
    borderRadius: normalize(32.5),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: normalize(6),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  walletIconImage: {
    width: normalize(65),
    height: normalize(65),
    borderRadius: normalize(32.5),
  },
  categoryIconImage: {
    width: normalize(100),
    height: normalize(100),
    borderRadius: normalize(50),
  },
  walletName: {
    fontSize: normalize(11),
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
    marginTop: normalize(4),
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  recommendedBadgeSmall: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: normalize(24),
    height: normalize(24),
    borderRadius: normalize(12),
    backgroundColor: 'rgba(34, 197, 94, 0.9)',
    borderWidth: 2,
    borderColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  recommendedTextSmall: {
    color: '#fff',
    fontSize: normalize(14),
    fontWeight: 'bold',
  },
});

export default WalletConnectionModal;
