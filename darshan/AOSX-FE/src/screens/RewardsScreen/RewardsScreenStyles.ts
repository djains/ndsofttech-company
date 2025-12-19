import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: {
    flex: 1,
     width: "100%",
     height: "100%",  // ← ADD THIS
    backgroundColor: '#000',
  },

  backgroundVideo: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },

  birdsAnimation: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    zIndex: 1,
  },

  background: {
    flex: 1,
    width: '100%',
    height: '100%',
    zIndex: 2,
  },

  cardsContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    transform: [{ translateX: 40 }],
  },

  leftSection: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  topRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: -30,
    width: '100%',
  },

  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
  },

  day7Card: {
    width: '22%',
    aspectRatio: 0.4,
    position: 'relative',
    paddingLeft:0,
    //transform: [{ translateX: -80 }],
    right: 70,
    // top: "0%", 
  },

  cardBox: {
    width: '22%',
    aspectRatio: 0.8,
    marginHorizontal: 8,
    position: 'relative',
  },

  cardImage: {
    width: '100%',
    height: '100%',
  },

  chestOverlay: {
    position: 'absolute',
    width: '60%',
    height: '60%',
    top: '15%',
    left: '20%',
  },

  lightEffect: {
    position: 'absolute',
    width: '80%',
    height: '50%',
    top: '25%',
    left: '10%',
  },

  dayText: {
    position: 'absolute',
    bottom: '28%',
    width: '100%',
    textAlign: 'center',
    color: '#E6B800',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'serif',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    letterSpacing: 1,
  },

  day7Glow: {
    position: 'absolute',
    width: '120%',
    height: '120%',
    left: '-10%',
    top: '-10%',
    borderRadius: 20,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 25,
  },

  day7LightEffect: {
    position: 'absolute',
    width: '80%',
    height: '50%',
    top: '25%',
    left: '10%',
  },

  day7ChestOverlay: {
    position: 'absolute',
    width: '70%',
    height: '35%',
    top: '30%',
    left: '15%',
  },

  day7Text: {
    position: 'absolute',
    bottom: '37%',
    width: '100%',
    textAlign: 'center',
    color: '#E6B800',
    fontSize: 20,
    fontWeight: 'bold',
    fontFamily: 'serif',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 6,
    letterSpacing: 2,
  },

  closeButton: {
    position: 'absolute',
    top: 10,
    left: 10,
    width: 80,
    height: 70,
    zIndex: 10,
  },

  closeButtonImage: {
    width: '100%',
    height: '80%',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalContainer: {
    width: '48%',
    maxWidth: 540,
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#FFD700',
    padding: 16,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 10,
    alignSelf: 'center',
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },

  modalHeaderTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFD700',
  },

  modalCloseButtonText: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  modalDayText: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 14,
    textAlign: 'center',
  },

  rewardLabel: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
  },

  rewardValue: {
    color: '#FFD700',
    fontSize: 22,
    fontWeight: 'bold',
    fontFamily: 'serif',
  },

  rewardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    width: '100%',
    marginVertical: 15,
  },

  rewardBox: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 14,
    borderRadius: 12,
    marginHorizontal: 5,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFD700',
    minHeight: 140,
    justifyContent: 'center',
  },

  nftPreview: {
    width: 100,
    height: 100,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#FFD700',
    backgroundColor: '#000',
    marginVertical: 8,
  },

  modalButton: {
    backgroundColor: '#FFD700',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FFA500',
    alignItems: 'center',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
    marginTop: 15,
  },

  modalButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a2e',
  },

  dailyRewardsBanner: {
    width: '80%',
    height: 120,
    alignSelf: 'center',
    marginTop: '-3%',
    marginBottom: '2%',
  },

  leftButtonsContainer: {
    position: 'absolute',
    left: 40,
    top: '52%',
    transform: [{ translateY: -100 }],
    zIndex: 100,
    alignItems: 'center',
  },

  freeButton: {
    width: 100,
    height: 90,
    marginVertical: 5,
    zIndex: 10,
    opacity: 0.7,
    transform: [{ scale: 0.95 }],
    justifyContent: 'center',
    alignItems: 'center',
  },

  premiumButton: {
    width: 100,
    height: 90,
    marginVertical: 5,
    zIndex: 10,
    opacity: 0.7,
    transform: [{ scale: 0.95 }],
    justifyContent: 'center',
    alignItems: 'center',
  },

  selectedButton: {
    opacity: 1,
    transform: [{ scale: 1.05 }],
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 20,
  },

  freeButtonImage: {
    width: '60%',
    height: '60%',
  },

  premiumButtonImage: {
    width: '60%',
    height: '60%',
  },

  selectedButtonImage: {
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 15,
  },

  buttonPulseAnimation: {
    position: 'absolute',
    width: '120%',
    height: '200%',
    top: '-48%',
    left: '-10%',
    zIndex: -1,
  },

  claimedCard: {
    opacity: 0.5,
  },

  claimedImage: {
    opacity: 0.6,
  },

  claimedOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },

  claimedText: {
    color: '#4CAF50',
    fontSize: 48,
    fontWeight: 'bold',
    textShadowColor: '#000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },

  claimedLabel: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 5,
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    letterSpacing: 2,
  },

  upgradeDescription: {
    color: '#FFFFFF',
    fontSize: 14,
    textAlign: 'center',
    marginVertical: 10,
    lineHeight: 20,
  },

  modalButtonRow: {
    flexDirection: 'column',
    width: '100%',
    gap: 12,
    marginTop: 10,
  },

  upgradeButton: {
    backgroundColor: '#FFD700',
    width: '100%',
  },

  cancelButton: {
    backgroundColor: '#666',
    width: '100%',
    borderColor: '#888',
  },

  cancelButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
