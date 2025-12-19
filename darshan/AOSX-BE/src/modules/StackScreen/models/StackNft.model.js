import mongoose from 'mongoose';

const stackNftSchema = new mongoose.Schema({
  asset_id: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  imageUrl: {
    type: String,
    required: true
  },
  walletId: {
    type: String,
    required: true,
    index: true
  },
  collectionName: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['unstake', 'staked'],
    default: 'unstake'
  }
}, {
  timestamps: true
});

const StackNft = mongoose.model('StackNft', stackNftSchema, 'stacknfts');

export default StackNft;
