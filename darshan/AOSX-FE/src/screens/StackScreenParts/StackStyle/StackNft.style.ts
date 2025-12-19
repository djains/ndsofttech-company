import { StyleSheet } from "react-native";

export const createStackNftStyles = (width: number, height: number) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: "#000",
    },

    backgroundMedia: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
    },

    overlay: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(0,0,0,0.54)",
    },

    pageContent: {
      flex: 1,
      paddingHorizontal: width * 0.05,
      paddingTop: height * 0.01,
    },

    /* ---------- HEADER ---------- */
   titleRow: {
  width: "100%",
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  marginBottom: height * 0.01,
  marginTop: -height * 0.05,   // ✅ TOP MARGIN ADDED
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
      marginLeft: width * 0.08,
    },

    rightIcon: {
      width: width * 0.15,
      height: width * 0.12,
      resizeMode: "contain",
    },

    /* ---------- ANIMATED BOX ---------- */
    animatedBox: {
  width: width * 0.75,
  height: height * 0.6,
  alignSelf: "center",
  backgroundColor: "transparent",
  borderRadius: width * 0.04,
  borderWidth: 2,
  shadowRadius: 20,
  shadowOffset: { width: 0, height: 0 },
  elevation: 10,
  justifyContent: "center",
  alignItems: "center",
  overflow: "hidden",

  marginTop: -height * 0.05,

 paddingHorizontal: width *0.2,   // ✅ LEFT–RIGHT INNER SPACE
  paddingVertical: height * 0.025,   // ✅ TOP–BOTTOM INNER SPACE
},

    flatList: {
      width: '100%', // Fill the animated box
      height: '100%', // Fill the animated box
    },

    /* ---------- CARD WRAPPER ---------- */
   cardWrapper: {
  width: width * 0.35,
  height: "100%",              // ✅ FULL HEIGHT OF animatedBox
  justifyContent: "space-between",
  alignItems: "center",
  marginHorizontal: width * 0.01,
  paddingVertical: height * 0.015,
},


   imageWrap: {
  width: "100%",
  height: "70%",               // ✅ IMAGE TAKES 70% OF BOX
  justifyContent: "center",
  alignItems: "center",
  marginBottom: height * 0.01,
},

nftImage: {
  width: "90%",                // ✅ WIDER IMAGE
  height: "100%",              // ✅ FULL IMAGE HEIGHT
  borderRadius: width * 0.03,
  backgroundColor: "transparent",
  borderWidth: 2,
  borderColor: "rgba(0, 255, 255, 0.6)",
  resizeMode: "contain",   
     // ✅ FULL IMAGE, NO CROP
},


    /* ---------- NAME TEXT ---------- */
    nftNameSmall: {
      color: "#00FFFF",
      //fontSize: width * 0.015,

      //fontWeight: "700",
      textAlign: "center",
      //textShadowColor: "rgba(0, 255, 255, 0.8)",
      textShadowOffset: { width: 0, height: 0 },
      textShadowRadius: 8,
      //letterSpacing: 0.5,
      //textTransform: "uppercase",
      marginBottom: -height * 0.01,   // ✅ moves text a little bit more UP

    },

    /* ---------- STACK BUTTON BELOW NAME ---------- */
   stackButtonContainer: {
  marginTop: height * 0.005,
  alignItems: "center",   // ✅ keeps button centered
},

stackButton: {
  width: width * 0.1,     // ✅ FIXED WIDTH
  height: height * 0.05,  // ✅ FIXED HEIGHT

  paddingHorizontal: width * 0.03,
  paddingVertical: height * 0.01,
  borderRadius: width * 0.04,

  backgroundColor: "rgba(0, 255, 255, 0.9)",
  borderWidth: 2,
  borderColor: "#FFFFFF",

  shadowColor: "#00FFFF",
  shadowOffset: { width: 0, height: 3 },
  shadowOpacity: 0.8,
  shadowRadius: 8,
  elevation: 6,

  justifyContent: "center",
  alignItems: "center",
},

stackButtonImageContainer: {
  alignItems: "center",
  justifyContent: "center", marginTop: -height * 0.015,
},

stackButtonImage: {
  width: width * 0.08,
  height: width * 0.08,
},


    /* ---------- PAGINATION ---------- */
    pagination: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      marginTop: height * 0.025,
      gap: width * 0.025,
    },

    paginationDot: {
      width: width * 0.022,
      height: width * 0.022,
      borderRadius: width * 0.011,
      backgroundColor: "rgba(255,255,255,0.3)",
      borderWidth: 1,
      borderColor: "rgba(0, 255, 255, 0.3)",
    },

    paginationDotActive: {
      width: width * 0.03,
      height: width * 0.03,
      borderRadius: width * 0.015,
      backgroundColor: "#00FFFF",
      shadowColor: "#00FFFF",
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 1,
      shadowRadius: 10,
      elevation: 8,
      borderWidth: 2,
      borderColor: "#FFFFFF",
    },

    /* ---------- LOADING STATE ---------- */
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },

    loadingText: {
      color: "#CFF4FF",
      fontSize: width * 0.04,
      marginTop: height * 0.02,
      textAlign: "center",
      fontWeight: "600",
    },

    /* ---------- POPUP STYLES ---------- */
    popupOverlay: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(0, 0, 0, 0.8)",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 1000,
    },

    popup: {
      width: width * 0.8,
      backgroundColor: "#1a1a1a",
      borderRadius: width * 0.05,
      padding: width * 0.06,
      borderWidth: 2,
      borderColor: "#00FFFF",
      alignItems: "center",
      shadowColor: "#00FFFF",
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.8,
      shadowRadius: 20,
      elevation: 10,
    },

    popupTitle: {
      color: "#00FFFF",
      fontSize: width * 0.05,
      fontWeight: "bold",
      textAlign: "center",
      marginBottom: height * 0.02,
      textShadowColor: "rgba(0, 255, 255, 0.5)",
      textShadowOffset: { width: 0, height: 0 },
      textShadowRadius: 10,
    },

    popupMessage: {
      color: "#FFFFFF",
      fontSize: width * 0.04,
      textAlign: "center",
      marginBottom: height * 0.03,
      lineHeight: width * 0.06,
    },

    popupButton: {
      backgroundColor: "#00FFFF",
      paddingHorizontal: width * 0.08,
      paddingVertical: height * 0.015,
      borderRadius: width * 0.04,
      borderWidth: 2,
      borderColor: "#FFFFFF",
    },

    popupButtonText: {
      color: "#000000",
      fontSize: width * 0.04,
      fontWeight: "bold",
    },
  });
};