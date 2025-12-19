import { StyleSheet, ViewStyle, TextStyle, ImageStyle } from "react-native";

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    width: "100%",
  } as ViewStyle,
  backgroundImage: {
    position: "absolute",
    width: "100%",
    height: "100%",
  } as ImageStyle,
  backButton: {
    position: "absolute",
    top: 0,
    left: 0,
    zIndex: 1000,
    paddingHorizontal: 5,
    paddingVertical: 5,
  } as ViewStyle,
  backButtonImage: {
    width: 70,
    height: 70,
  } as ImageStyle,
  logoutButton: {
    position: "absolute",
    top: 0,
    right: 0,
    zIndex: 1000,
    paddingHorizontal: 5,
    paddingVertical: 5,
  } as ViewStyle,
  logoutButtonImage: {
    width: 70,
    height: 70,
  } as ImageStyle,
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    paddingHorizontal: 20,
  } as ViewStyle,

  // -------- Banner --------
  bannerContainer: {
    position: "absolute",
    top: -25,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 100,
  } as ViewStyle,
  bannerImage: {
    width: 390,
    height: 140,
    justifyContent: "center",
  } as ImageStyle,
  bannerContent: {
    flexDirection: "row",
    paddingHorizontal: 24,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "flex-end",
  } as ViewStyle,
  bannerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 0.55,
    marginRight: 40,
  } as ViewStyle,
  bannerAvatarCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "#FACC15",
    marginRight: 10,
    backgroundColor: "rgba(0,0,0,0.5)",
  } as ViewStyle,
  bannerAvatar: {
    width: "100%",
    height: "100%",
  } as ImageStyle,
  bannerTextBlock: {
    flexShrink: 1,
  } as ViewStyle,
  playerName: {
    color: "#F9FAFB",
    fontSize: 18,
    fontWeight: "700",
  } as TextStyle,
  playerLevel: {
    color: "#E5E7EB",
    fontSize: 14,
    marginTop: 4,
  } as TextStyle,
  bannerRight: {
    flex: 0.45,
    alignItems: "flex-end",
  } as ViewStyle,
  walletRow: {
    marginBottom: 6,
  } as ViewStyle,
  walletLabel: {
    color: "#D1D5DB",
    fontSize: 11,
  } as TextStyle,
  walletAddress: {
    color: "#F9FAFB",
    fontSize: 13,
    fontWeight: "600",
  } as TextStyle,
  xpRow: {
    width: "100%",
  } as ViewStyle,
  xpBarBackground: {
    width: "100%",
    height: 8,
    borderRadius: 999,
    backgroundColor: "rgba(15,23,42,0.7)",
    overflow: "hidden",
    marginBottom: 3,
  } as ViewStyle,
  xpBarFill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: "#22C55E",
  } as ViewStyle,
  xpText: {
    color: "#E5E7EB",
    fontSize: 11,
  } as TextStyle,

  // -------- Layout --------
  content: {
    flexDirection: "row",
    flex: 1,
    paddingTop: 80,
  } as ViewStyle,
  characterColumn: {
    flex: 0.35,
    justifyContent: "space-between",
    alignItems: "center",
    zIndex: 200,
  } as ViewStyle,
  characterImage: {
    width: "150%",
    height: "150%",
  } as ImageStyle,
  cardsScrollView: {
    flex: 0.65,
  } as ViewStyle,
  cardsScrollContent: {
    paddingBottom: 20,
  } as ViewStyle,
  fullCardItem: {
    width: "90%",
    left: 60,
    aspectRatio: 1.7,
    minHeight: 200,
    // marginBottom: 11,
  } as ViewStyle,
  cardImage: {
    width: "100%",
    height: "100%",
  } as ImageStyle,
  cardInner: {
    flex: 1,
    paddingHorizontal: 58,
    paddingVertical: 84,
  } as ViewStyle,

  // -------- Character Info Card --------
  characterInfoRow: {
    flexDirection: "row",
    marginBottom: 10,
  } as ViewStyle,
  characterCircleWrapper: {
    width: 80,
    height: 85,
    borderRadius: 45,
    overflow: "hidden",
    marginRight: 27,
  } as ViewStyle,
  characterCircleImage: {
    width: "100%",
    height: "100%",
  } as ImageStyle,
  characterInfoTable: {
    flex: 1,
    justifyContent: "space-evenly",
  } as ViewStyle,
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 2,
  } as ViewStyle,
  infoLabel: {
    color: "#D1D5DB",
    fontSize: 12,
  } as TextStyle,
  infoValue: {
    color: "#F9FAFB",
    fontSize: 13,
    fontWeight: "600",
  } as TextStyle,
  equippedSection: {} as ViewStyle,
  equippedRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  } as ViewStyle,
  equippedLabel: {
    color: "#E5E7EB",
    fontSize: 12,
    width: 70,
  } as TextStyle,
  equippedBadge: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 1,
    backgroundColor: "rgba(15,23,42,0.8)",
  } as ViewStyle,
  equippedName: {
    fontSize: 12,
  } as TextStyle,

  // -------- Level Display --------
  levelDisplayRow: {
    marginBottom: 8,
    alignItems: "center",
  } as ViewStyle,
  levelDisplayText: {
    color: "#FACC15",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  } as TextStyle,

  // -------- Health and Stamina Bars --------
  healthStaminaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  } as ViewStyle,
  healthStaminaLabel: {
    color: "#E5E7EB",
    fontSize: 12,
    width: 70,
  } as TextStyle,
  healthStaminaBarContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  } as ViewStyle,
  healthStaminaBar: {
    flex: 1,
    height: 16,
    borderRadius: 8,
    backgroundColor: "rgba(15,23,42,0.8)",
    overflow: "hidden",
    marginRight: 8,
    borderWidth: 1,
    borderColor: "rgba(55,65,81,0.9)",
  } as ViewStyle,
  healthStaminaFill: {
    height: "100%",
    borderRadius: 7,
    minWidth: 2, // Ensure minimum visibility even at very low values
  } as ViewStyle,

  healthStaminaText: {
    color: "#F9FAFB",
    fontSize: 12,
    fontWeight: "600",
    minWidth: 50,
    textAlign: "right",
  } as TextStyle,

  // -------- Stats Card --------
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  } as ViewStyle,
  statItem: {
    width: "50%",
  } as ViewStyle,
  statLabel: {
    color: "#CBD5F5",
    fontSize: 12,
  } as TextStyle,
  statValue: {
    color: "#F9FAFB",
    fontSize: 14,
    fontWeight: "700",
  } as TextStyle,
  performanceTable: {
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: "rgba(55,65,81,0.9)",
  } as ViewStyle,
  performanceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 2,
  } as ViewStyle,
  performanceLabel: {
    color: "#D1D5DB",
    fontSize: 12,
  } as TextStyle,
  performanceValue: {
    color: "#F9FAFB",
    fontSize: 13,
    fontWeight: "600",
  } as TextStyle,

  // -------- Inventory Card --------
  inventoryTabsRow: {
    flexDirection: "row",
    marginBottom: 12,
    paddingHorizontal: 4,
  } as ViewStyle,
  inventoryTab: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginRight: 8,
    backgroundColor: "rgba(15,23,42,0.6)",
  } as ViewStyle,
  inventoryTabActive: {
    backgroundColor: "rgba(34,197,94,0.9)",
  } as ViewStyle,
  inventoryTabText: {
    fontSize: 11,
    color: "#E5E7EB",
  } as TextStyle,
  inventoryTabTextActive: {
    color: "#0B1120",
    fontWeight: "700",
  } as TextStyle,
  inventoryScrollView: {
    maxHeight: 260,
    marginBottom: 4,
  } as ViewStyle,
  inventoryScrollContent: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  } as ViewStyle,
  inventoryItem: {
    width: 105,
    height: 125,
    marginRight: 12,
    borderWidth: 2,
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  } as ViewStyle,
  inventoryItemContent: {
    flex: 1,
    padding: 8,
    paddingTop: 12,
    paddingBottom: 10,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "space-between",
    alignItems: "center",
  } as ViewStyle,
  inventoryItemImage: {
    width: 45,
    height: 45,
    borderRadius: 8,
    marginBottom: 6,
    borderWidth: 2,
    borderColor: "#FACC15",
  } as ImageStyle,
  inventoryItemName: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 2,
    textShadowColor: "#000000",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  } as TextStyle,
  inventoryItemSub: {
    color: "#FFFFFF",
    fontSize: 9,
    marginTop: 1,
    textAlign: "center",
    textShadowColor: "#000000",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  } as TextStyle,
  inventoryItemRarity: {
    fontSize: 9,
    marginTop: 1,
    fontWeight: "700",
    textAlign: "center",
    textShadowColor: "#000000",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  } as TextStyle,
  emptyInventoryText: {
    color: "#E5E7EB",
    fontSize: 12,
    textAlign: "center",
    marginVertical: 20,
    fontStyle: "italic",
  } as TextStyle,
  inventorySummaryRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: -25,
    paddingHorizontal: 4,
    borderTopWidth: 1,
    borderTopColor: "rgba(55,65,81,0.9)",
  } as ViewStyle,
  inventorySummaryLabel: {
    color: "#D1D5DB",
    fontSize: 11,
    marginRight: 4,
  } as TextStyle,
  inventorySummaryValue: {
    color: "#F9FAFB",
    fontSize: 11,
    fontWeight: "600",
    marginRight: 8,
  } as TextStyle,
});
