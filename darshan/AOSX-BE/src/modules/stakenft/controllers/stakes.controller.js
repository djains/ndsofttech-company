import Stake from "../models/Stake.js";
import Constant from "../models/Constant.js";
import { calculateReward } from "../utils/reward.js";

// Create stake
export const createStake = async (req, res) => {
  console.log('🚀 [CREATE STAKE] Endpoint hit!');
  console.log('📝 [CREATE STAKE] Raw request body:', req.body);
  console.log('📝 [CREATE STAKE] Request body type:', typeof req.body);
  console.log('📝 [CREATE STAKE] Request body keys:', Object.keys(req.body || {}));
  
  try {
    const { walletId, nft, durationSec, apy } = req.body;
    
    console.log('📝 [CREATE STAKE] Extracted values:', {
      walletId: walletId,
      nft: nft,
      durationSec: durationSec,
      apy: apy
    });
    
    console.log('📝 [CREATE STAKE] Validation check:', {
      walletId: !!walletId,
      nft: !!nft,
      durationSec: !!durationSec,
      apy: apy !== undefined
    });

    if (!walletId) {
      console.log('❌ [CREATE STAKE] Missing walletId');
      return res.status(400).json({ message: "Missing walletId", received: req.body });
    }
    
    if (!nft) {
      console.log('❌ [CREATE STAKE] Missing nft');
      return res.status(400).json({ message: "Missing nft", received: req.body });
    }
    
    if (!durationSec) {
      console.log('❌ [CREATE STAKE] Missing durationSec');
      return res.status(400).json({ message: "Missing durationSec", received: req.body });
    }
    
    if (apy === undefined) {
      console.log('❌ [CREATE STAKE] Missing apy');
      return res.status(400).json({ message: "Missing apy", received: req.body });
    }

    console.log('✅ [CREATE STAKE] Validation passed, creating stake...');
    
    const stake = await Stake.create({
      walletId,
      nft,
      apy,
      durationSec,
      principal: 1,
      status: 'staked',
      startTime: new Date()
    });

    console.log('✅ [CREATE STAKE] Stake created successfully:', stake._id);
    res.json(stake);
  } catch (e) {
    console.error("❌ [CREATE STAKE] Error creating stake:", e);
    res.status(500).json({ 
      message: "Error creating stake",
      error: e.message 
    });
  }
};

// Get stake options
export const getStakeOptions = async (req, res) => {
  try {
    const data = await Constant.findOne({ key: "STAKE_OPTIONS" });
    return res.json(data?.value || []);
  } catch (e) {
    console.error("Error fetching stake options:", e);
    res.status(500).json({ message: "Error fetching stake options" });
  }
};

// Get all stakes for user
export const getUserStakes = async (req, res) => {
  try {
    const stakes = await Stake.find({ walletId: req.params.walletId }).lean();
    const now = Date.now();

    const enriched = stakes.map((s) => {
      const elapsed = Math.floor((now - new Date(s.startTime).getTime()) / 1000);
      const effective = Math.min(elapsed, s.durationSec);
      const remainingSec = Math.max(0, s.durationSec - elapsed);
      return {
        ...s,
        earned: calculateReward(s.principal, s.apy, effective),
        completed: elapsed >= s.durationSec,
        elapsedSec: elapsed,
        remainingSec
      };
    });

    res.json(enriched);
  } catch (e) {
    console.error("Error fetching user stakes:", e);
    res.status(500).json({ message: "Error fetching user stakes" });
  }
};

// Claim stake
export const claimStake = async (req, res) => {
  console.log('🎁 [CLAIM STAKE] Endpoint hit! ID:', req.params.id);
  try {
    const stake = await Stake.findById(req.params.id);
    console.log('🎁 [CLAIM STAKE] Stake found:', !!stake);
    
    if (!stake) {
      console.log('❌ [CLAIM STAKE] Stake not found');
      return res.status(404).json({ message: "Stake not found" });
    }
    
    if (stake.claimed) {
      console.log('❌ [CLAIM STAKE] Already claimed');
      return res.status(400).json({ message: "Already claimed" });
    }

    const now = Date.now();
    const elapsed = Math.floor((now - stake.startTime.getTime()) / 1000);

    if (elapsed < stake.durationSec)
      return res.status(400).json({ message: "Stake not matured yet" });

    const earned = calculateReward(stake.principal, stake.apy, stake.durationSec);

    stake.claimed = true;
    stake.status = 'claimed';
    stake.claimTime = new Date();
    stake.earnedAmount = earned;
    await stake.save();

    res.json({ success: true, earned });
  } catch (e) {
    console.error("Error claiming stake:", e);
    res.status(500).json({ message: "Error claiming stake" });
  }
};

// Unstake early
export const unstakeEarly = async (req, res) => {
  try {
    const stake = await Stake.findById(req.params.id);
    if (!stake) return res.status(404).json({ message: "Stake not found" });
    if (stake.claimed) return res.status(400).json({ message: "Already claimed" });

    const now = Date.now();
    const elapsed = Math.floor((now - stake.startTime.getTime()) / 1000);
    const effectiveSec = Math.min(elapsed, stake.durationSec);
    const earned = calculateReward(stake.principal, stake.apy, effectiveSec);

    stake.claimed = true;
    stake.status = 'claimed';
    stake.claimTime = new Date();
    stake.earnedAmount = earned;
    await stake.save();

    res.json({ success: true, earned });
  } catch (e) {
    console.error("Error unstaking:", e);
    res.status(500).json({ message: "Error unstaking" });
  }
};
