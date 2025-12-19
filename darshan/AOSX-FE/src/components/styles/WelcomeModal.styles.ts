import { StyleSheet, Dimensions } from "react-native";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Responsive scaling
const scaleWidth = (size: number) => (SCREEN_WIDTH / 375) * size;
const scaleHeight = (size: number) => (SCREEN_HEIGHT / 812) * size;
const scaleFont = (size: number) => (SCREEN_WIDTH / 375) * size;

// Aspect ratio helpers
const ASPECT_RATIO = SCREEN_HEIGHT / SCREEN_WIDTH;
const isTablet = SCREEN_WIDTH >= 600;

// FINAL RESPONSIVE SIZES
const MODAL_WIDTH = isTablet ? scaleWidth(180) : scaleWidth(100);
const MODAL_HEIGHT = isTablet ? scaleHeight(450) : scaleHeight(350);

const CHARACTER_SIZE = SCREEN_WIDTH * 0.13; // Much more stable

export const styles = StyleSheet.create({
  // Overlay
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.7)",
  },

  // Main Modal Container
  modalContainer: {
    width: MODAL_WIDTH,
    height: MODAL_HEIGHT,
    position: "relative",
    alignSelf: "center",

    // Updated responsive alignment
    right: SCREEN_WIDTH * 0.04,
    bottom: SCREEN_HEIGHT * (ASPECT_RATIO > 1.8 ? 0.12 : 0.08),
  },

  // Background for speech bubble
  modalBackground: {
    width: "115%",     // Updated from 130%
    height: "125%",    // Updated from 140%
    borderRadius: scaleWidth(8),
    borderWidth: scaleWidth(1),
    borderColor: "rgba(255,255,255,0.2)",
    shadowColor: "#000",
    shadowOpacity: 0.5,
    shadowRadius: scaleWidth(20),
    shadowOffset: { width: 0, height: scaleHeight(10) },
    elevation: 15,
    overflow: "hidden",
  },

  // Character Overlay
  characterOverlay: {
    position: "absolute",
    right: -CHARACTER_SIZE * 1.1,   // Updated
    bottom: -CHARACTER_SIZE * 0.04, // Updated
    width: CHARACTER_SIZE * 1.5,
    height: CHARACTER_SIZE * 1.63,
    zIndex: 10,
  },

  // Character Image
  character: {
    width: "130%",
    height: "165%",
  },

  // Speech bubble container
  speechBubbleContainer: {
    position: "absolute",
    top: scaleHeight(122),
    width: scaleWidth(187.5),
  },

  speechBubble: {
    borderRadius: scaleWidth(20),
    borderWidth: scaleWidth(1),
    borderColor: "rgba(255,255,255,0.2)",
    shadowColor: "#000",
    shadowOpacity: 0.5,
    shadowRadius: scaleWidth(15),
    shadowOffset: { width: 0, height: scaleHeight(8) },
    elevation: 15,
    overflow: "hidden",
  },

  speechTail: {
    position: "absolute",
    bottom: scaleHeight(-15),
    right: scaleWidth(30),
    width: 0,
    height: 0,
    borderLeftWidth: scaleWidth(15),
    borderRightWidth: scaleWidth(15),
    borderTopWidth: scaleHeight(15),
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: "rgba(20, 20, 35, 0.95)",
  },

  // Speech Content
  speechContent: {
    padding: scaleWidth(25),
    paddingRight: CHARACTER_SIZE * 0.4,
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    minHeight: scaleHeight(200),
  },

  // Close Button
  closeBtn: {
    position: "absolute",
    top: scaleHeight(15),
    right: scaleWidth(15),
    width: scaleWidth(35),
    height: scaleWidth(35),
    borderRadius: scaleWidth(4),
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.1)",
    zIndex: 20,
  },
  closeBtnText: {
    color: "#fff",
    fontSize: scaleFont(8),
    fontWeight: "600",
  },

  // Title
  title: {
    fontSize: scaleFont(8),
    fontWeight: "700",
    color: "#fff",
    textAlign: "center",
    marginBottom: scaleHeight(10),
    marginTop: scaleHeight(8),
    paddingHorizontal: scaleWidth(10),
  },

  // Username Text
  usernameText: {
    fontSize: scaleFont(8),
    fontWeight: "600",
    color: "#FFD700",
    textAlign: "center",
    marginBottom: scaleHeight(12),
    paddingHorizontal: scaleWidth(10),
  },

  // Message
  message: {
    fontSize: scaleFont(6),
    color: "rgba(220,220,220,0.9)",
    textAlign: "center",
    marginBottom: scaleHeight(15),
    lineHeight: scaleFont(12),
    paddingHorizontal: scaleWidth(15),
  },

  // Get Started Button
  getStartedButton: {
    minWidth: scaleWidth(50),
    maxWidth: scaleWidth(80),
    borderRadius: scaleWidth(4),
    borderWidth: 0.5,
    borderColor: "#FFD700",
    backgroundColor: "rgba(255, 215, 0, 0.15)",
    paddingVertical: scaleHeight(12),
    paddingHorizontal: scaleWidth(20),
    alignItems: "center",
    shadowColor: "#FFD700",
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
  },

  getStartedText: {
    fontSize: scaleFont(8),
    fontWeight: "700",
    color: "#FFD700",
  },
});
