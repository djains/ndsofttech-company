import mongoose from 'mongoose';
import dotenv from 'dotenv';
import RewardUser from '../models/rewardUser.model.js';

dotenv.config();

const fixIndexes = async () => {
  try {
    console.log('🔧 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected');

    // Drop all indexes on RewardUser collection
    console.log('🗑️  Dropping old indexes...');
    await RewardUser.collection.dropIndexes();
    console.log('✅ Old indexes dropped');

    // Recreate the correct indexes
    console.log('🔨 Creating new indexes...');
    await RewardUser.collection.createIndex({ walletId: 1 }, { unique: true });
    console.log('✅ New indexes created');

    // Remove any documents with null walletId
    console.log('🧹 Cleaning up null walletId documents...');
    const deleteResult = await RewardUser.deleteMany({ 
      $or: [
        { walletId: null },
        { walletId: '' },
        { wallet: { $exists: true } }
      ]
    });
    console.log(`✅ Deleted ${deleteResult.deletedCount} invalid documents`);

    console.log('✅ Database indexes fixed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error fixing indexes:', error);
    process.exit(1);
  }
};

fixIndexes();
