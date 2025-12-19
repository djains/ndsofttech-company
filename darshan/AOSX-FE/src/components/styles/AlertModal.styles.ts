import { StyleSheet, Dimensions } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export const styles = StyleSheet.create({
  // Background overlay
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

  // Card container
  card: {
    width: SCREEN_WIDTH * 0.40,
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

  // Inner content
  content: {
    width: "100%",
    padding: 25,
    alignItems: "center",
  },

  // Close button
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

  // Icon circle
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
    bottom: '4%',
    fontWeight: "bold",
  },

  // Title
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#fff",
    textAlign: "center",
    marginBottom: 8,
  },

  // Message text
  message: {
    fontSize: 15,
    color: "rgba(220,220,220,0.75)",
    textAlign: "center",
    marginBottom: 22,
    lineHeight: 22,
  },

  // OK button
  okButton: {
    width: "30%",
    borderRadius: 12,
    borderWidth: 1.5,
    paddingVertical: 12,
    alignItems: "center",
  },
  okText: {
    fontSize: 17,
    fontWeight: "700",
    color: "#fff",
  },
});