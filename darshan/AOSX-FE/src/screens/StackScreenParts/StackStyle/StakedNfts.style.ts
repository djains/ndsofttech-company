import { StyleSheet } from 'react-native';

export const createStakedNftsStyles = (width: number, height: number) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#000',
    },
    backgroundMedia: {
      position: 'absolute',
      width: '100%',
      height: '100%',
    },
    overlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0, 0, 0, 0.3)',
    },
    pageContent: {
      flex: 1,
      paddingHorizontal: width * 0.05,
      paddingTop: height * 0.05,
    },

    titleRow: {
  width: "100%",
  flexDirection: "row",
  alignItems: "center",
  marginBottom: height * 0.01,
  marginTop: -height * 0.05,
},

leftIcon: {
  width: width * 0.06,
  height: width * 0.08,
  resizeMode: "contain",
},

centerIcon: {
  width: width * 0.5,
  height: width * 0.15,
  resizeMode: "contain",
   marginLeft: width * 0.14,
},




    nftsContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    outerScrollContainer: {
      width: '80%',
      alignSelf: 'center',
        marginTop: -25,
    },
    scrollContent: {
      paddingHorizontal: width * 0.02,
    },
    nftsScrollView: {
      flexGrow: 0,
    },
    nftsRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
    },
    nftCardContainer: {
  marginHorizontal: width * 0.02,
  alignItems: 'center',
  justifyContent: 'space-between',
  width: width * 0.2,
  height: height * 0.65,   // ✅ ADDED HEIGHT
  paddingVertical: height * 0.03,
  //paddingHorizontal: width * 0.015,
  borderWidth: 3,
  borderRadius: 20,
  backgroundColor: 'rgba(0, 0, 0, 0.3)',
  elevation: 10,
  overflow: 'hidden',
}
,
    nftCardBackground: {
      position: 'absolute',
      width: '100%',
      height: '100%',
      opacity: 0.3,
      backgroundColor: 'rgba(0, 0, 0, 0.3)',
      
    },
    nftImage: {
      width: width * 0.15,
      height: width * 0.15,
      resizeMode: 'contain',
      //borderRadius: 15,
      //borderWidth: 2,
      //borderColor: 'rgba(0, 255, 255, 0.3)',
    },nftName: {
  color: '#FFF',
  fontSize: width * 0.014,
  textAlign: 'center',
  marginTop: height * 0.01,
  paddingHorizontal: width * 0.01,
  fontWeight: '700',

  // ✅ Text shadow effect
  textShadowColor: '#E5D283',
  textShadowOffset: { width: 1, height: 1 },
  textShadowRadius: 3,
},

    rewardsLabel: {
      color: '#FFF',
      fontSize: width * 0.013,
      textAlign: 'center',
      marginTop: height * 0.01,
        fontWeight: '700',
      opacity: 0.8,
    },
    rewardsText: {
  color: '#C8FFE0',
  fontSize: width * 0.016,
  fontWeight: '700',
  marginTop: height * 0.005,

  // ✅ Shadow effect
  textShadowColor: 'rgba(255, 215, 0, 0.9)',
  textShadowOffset: { width: 0, height: 1 },
  textShadowRadius: 4,
},

    claimButton: {
      width: width * 0.3,
      height: width * 0.1,
      resizeMode: 'contain',
      marginTop: -height * 0.05,
    },
    emptyText: {
      color: '#FFF',
      fontSize: width * 0.02,
      textAlign: 'center',
    },
    popupOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000,
    },
    popup: {
      backgroundColor: '#1a1a1a',
      borderRadius: 20,
      padding: width * 0.05,
      alignItems: 'center',
      borderWidth: 2,
      borderColor: '#FFD700',
      width: width * 0.4,
    },
    popupTitle: {
      color: '#FFD700',
      fontSize: width * 0.022,
      fontWeight: 'bold',
      textAlign: 'center',
      marginBottom: height * 0.03,
    },
    popupButton: {
      backgroundColor: '#FFD700',
      paddingHorizontal: width * 0.05,
      paddingVertical: height * 0.015,
      borderRadius: 10,
      minWidth: width * 0.15,
      alignItems: 'center',
    },
    popupButtonText: {
      color: '#000',
      fontSize: width * 0.018,
      fontWeight: 'bold',
    },
    fullScreenVideoContainer: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 9999,
      backgroundColor: '#000',
    },
    fullScreenVideo: {
      width: '100%',
      height: '100%',
    },
    cardWrapper: {
      position: 'relative',
    },
    claimedLabelContainer: {
      position: 'absolute',
      top: height * 0.25,
      left: 0,
      right: 0,
      zIndex: 10,
      alignItems: 'center',
    },
    claimedLabel: {
      color: '#00FF00',
      fontSize: width * 0.018,
      fontWeight: 'bold',
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      paddingHorizontal: width * 0.02,
      paddingVertical: height * 0.008,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: '#00FF00',
    },
    blurOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      borderRadius: 20,
      zIndex: 1,
    },
    claimButtonDisabled: {
      opacity: 0.5,
    },
  });