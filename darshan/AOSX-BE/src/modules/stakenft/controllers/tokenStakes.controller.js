import TokenStake from "../models/TokenStake.js";
import Constant from "../models/Constant.js";
import { calculateReward } from "../utils/reward.js";

// Create token stake
export const createTokenStake = async (req, res) => {
  try {
    const { walletId, amount, durationSec, apy } = req.body;

    if (!walletId || !amount || !durationSec || apy === undefined)
      return res.status(400).json({ message: "Missing fields" });

    if (amount <= 0)
      return res.status(400).json({ message: "Amount must be greater than 0" });

    const stake = await TokenStake.create({
      walletId,
      amount,
      apy,
      durationSec,
      status: 'staked',
      startTime: new Date()
    });

    res.json(stake);
  } catch (e) {
    console.error("Error creating token stake:", e);
    res.status(500).json({ message: "Error creating token stake" });
  }
};

// Get stake options (reuse same options as NFT staking)
export const getTokenStakeOptions = async (req, res) => {
  try {
    const data = await Constant.findOne({ key: "STAKE_OPTIONS" });
    return res.json(data?.value || []);
  } catch (e) {
    console.error("Error fetching stake options:", e);
    res.status(500).json({ message: "Error fetching stake options" });
  }
};

// Get all token stakes for user
export const getUserTokenStakes = async (req, res) => {
  try {
    const stakes = await TokenStake.find({ walletId: req.params.walletId }).lean();
    const now = Date.now();

    const enriched = stakes.map((s) => {
      const elapsed = Math.floor((now - new Date(s.startTime).getTime()) / 1000);
      const effective = Math.min(elapsed, s.durationSec);
      const remainingSec = Math.max(0, s.durationSec - elapsed);
      return {
        ...s,
        earned: calculateReward(s.amount, s.apy, effective),
        completed: elapsed >= s.durationSec,
        elapsedSec: elapsed,
        remainingSec
      };
    });

    res.json(enriched);
  } catch (e) {
    console.error("Error fetching user token stakes:", e);
    res.status(500).json({ message: "Error fetching user token stakes" });
  }
};

// Claim token stake
export const claimTokenStake = async (req, res) => {
  try {
    const stake = await TokenStake.findById(req.params.id);
    if (!stake) return res.status(404).json({ message: "Stake not found" });
    if (stake.claimed) return res.status(400).json({ message: "Already claimed" });

    const now = Date.now();
    const elapsed = Math.floor((now - stake.startTime.getTime()) / 1000);

    if (elapsed < stake.durationSec)
      return res.status(400).json({ message: "Stake not matured yet" });

    const earned = calculateReward(stake.amount, stake.apy, stake.durationSec);

    stake.claimed = true;
    stake.status = 'claimed';
    stake.claimTime = new Date();
    stake.earnedAmount = earned;
    await stake.save();

    res.json({ success: true, earned });
  } catch (e) {
    console.error("Error claiming token stake:", e);
    res.status(500).json({ message: "Error claiming token stake" });
  }
};

// Unstake tokens early
export const unstakeTokensEarly = async (req, res) => {
  try {
    const stake = await TokenStake.findById(req.params.id);
    if (!stake) return res.status(404).json({ message: "Stake not found" });
    if (stake.claimed) return res.status(400).json({ message: "Already claimed" });

    const now = Date.now();
    const elapsed = Math.floor((now - stake.startTime.getTime()) / 1000);
    const effectiveSec = Math.min(elapsed, stake.durationSec);
    const earned = calculateReward(stake.amount, stake.apy, effectiveSec);

    stake.claimed = true;
    stake.status = 'claimed';
    stake.claimTime = new Date();
    stake.earnedAmount = earned;
    await stake.save();

    res.json({ success: true, earned });
  } catch (e) {
    console.error("Error unstaking tokens:", e);
    res.status(500).json({ message: "Error unstaking tokens" });
  }
};
