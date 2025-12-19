import { StyleSheet } from "react-native";

export const createStackSuccessStyles = (width: number, height: number) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: "#000",
    },

    backgroundMedia: {
      ...StyleSheet.absoluteFillObject,
      width: "100%",
      height: "100%",
    },

    overlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "rgba(0,0,0,0.45)",
    },

    content: {
      flex: 1,
      paddingHorizontal: width * 0.05,
      // paddingTop: height * 0.05,
    },

    /********************************
     🔵 SUMMARY ROW AT TOP
    ********************************/
    summaryRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: height * 0.03,
      marginTop: height * 0.02,
      position: "relative",
    },

    backButton: {
      display: "none",
    },

    backButtonImage: {
      display: "none",
    },

    summaryCardsWrapper: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
    },

    historyButton: {
      position: "absolute",
      right: 0,
      width: width * 0.05,
      height: width * 0.05,
      justifyContent: "center",
      alignItems: "center",
    },

    historyButtonImage: {
      width: "100%",
      height: "100%",
    },

    summaryCard: {
      width: width * 0.20,
      minWidth: 100,
      marginHorizontal: width * 0.015,
      borderRadius: 12,
      backgroundColor: "rgba(18, 45, 113, 0.5)",
      // borderWidth: 1,
      // borderColor: "#FFD700",
      padding: width * 0.006,
    },

    summaryCardImage: {
      display: "none",
    },

    summaryCardContent: {
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      // paddingVertical: height * 0.015,
    },

    summaryTextBlock: {
      marginTop: height * 0.01,
      alignItems: "center",
    },

    balanceCard: {},
    stakedCard: {},
    pendingCard: {},

    summaryTitle: {
      color: "#FFFFFF",
      fontSize: Math.max(14, width * 0.012),
      fontWeight: "600",
      textTransform: "uppercase",
      textAlign: "center",
      marginBottom: height * 0.008,
    },

    summaryValue: {
      color: "#FFD700",
      fontSize: Math.max(20, width * 0.016),
      fontWeight: "bold",
      textAlign: "center",
    },
tableContainer: {
  width: "100%",
  height: height * 0.65,
  alignSelf: "center",
  position: "relative",
},

tableBorderImage: {
  display: "none",
},

tableInner: {
  width: "100%",
  height: "100%",
  alignSelf: "center",
  paddingHorizontal: width * 0.03,
  paddingVertical: height * 0.03,
  zIndex: 1,
},

tableFrame: {
  width: "100%",
  padding: width * 0.02,
},

tableFrameImage: {
  resizeMode: 'stretch',
},

tableFrameOverlay: {
  position: "absolute",
  top: -20,
  left: -40,
  right: 0,
  bottom: 0,
  width: "110%",
  height: "110%",
  zIndex: 25,
  pointerEvents: "none",
},

nftImage: {
  width: Math.max(32, width * 0.08),
  height: Math.max(32, width * 0.08),
  borderRadius: 8,
},

    

    tableHeader: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: height * 0.015,
      paddingHorizontal: width * 0.015,
      backgroundColor: "rgba(255,255,255,0.07)",
      borderRadius: 12,
      marginBottom: height * 0.015,
    },

    headerDate: {
      width: "20%",
      textAlign: "center",
      color: "#FFD700",
      fontSize: Math.max(12, width * 0.018),
      fontWeight: "700",
      textTransform: "uppercase",
    },

    headerNFT: {
      width: "15%",
      textAlign: "center",
      color: "#FFD700",
      fontSize: Math.max(12, width * 0.018),
      fontWeight: "700",
      textTransform: "uppercase",
    },

    headerReward: {
      width: "20%",
      textAlign: "center",
      color: "#FFD700",
      fontSize: Math.max(12, width * 0.018),
      fontWeight: "700",
      textTransform: "uppercase",
    },

    headerStatus: {
      width: "20%",
      textAlign: "center",
      color: "#FFD700",
      fontSize: Math.max(12, width * 0.018),
      fontWeight: "700",
      textTransform: "uppercase",
    },

    headerAction: {
      width: "25%",
      textAlign: "center",
      color: "#FFD700",
      fontSize: Math.max(12, width * 0.018),
      fontWeight: "700",
      textTransform: "uppercase",
    },

    tableBody: {
      flex: 1,
      maxHeight: Math.max(height * 0.44, 140),
    },

    tableRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: height * 0.015,
      paddingHorizontal: width * 0.015,
      marginBottom: height * 0.01,
      backgroundColor: "rgba(255,255,255,0.03)",
      borderRadius: 10,
    },

    cellDate: {
      width: "20%",
      textAlign: "center",
      color: "#FFFDF6",
      fontSize: Math.max(11, width * 0.018),
      fontWeight: "600",
    },

    cellNFT: {
      width: "15%",
      alignItems: "center",
      justifyContent: "center",
    },
    celltokens: {
      width: "15%",
      textAlign: "center",
      color: "#FFFDF6",
      fontSize: Math.max(11, width * 0.018),
      fontWeight: "600",
    },

    cellReward: {
      width: "20%",
      textAlign: "center",
      color: "#FFFDF6",
      fontSize: Math.max(11, width * 0.018),
      fontWeight: "600",
    },

    cellStatus: {
      width: "20%",
      textAlign: "center",
      color: "#FFFDF6",
      fontSize: Math.max(11, width * 0.018),
      fontWeight: "600",
    },

    /********************************
     🔵 ACTION BUTTONS
    ********************************/
   actionCell: {
  width: "25%",
  flexDirection: "column",
  justifyContent: "center",
  //alignItems: "center",
  paddingTop: height * 0.02,
},

   actionButton: {
  width: "110%",
  height: Math.max(36, height * 0.05),
  justifyContent: "center",
  alignItems: "center",
  marginVertical: height * 0.01,
  position: 'relative',
  overflow: "hidden",
  
  // backgroundColor: '#FFD700',
},

actionButtonImage: {
  width: "100%",
  height: "100%",
  resizeMode: "stretch",   // better for button images
},


    buttonInner: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      columnGap: width * 0.001,
    },

    
  });
};
