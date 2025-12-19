// src/modules/leaderboard/routes/leaderboard.routes.js

import express from "express";
import leaderboardController from "../controllers/leaderboard.controller.js";

const router = express.Router();

// GET /api/leaderboard/tokens
router.get("/tokens", (req, res) =>
  leaderboardController.getTokensLeaderboard(req, res)
);

// GET /api/leaderboard/stake-amount
router.get("/stake-amounts", (req, res) =>
  leaderboardController.getStakeAmountLeaderboard(req, res)
);

// GET /api/leaderboard/nfts
router.get("/nfts", (req, res) =>
  leaderboardController.getNFTLeaderboard(req, res)
);

export default router;