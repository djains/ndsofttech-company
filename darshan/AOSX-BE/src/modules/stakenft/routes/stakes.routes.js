import express from "express";
import {
  createStake,
  getStakeOptions,
  getUserStakes,
  claimStake,
  unstakeEarly
} from "../controllers/stakes.controller.js";

const router = express.Router();

// Middleware to log all requests
router.use((req, res, next) => {
  console.log(`🌐 [STAKES ROUTE] ${req.method} ${req.path}`);
  console.log('🌐 [STAKES ROUTE] Headers:', req.headers);
  console.log('🌐 [STAKES ROUTE] Body:', req.body);
  next();
});

// Test endpoint
router.get("/stakes/test", (req, res) => {
  console.log('🧪 [TEST] Stakes route is working!');
  res.json({ message: "Stakes route is working!" });
});

// Create stake
router.post("/stakes", createStake);

// Get stake options
router.get("/stakes/options", getStakeOptions);

// Get all stakes for user
router.get("/stakes/user/:walletId", getUserStakes);

// Claim stake
router.post("/stakes/:id/claim", claimStake);

// Unstake early
router.post("/stakes/:id/unstake", unstakeEarly);

export default router;
