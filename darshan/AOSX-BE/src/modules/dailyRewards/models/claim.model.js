import mongoose from 'mongoose';

const rewardClaimSchema = new mongoose.Schema({
  walletId: {
    type: String,
    required: true
  },
  day: {
    type: Number,
    required: true
  },
  rewardType: {
    type: String,
    enum: ['free', 'pass'],
    required: true
  },
  status: {
    type: String,
    enum: ['claimed', 'missed'],
    default: 'claimed',
    required: true
  },
  claimedAt: {
    type: Date,
    default: Date.now,
    required: true
  },
  cycleResetIndex: {
    type: Number,
    required: true
  },
  // NFT Reward Fields
  tokensAwarded: {
    type: Number,
    default: 0
  },
  nftTemplateId: {
    type: String,
    default: null
  },
  nftName: {
    type: String,
    default: null
  },
  nftImageurl: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

rewardClaimSchema.index({ walletId: 1, day: 1, rewardType: 1, cycleResetIndex: 1 }, { unique: true });

export default mongoose.model('RewardClaim', rewardClaimSchema);
