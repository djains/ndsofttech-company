import mongoose from 'mongoose';

const rewardsMasterSchema = new mongoose.Schema({
  day: {
    type: Number,
    required: true
  },
  rewardType: {
    type: String,
    enum: ['free', 'pass'],
    required: true
  },
  tokenAmount: {
    type: Number,
    required: true
  },
  nftCount: {
    type: Number,
    default: 0,
    min: 0,
    max: 2
  },
  description: {
    type: String,
    required: true
  },
  sortOrder: {
    type: Number,
    required: true
  }
}, {
  timestamps: true
});

rewardsMasterSchema.index({ day: 1, rewardType: 1 }, { unique: true });

export default mongoose.model('RewardsMaster', rewardsMasterSchema);
