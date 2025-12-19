import { StyleSheet } from 'react-native';

export const createStackScreenStyles = (width: number, height: number) => {
  const horizontalPadding = width * 0.06;
  const verticalPadding = height * 0.08;
  const buttonRadius = width * 0.025;
  const rowGap = width * 0.05;
  const imageBaseSize = Math.min(width, height) * 0.8;
  const imageSize = Math.max(96, Math.min(imageBaseSize, 320));

  // Smaller, cleaner padding
  const buttonPaddingVertical = Math.max(3, height * 0.01);
  const buttonPaddingHorizontal = Math.max(10, width * 0.03);

  return StyleSheet.create({
    backgroundImage: { flex: 1 },

    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
    },

    contentWrapper: {
      flex: 1,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: horizontalPadding,
      paddingVertical: verticalPadding,
    },

    textBlock: {
      flex: 1,
      marginRight: width * 0.04,
       marginTop: -height * 0.1,
    },

    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: height * 0.02,
    },

    backButton: {
      marginRight: width * 0.02,
    },

    backButtonImage: {
      width: Math.max(24, width * 0.08),
      height: Math.max(24, width * 0.08),
    },

    titleImage: {
      flex: 1,
      height: 140,
    },

   container: {
  flex: 1,
  justifyContent: 'center',
  alignItems: 'center',
  marginTop: -height * 0.08,   // ⬅ moves EVERYTHING up slightly
},

imageRow: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: rowGap,
  marginTop: -height * 0.05,   // ⬅ lifts image cards higher
},


    imageCard: {
      width: imageSize,
      height: imageSize,
      position: 'relative',
      justifyContent: 'center',
      alignItems: 'center',
    },

    imageItem: {
      width: imageSize,
      height: imageSize,
    },

    // ★ Updated button style (clean & animated)
    imageButton: {
      position: 'absolute',
      bottom: imageSize * 0.17,
      paddingVertical: buttonPaddingVertical,
      paddingHorizontal: buttonPaddingHorizontal,
      borderRadius: buttonRadius * 1.4,
      //backgroundColor: 'rgba(255,255,255,0.15)',
      borderWidth: 2,
      borderColor: '#66e0ff',      // cyan border
      overflow: 'hidden',
      elevation: 5,
    

      // softer shadow
      shadowColor: '#00d4ff',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.35,
      shadowRadius: 6,
    },

    imageButtonText: {
      color: '#F5E5E1',
      //fontSize: Math.max(11, width * 0.028),
      fontWeight: '800',
      fontStyle: 'italic', // ★ italic text
      letterSpacing: 1,
      //textTransform: 'uppercase',
      textAlign: 'center',
    },
    modalOverlay: {
      flex: 1,
     
      justifyContent: 'center',
      alignItems: 'center',
      padding: width * 0.08,
    },







    modalCard: {
  width: width * 0.8,
  height: height * 2,
  alignSelf: "center",
  justifyContent: "center",
  alignItems: "center",
  
},

modalCardImage: {
  resizeMode: "contain",
  borderRadius: width * 0.09,
  
    

},

modalContent: {
  position: "absolute",
  width: "55%",
  height:"28%",
  
  alignItems: "center",
  // Additional padding or margin if needed to fit within frame
 
},

   
    
    modalSubtitle: {
      fontSize: Math.max(13, width * 0.03),
      color: 'rgba(255,255,255,0.7)',
      textAlign: 'center',
      marginTop: height * 0.019,
      marginBottom: height * 0.03,
    },
    modalInput: {
      width: '70%',
      borderRadius: width * 0.035,
      borderWidth: 1,
      borderColor: 'rgba(102, 229, 255, 0.65)',
      paddingVertical: height * 0.015,
      paddingHorizontal: width * 0.04,
      color: '#FFFFFF',
      fontSize: Math.max(13, width * 0.02),
      marginBottom: height * 0.025,
      backgroundColor: 'rgba(255,255,255,0.05)',
    },
    modalAction: {
      width: '70%',
      paddingVertical: height * 0.001,
      borderRadius: width * 0.035,
      backgroundColor: '#00f5ff',
      shadowColor: '#00f5ff',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.4,
      shadowRadius: 18,
      elevation: 10,
      marginBottom: height * 0.015,
    },
    modalActionText: {
      textAlign: 'center',
      color: '#041423',
      fontWeight: '600',
      fontSize: Math.max(16, width * 0.02),
      //textTransform: 'uppercase',
      //letterSpacing: 1.0,
    },
    modalClose: {
      paddingVertical: height * 0.012,
    },
    modalCloseText: {
      textAlign: 'center',
      color: 'rgba(255,255,255,0.8)',
      fontSize: Math.max(14, width * 0.02),
      textTransform: 'uppercase',
      letterSpacing: 1,
    },
  });
};
