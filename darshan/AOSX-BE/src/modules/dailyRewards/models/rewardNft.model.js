import mongoose from 'mongoose';

const rewardNftSchema = new mongoose.Schema({
  templateId: {
    type: String,
    required: true,
    unique: true
  },
  imageurl: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

const RewardNFT = mongoose.model('RewardNFT', rewardNftSchema, 'rewardnfts');

export default RewardNFT;
