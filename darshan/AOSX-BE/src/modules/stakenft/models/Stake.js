import mongoose from "mongoose";

const StakeSchema = new mongoose.Schema({
  walletId: { type: String, required: true, index: true },
  nft: { type: mongoose.Schema.Types.Mixed, required: true },
  principal: { type: Number, default: 1 },
  apy: { type: Number, required: true },
  durationSec: { type: Number, required: true },
  startTime: { type: Date, default: Date.now },
  claimed: { type: Boolean, default: false },
  status: { type: String, enum: ['staked', 'claimed'], default: 'staked' },
  claimTime: { type: Date },
  earnedAmount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("NftStake", StakeSchema);
