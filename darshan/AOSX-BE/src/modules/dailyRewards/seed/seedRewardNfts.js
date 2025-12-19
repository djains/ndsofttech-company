import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import RewardNFT from '../models/rewardNft.model.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config();

const seedRewardNfts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for seeding...');

    const nftsPath = join(__dirname, 'rewardnfts.json');
    const nftsData = JSON.parse(readFileSync(nftsPath, 'utf-8'));

    await RewardNFT.deleteMany({});
    console.log('Cleared rewardnfts collection');

    await RewardNFT.insertMany(nftsData);
    console.log(`✅ Inserted ${nftsData.length} NFTs into rewardnfts collection`);

    const allNfts = await RewardNFT.find();
    console.log('\n=== Seeded NFTs ===');
    allNfts.forEach(nft => {
      console.log(`- ${nft.name} (Template: ${nft.templateId})`);
    });

    console.log('\n✅ Seed completed successfully!');
    await mongoose.connection.close();
    console.log('Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding NFTs:', error);
    process.exit(1);
  }
};

seedRewardNfts();
