import express from "express";
import {
    getAllMissions,
    getUserMissions,
    claimMissionReward,
    addCoinsToWeeklyMissions,
    seedMissions,
} from "../controller/missionController.js";

const router = express.Router();

// Get all missions (admin)
router.get("/missions", getAllMissions);

// Get missions for a user with progress
router.get("/missions/user/:walletId", getUserMissions);

// Claim mission reward
router.post("/missions/claim", claimMissionReward);

// Add coins to weekly missions (for other modules to call)
router.post("/missions/add-coins", addCoinsToWeeklyMissions);

// Seed missions (setup)
router.post("/missions/seed", seedMissions);

export default router;
