import express from "express";
import {
    getAllBots,
    createPlayer,
    getPlayerStats,
    deletePlayer,
    startBattle,
    attack,
    surrender,
    getUserNFTs,
    getUserNFTsCategorized,
    getPlayerCollection,
    equipItem,
    calculateStatsPreview,
    unequipAllItems,
    selectPlayerNFT,
    getActiveSessions,
    getUserSession,
    getUserOngoingSession,
    getUserBattleHistory,
    getAllBattleSessions,
} from "../controller/battleController.js";

const router = express.Router();

// Get all bots
router.get("/bots", getAllBots);

// Admin: Get all battle sessions with stats
router.get("/admin/sessions", getAllBattleSessions);

// Test endpoint for debugging
router.get("/admin/test", async (req, res) => {
    try {
        const BattleSession = (await import("../model/BattleSession.js")).default;
        const count = await BattleSession.countDocuments();
        res.json({
            success: true,
            message: "Battle admin endpoint is working",
            battleSessionsCount: count,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message,
            stack: error.stack
        });
    }
});

// Debug: Get all active battle sessions
router.get("/sessions", getActiveSessions);

// Debug: Get battle session for specific user
router.get("/sessions/:walletId", getUserSession);

// Get user's ongoing battle session
router.get("/sessions/:walletId/ongoing", getUserOngoingSession);

// Get user's battle history
router.get("/sessions/:walletId/history", getUserBattleHistory);

// Create player
router.post("/player/create", createPlayer);

// Get player stats
router.get("/player/:walletId", getPlayerStats);

// Delete player (for testing/reset)
router.delete("/player/:walletId", deletePlayer);

// Get player's won collection
router.get("/player/:walletId/collection", getPlayerCollection);

// Get user's NFTs from collection (with optional category filter)
router.get("/nfts/:walletId", getUserNFTs);

// Get user's NFTs categorized by type
router.get("/nfts/:walletId/categorized", getUserNFTsCategorized);

// Equip item from collection
router.post("/player/equip", equipItem);

// Calculate stats preview for selected equipment
router.post("/player/stats-preview", calculateStatsPreview);

// Unequip all items
router.post("/player/unequip-all", unequipAllItems);

// Select NFT for player (legacy)
router.post("/player/select-nft", selectPlayerNFT);

// Start battle
router.post("/battle/start", startBattle);

// Attack in battle
router.post("/battle/attack", attack);

// Surrender battle
router.post("/battle/surrender", surrender);

export default router;
