import mongoose from 'mongoose';
import dotenv from 'dotenv';
import StackNft from '../models/StackNft.model.js';

dotenv.config();

const addStatusField = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Update all existing NFTs to have status: 'unstake'
    const result = await StackNft.updateMany(
      { status: { $exists: false } },
      { $set: { status: 'unstake' } }
    );

    console.log(`✅ Updated ${result.modifiedCount} NFTs with status field`);
    
    // Show total count
    const total = await StackNft.countDocuments();
    console.log(`📊 Total NFTs in database: ${total}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

addStatusField();
