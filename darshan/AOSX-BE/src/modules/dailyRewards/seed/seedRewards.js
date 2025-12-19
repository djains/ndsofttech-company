import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import RewardsMaster from '../models/master.model.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config();

const seedRewards = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for seeding...');

    const freeRewardsPath = join(__dirname, 'rewards_free.json');
    const premiumRewardsPath = join(__dirname, 'rewards_premium.json');

    const freeRewards = JSON.parse(readFileSync(freeRewardsPath, 'utf-8'));
    const premiumRewards = JSON.parse(readFileSync(premiumRewardsPath, 'utf-8'));

    await RewardsMaster.deleteMany({});
    console.log('Cleared RewardsMaster collection');

    const allRewards = [...freeRewards, ...premiumRewards];
    await RewardsMaster.insertMany(allRewards);
    console.log(`Inserted ${allRewards.length} rewards into RewardsMaster`);

    console.log('Seed completed successfully!');
    await mongoose.connection.close();
    console.log('Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding rewards:', error);
    process.exit(1);
  }
};

seedRewards();
