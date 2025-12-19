import mongoose from 'mongoose';
import Player from '../model/Player.js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env from project root
dotenv.config({ path: join(__dirname, '../../../../.env') });

// Clean up players without wallet field
async function cleanupInvalidPlayers() {
    try {
        const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
        
        if (!mongoUri) {
            console.error('Error: MONGO_URI not found in environment variables');
            process.exit(1);
        }

        console.log('Connecting to MongoDB...');
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB\n');

        // Find players without wallet
        const invalidPlayers = await Player.find({ 
            $or: [
                { wallet: { $exists: false } },
                { wallet: null },
                { wallet: '' }
            ]
        });

        console.log(`Found ${invalidPlayers.length} invalid players (missing wallet)\n`);

        if (invalidPlayers.length === 0) {
            console.log('No invalid players found. Database is clean!');
            await mongoose.disconnect();
            return;
        }

        // Show details of invalid players
        console.log('Invalid players:');
        invalidPlayers.forEach((player, index) => {
            console.log(`${index + 1}. ID: ${player._id}`);
            console.log(`   userId: ${player.userId || 'N/A'}`);
            console.log(`   wallet: ${player.wallet || 'MISSING'}`);
            console.log(`   createdAt: ${player.createdAt || 'N/A'}`);
            console.log('');
        });

        // Ask for confirmation (in production, you'd want user input)
        console.log('⚠️  WARNING: These players will be DELETED');
        console.log('To proceed, uncomment the deletion code in the script\n');

        // UNCOMMENT THE FOLLOWING LINES TO DELETE INVALID PLAYERS
        /*
        const result = await Player.deleteMany({ 
            $or: [
                { wallet: { $exists: false } },
                { wallet: null },
                { wallet: '' }
            ]
        });
        
        console.log(`✓ Deleted ${result.deletedCount} invalid players`);
        */

        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    } catch (error) {
        console.error('Error cleaning up invalid players:', error);
        process.exit(1);
    }
}

cleanupInvalidPlayers();
