import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.85)",
    justifyContent: "center",
    alignItems: "center",

  },

  frameContainer: {
    position: "absolute",
    top: 0,
    left: '15%',
    width: "85%",
    height: "100%",
    zIndex: 15,
    pointerEvents: "none",
    alignItems: "center",
    alignSelf: "center",

  },

  contentWrapper: {
    width: "85%",        // Perfect centered width inside frame
    maxWidth: 420,
    marginTop: 70,
    paddingBottom: 30,
    alignSelf: "center",
    zIndex: 5,
  },

  header: {
    position: "absolute",
    top: '-8%',
    left: 0,
    right: '-30%',
    zIndex: 15,
    alignItems: "center",
  },

  headerTitle: {
    color: "transparent",
    fontSize: 24,
    fontWeight: "bold",
    opacity: 0,
  },

  closeButton: {
    position: "absolute",
    top: 10,
    right: '15%',
    padding: 4,
  },

  closeButtonText: {
    color: "#FFD700",
    fontSize: 32,
    fontWeight: "bold",
  },

  scrollView: {
    width: "100%",
  },

  scrollContent: {
    alignItems: "center",
    paddingBottom: 40,
    paddingTop: 20,
  },

  statusBadge: {
    backgroundColor: "#0f3460",
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    marginBottom: 20,
  },

  completedBadge: {
    backgroundColor: "#0f3460",
  },

  statusText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },

  timerContainer: {
    alignItems: "center",
    width: "100%",
    marginBottom: 20,
  },

  timerLabel: {
    color: "#aaa",
    fontSize: 15,
    marginBottom: 5,
  },

  timerValue: {
    color: "#C9A227",
    fontSize: 42,
    fontWeight: "bold",
  },

  progressBarContainer: {
    width: "100%",
    height: 12,
    backgroundColor: "#0f3460",
    borderRadius: 6,
    marginBottom: 10,
  },

  progressBar: {
    height: "100%",
    borderRadius: 6,
    backgroundColor: "#C9A227",
  },

  progressText: {
    width: "100%",
    color: "#aaa",
    textAlign: "center",
    marginBottom: 20,
  },

  rewardContainer: {
    width: "100%",
    backgroundColor: "#0a1929",
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#0f3460",
    alignItems: "center",
    marginBottom: 20,
  },

  rewardLabel: {
    color: "#C9A227",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 6,
  },

  rewardValue: {
    color: "#C9A227",
    fontSize: 24,
    fontWeight: "bold",
  },

  calculationContainer: {
    width: "100%",
    marginBottom: 20,
  },

  calculationTitle: {
    color: "#C9A227",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
  },

  calculationBox: {
    width: "100%",
    backgroundColor: "#0a1929",
    padding: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#0f3460",
    marginBottom: 10,
  },

  variableRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
  },

  variableLabel: {
    color: "#aaa",
    fontSize: 14,
  },

  variableValue: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },

  buttonContainer: {
    width: "100%",
    marginTop: 15,
    marginBottom: 20,
  },

  claimButton: {
    width: "100%",
    backgroundColor: "#0f3460",
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: "center",
    alignSelf: "center",

  },

  claimButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },

  waitingButton: {
    width: "100%",
    backgroundColor: "#0f3460",
    paddingVertical: 16,
    borderRadius: 10,
    alignSelf: "center",
    alignItems: "center",
  },

  waitingButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  closeIcon: {
    width: 45,
    height: 45,
  },
  claimedButton: {
    width: "70%",
    backgroundColor: "#95a5a6",
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: "center",
    alignSelf: "center",
  },

  claimedButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },

});
