import mongoose from 'mongoose';
import Player from '../model/Player.js';
import { generateDefaultEquipment, calculateEquipmentStats } from '../utils/equipmentUtils.js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env from project root
dotenv.config({ path: join(__dirname, '../../../../.env') });

// Fix players that don't have equipment data
async function fixPlayerEquipment() {
    try {
        const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
        
        if (!mongoUri) {
            console.error('Error: MONGO_URI not found in environment variables');
            console.error('Make sure .env file exists in AOSX-BE root directory');
            process.exit(1);
        }

        console.log('Connecting to MongoDB...');
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB');

        // Find all players
        const players = await Player.find({});
        console.log(`Found ${players.length} players`);

        let fixedCount = 0;
        let skippedCount = 0;

        for (const player of players) {
            // Skip players without wallet (invalid data)
            if (!player.wallet) {
                console.log(`⚠ Skipping player with missing wallet (ID: ${player._id})`);
                skippedCount++;
                continue;
            }

            // Check if player has equipment
            const hasEquipment = player.equipment && 
                Object.values(player.equipment).some(item => item !== null);

            if (!hasEquipment) {
                console.log(`\nFixing player: ${player.wallet}`);
                
                // Generate default equipment
                const defaultEquipment = await generateDefaultEquipment();
                player.equipment = defaultEquipment;

                // Calculate stats based on equipment
                const stats = calculateEquipmentStats(defaultEquipment, player.xp || 0);
                player.attack = stats.attack;
                player.defense = stats.defense;
                player.level = stats.level;

                // Use avatar image if available
                player.img = defaultEquipment.avatar?.img || player.img || "https://api.dicebear.com/7.x/avataaars/png?seed=warrior";

                await player.save();
                
                console.log(`✓ Fixed player ${player.wallet}`);
                console.log(`  Equipment: ${Object.keys(player.equipment).filter(k => player.equipment[k]).length} items`);
                console.log(`  Stats: Attack ${player.attack}, Defense ${player.defense}`);
                
                fixedCount++;
            } else {
                console.log(`✓ Player ${player.wallet} already has equipment - skipping`);
                skippedCount++;
            }
        }

        console.log(`\n=== Summary ===`);
        console.log(`Total players: ${players.length}`);
        console.log(`Fixed: ${fixedCount}`);
        console.log(`Skipped (already had equipment): ${skippedCount}`);

        await mongoose.disconnect();
        console.log('\nDisconnected from MongoDB');
    } catch (error) {
        console.error('Error fixing player equipment:', error);
        process.exit(1);
    }
}

fixPlayerEquipment();
