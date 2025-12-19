import { StyleSheet, Dimensions } from "react-native";
 
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const guidelineBaseWidth = 375;
const guidelineBaseHeight = 812;
 
const scaleWidth = (size: number) => (SCREEN_WIDTH / guidelineBaseWidth) * size;
const scaleHeight = (size: number) =>
  (SCREEN_HEIGHT / guidelineBaseHeight) * size;
const scaleFont = (size: number) => (SCREEN_WIDTH / guidelineBaseWidth) * size;
 
export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#000",
  },
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
 
  backgroundImage: {
    position: "absolute",
    width: "100%",
    height: "100%",
    top: 0,
    left: 0,
  },
 
  overlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
 
  lottieAnimation: {
    position: "absolute",
    width: SCREEN_WIDTH * 1.6,
    height: SCREEN_HEIGHT * 1.2,
    left: -SCREEN_WIDTH * 0.3,
    top: -SCREEN_HEIGHT * 0.05,
    zIndex: 10,
    overflow: "visible",
  },
 
  characterImage: {
    position: "absolute",
    left: "4%",
    top: "2%",
    width: "50%",
    height: "100%",
    zIndex: 15,
  },
 
 
  contentContainer: {
    flex: 1,
    justifyContent: "flex-start",
    alignItems: "center",
    // Push to the right so it sits next to character
    marginLeft: "40%",
    zIndex: 15,
  },
 
  letterContainer: {
    width: "100%",
    height: "100%",
    justifyContent: "flex-start",
    alignItems: "center",
  },
 
  letterTop: {
    position: "absolute",
    top: "0%",
    width: "85%",
    height: "27%",
    zIndex: 3,
  },
 
  letterPage: {
    position: "absolute",
    top: "-1%",
    width: "85%",
    height: "150%",
    zIndex: 2,
  },
 
  letterBottom: {
    position: "absolute",
    top: SCREEN_HEIGHT * 0.73,
    width: "85%",
    height: "27%",
    zIndex: 5,
  },
 
  formContainer: {
    position: "absolute",
    top: "25%",
    width: "75%",
    alignItems: "center",
    zIndex: 4,
  },
 
  emailPasswordContainer: {
    width: "100%",
    height: scaleHeight(160),
    marginBottom: scaleHeight(10),
    position: "relative",
  },
 
  inputContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: scaleHeight(110),
    justifyContent: "center",
  },
 
  textInput: {
    position: "absolute",
    top: scaleHeight(20),
    left: "34.5%", 
    width: "50%",
    fontSize: scaleFont(6),
    color: "#281508dc",
    backgroundColor: "transparent",
  },
 
  inputPasswordContainer: {
    position: "absolute",
    left: 0,
    top: scaleHeight(110), 
    width: "100%",
    height: scaleHeight(110),
    justifyContent: "center",
  },
 
  passwordInput: {
    position: "absolute",
    top: scaleHeight(130), 
    left: "34.5%",
    width: "50%",
    fontSize: scaleFont(6),
    color: "#281508dc",
    backgroundColor: "transparent",
    zIndex: 10,
  },
 
  eyeButton: {
    position: "absolute",
    top: scaleHeight(147),
    right: "30%",
    width: scaleWidth(24),
    height: scaleHeight(40),
    justifyContent: "center",
    alignItems: "center",
    zIndex: 20,
  },
 
  eyeIcon: {
    fontSize: scaleFont(6),
  },
 
  // --- BUTTONS ---
 
  buttonContainer: {
    width: "100%",
    alignItems: "center",
    marginTop: scaleHeight(50),
  },
 
  loginSignupButton: {
    width: "60%",
    height: scaleHeight(120), 
  },
 
  googleButton: {
    width: "50%",
    height: scaleHeight(120),
    top: "-9%",
  },
 
  buttonImage: {
    width: "100%",
    height: "100%",
  },
});
