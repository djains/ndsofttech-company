import mongoose from 'mongoose';
import dotenv from 'dotenv';
import RewardUser from '../models/akshay/RewardUser.js';

dotenv.config();

const toggleSubscription = async () => {
  try {
    const wallet = process.argv[2];
    const subscribe = process.argv[3] === 'true';

    if (!wallet) {
      console.error('Usage: node toggleSubscription.js <wallet> <true|false>');
      process.exit(1);
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected...');

    let user = await RewardUser.findOne({ wallet });
    
    if (!user) {
      user = await RewardUser.create({ wallet, isSubscribed: subscribe });
      console.log(`Created user ${wallet} with subscription: ${subscribe}`);
    } else {
      user.isSubscribed = subscribe;
      await user.save();
      console.log(`Updated user ${wallet} subscription to: ${subscribe}`);
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

toggleSubscription();
