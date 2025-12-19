import mongoose from 'mongoose';

const rewardUserSchema = new mongoose.Schema({
  walletId: {
    type: String,
    required: true,
    unique: true
  },
  isSubscribed: {
    type: Boolean,
    default: false,
    required: true
  }
}, {
  timestamps: true
});

export default mongoose.model('RewardUser', rewardUserSchema);
