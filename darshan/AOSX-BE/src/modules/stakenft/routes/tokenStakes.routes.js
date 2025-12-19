import express from "express";
import {
  createTokenStake,
  getTokenStakeOptions,
  getUserTokenStakes,
  claimTokenStake,
  unstakeTokensEarly
} from "../controllers/tokenStakes.controller.js";

const router = express.Router();

// Create token stake
router.post("/token-stakes", createTokenStake);

// Get stake options
router.get("/token-stakes/options", getTokenStakeOptions);

// Get all token stakes for user
router.get("/token-stakes/user/:walletId", getUserTokenStakes);

// Claim token stake
router.post("/token-stakes/:id/claim", claimTokenStake);

// Unstake tokens early
router.post("/token-stakes/:id/unstake", unstakeTokensEarly);

export default router;
