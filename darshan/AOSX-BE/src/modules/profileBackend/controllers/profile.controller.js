import axios from 'axios';
import Asset, { Profile } from '../models/profile.model.js';
import User from '../../authentication/models/User.model.js';
import Player from '../../BattleBackend/model/Player.js';
import {
    HEALTH_FULL_RECOVER_MS,
    STAMINA_FULL_RECOVER_MS,
} from '../../BattleBackend/constant/battleConstants.js';
import { getXPForNextLevel, XP_PER_LEVEL } from '../../BattleBackend/utils/levelingUtils.js';

const ATOMIC_API_BASE = 'https://test.wax.api.atomicassets.io/atomicassets/v1';
const COLLECTION_NAME = 'agesofswords';
const IPFS_GATEWAY = 'https://ipfs.io/ipfs/';

// Apply time-based recovery (same as in battle controller)
function applyRecovery(player) {
    const now = Date.now();
    const last = player.lastRecoveryAt ? player.lastRecoveryAt.getTime() : 0;
    const elapsed = Math.max(0, now - last);

    if (elapsed <= 0) return player;

    const healthPerMs = player.maxHealth / HEALTH_FULL_RECOVER_MS;
    const stamPerMs = player.maxStamina / STAMINA_FULL_RECOVER_MS;

    const recoveredHealth = elapsed * healthPerMs;
    const recoveredStamina = elapsed * stamPerMs;

    const oldHealth = player.health;
    const oldStamina = player.stamina;

    player.health = Math.round(Math.min(player.maxHealth, player.health + recoveredHealth));
    player.stamina = Math.round(Math.min(
        player.maxStamina,
        player.stamina + recoveredStamina
    ));

    const elapsedSeconds = (elapsed / 1000).toFixed(1);
    console.log(`[PROFILE RECOVERY] Time elapsed: ${elapsedSeconds}s`);
    console.log(`[PROFILE RECOVERY] Health: ${oldHealth.toFixed(1)} -> ${player.health.toFixed(1)} (+${recoveredHealth.toFixed(1)})`);
    console.log(`[PROFILE RECOVERY] Stamina: ${oldStamina.toFixed(1)} -> ${player.stamina.toFixed(1)} (+${recoveredStamina.toFixed(1)})`);

    player.lastRecoveryAt = new Date(now);
    return player;
}

// Sync health and stamina from Player model to Profile model
const syncHealthStaminaFromPlayer = async (walletId) => {
    try {
        // Find the battle player
        let player = await Player.findOne({ walletId });
        if (!player) {
            console.log(`syncHealthStaminaFromPlayer: No battle player found for ${walletId}`);
            return null;
        }

        // Apply recovery to get current health/stamina values
        applyRecovery(player);

        // Save the recovered values back to the Player model
        await player.save();
        console.log(`syncHealthStaminaFromPlayer: Applied recovery and saved Player for ${walletId}`);

        // Find or create profile
        let profile = await Profile.findOne({ walletId });
        if (!profile) {
            console.log(`syncHealthStaminaFromPlayer: No profile found for ${walletId}, creating one`);
            profile = new Profile({
                walletId: walletId,
                level: player.level || 1,
                xp: player.xp || 0,
                attack: player.attack || 20,
                defense: player.defense || 16,
                maxHealth: player.maxHealth || 100,
                health: player.health || 100,
                maxStamina: player.maxStamina || 100,
                stamina: player.stamina || 100,
                wins: player.wins || 0,
                losses: player.losses || 0,
                draws: player.draws || 0,
                totalBattles: player.totalBattles || 0,
                totalDamageDealt: player.totalDamageDealt || 0,
                totalCoins: player.totalCoins || 0,
                totalCollectionItems: player.totalCollectionItems || 0,
                equipment: {
                    avatar: null,
                    weapon: null,
                    armor: null,
                    helmet: null,
                    shield: null,
                    boots: null
                },
                collection: [],
                loginMethod: 'wallet',
                hasStarterNFTs: false
            });
        } else {
            // Update existing profile with player data
            profile.health = player.health;
            profile.maxHealth = player.maxHealth;
            profile.stamina = player.stamina;
            profile.maxStamina = player.maxStamina;
            profile.attack = player.attack;
            profile.defense = player.defense;
            profile.level = player.level;
            profile.xp = player.xp;
            profile.wins = player.wins;
            profile.losses = player.losses;
            profile.draws = player.draws;
            profile.totalBattles = player.totalBattles;
            profile.totalDamageDealt = player.totalDamageDealt;
            profile.totalCoins = player.totalCoins;
            profile.totalCollectionItems = player.totalCollectionItems;
        }

        await profile.save();
        console.log(`syncHealthStaminaFromPlayer: Synced data for ${walletId} - Health: ${profile.health}/${profile.maxHealth}, Stamina: ${profile.stamina}/${profile.maxStamina}`);

        return profile;
    } catch (error) {
        console.error(`syncHealthStaminaFromPlayer: Error syncing data for ${walletId}:`, error);
        return null;
    }
};

// Default starter NFTs for Google/email users
const STARTER_NFTS = {
    avatar: {
        assetId: 'starter_avatar_001',
        templateId: '659836',
        name: 'Soul Of The Hero',
        img: 'https://ipfs.io/ipfs/bafybeic3sa272vkbdsvtkvqwos6yd7yjjcxidw437pexmzekxr545f2asy',
        category: 'avatar',
        schema: 'starter',
        rarity: 'Legendary',
        tier: 'Bronze',
        ap: '5',
        dp: '5',
        about: 'Soul of the Hero: A mystical avatar that channels the essence of legendary heroes, empowering its wielder with the strength and will to overcome any challenge.'
    },
    weapon: {
        assetId: 'starter_weapon_001',
        templateId: '659835',
        name: 'Gold Sword',
        img: 'https://ipfs.io/ipfs/bafybeiaizwxzb7a3slgmnav3ibtmm4gbwxglf2t3jro5kkul4okdmz5zte',
        category: 'weapon',
        schema: 'starter',
        rarity: 'Epic',
        tier: 'Bronze',
        ap: '15',
        dp: '2',
        about: 'Falcon\'s Fang: A lightweight, curved blade that mimics the swift and deadly strike of a falcon in flight.'
    },
    armor: {
        assetId: 'starter_armor_001',
        templateId: '661194',
        name: 'Mythic Ranger Armor',
        img: 'https://ipfs.io/ipfs/QmQ6v8S1QmpgEfpAYwr1QHikWQHTxub1TGVnt2pNm7Jfz5',
        category: 'armor',
        schema: 'starter',
        rarity: 'Mythic',
        tier: 'Bronze',
        ap: '0',
        dp: '16',
        about: 'Weathered star-metal armor that heals you in natural terrain, honoring the fallen defender Moonleaf'
    },
    helmet: {
        assetId: 'starter_helmet_001',
        templateId: '661201',
        name: 'Arcane Ranger Helm',
        img: 'https://ipfs.io/ipfs/QmPkXFmC9EuDXAiGpLsrm7EZqqx8wL6ZZsqrNZoD5ifcJL',
        category: 'helmet',
        schema: 'starter',
        rarity: 'Arcane',
        tier: 'Bronze',
        ap: '0',
        dp: '5',
        about: 'Starlight-woven hood with antlers, granting heightened perception and the ability to communicate with creatures.'
    },
    shield: {
        assetId: 'starter_shield_001',
        templateId: '661203',
        name: 'Basic Ranger Shield',
        img: 'https://ipfs.io/ipfs/QmWrKV2T5HZYx3CAzdtNQjFrDjfmiPqqg219WcBNHaVjbm',
        category: 'shield',
        schema: 'starter',
        rarity: 'Basic',
        tier: 'Bronze',
        ap: '1',
        dp: '3',
        about: 'Vined star-metal shield that harnesses the forest\'s strength to protect and trap enemies.'
    },
    boots: {
        assetId: 'starter_boots_001',
        templateId: '661196',
        name: 'Common Trail Boots',
        img: 'https://ipfs.io/ipfs/QmebbTg5RG26AgNKVHayRGUNDeZCyaKfxCBQ3KiUjjLiHQ',
        category: 'boots',
        schema: 'starter',
        rarity: 'Common',
        tier: 'Bronze',
        ap: '0',
        dp: '3',
        about: 'Mossy star-metal boots that boost speed and stealth, letting you move through nature unseen.'
    }
};

// Function to assign starter NFTs to a profile
const assignStarterNFTs = async (profile, loginMethod, walletId) => {
    if (loginMethod === 'wallet' || profile.hasStarterNFTs) {
        return profile;
    }

    // Add starter NFTs to Player collection instead of Profile
    try {
        let player = await Player.findOne({ walletId: walletId });

        if (!player) {
            // Create new player if doesn't exist
            player = new Player({
                walletId: walletId,
                name: profile.name || 'Wanderer',
                collection: []
            });
        }

        // Add starter NFTs to Player collection
        const starterNFTs = Object.values(STARTER_NFTS).map(nft => ({
            ...nft,
            wonAt: new Date()
        }));

        // Ensure collection is an array
        if (!Array.isArray(player.collection)) {
            player.collection = [];
        }
        player.collection = [...player.collection, ...starterNFTs];
        await player.save();

        // Update profile flags
        profile.hasStarterNFTs = true;
        profile.loginMethod = loginMethod;

        console.log(`Assigned ${starterNFTs.length} starter NFTs to Player for ${loginMethod} login`);
    } catch (error) {
        console.error('Error assigning starter NFTs to Player:', error);
    }

    return profile;
};

// Fetch assets from AtomicAssets API
export const fetchUserAssets = async (req, res) => {
    try {
        const { walletId } = req.params;
        const { limit = 1000, page = 1 } = req.query;

        const response = await axios.get(`${ATOMIC_API_BASE}/assets`, {
            params: {
                collection_name: COLLECTION_NAME,
                owner: walletId,
                limit,
                page
            }
        });

        if (!response.data.success) {
            return res.status(400).json({
                success: false,
                message: 'Failed to fetch assets from AtomicAssets'
            });
        }

        // Process and categorize assets
        const assets = response.data.data.map(asset => ({
            assetId: asset.asset_id,
            walletId: asset.owner,
            name: asset.name || asset.data?.name,
            schemaName: asset.schema?.schema_name,
            rarity: asset.data?.rarity || '',
            tier: asset.data?.tier || '',
            power: parseInt(asset.data?.dp || asset.data?.ap || 0),
            ap: asset.data?.ap || '0',
            dp: asset.data?.dp || '0',
            xp: asset.data?.xp || '0',
            img: asset.data?.img ? `${IPFS_GATEWAY}${asset.data.img}` : '',
            about: asset.data?.about || '',
            templateId: asset.template?.template_id || '',
            templateMint: asset.template_mint || ''
        }));

        // Categorize by schema
        const categorized = {
            weapons: assets.filter(a => a.schemaName === 'weapon'),
            armor: assets.filter(a => a.schemaName === 'armor'),
            materials: assets.filter(a => a.schemaName === 'material'),
            rewards: assets.filter(a => a.schemaName === 'reward')
        };

        res.json({
            success: true,
            data: {
                total: assets.length,
                assets: categorized,
                raw_assets: assets
            }
        });
    } catch (error) {
        console.error('Error fetching user assets:', error.message);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch user assets',
            error: error.message
        });
    }
};

// Sync assets to database
export const syncUserAssets = async (req, res) => {
    try {
        const { walletId } = req.params;

        const response = await axios.get(`${ATOMIC_API_BASE}/assets`, {
            params: {
                collection_name: COLLECTION_NAME,
                owner: walletId,
                limit: 1000,
                page: 1
            }
        });

        if (!response.data.success) {
            return res.status(400).json({
                success: false,
                message: 'Failed to fetch assets from AtomicAssets'
            });
        }

        // Delete old assets for this user
        await Asset.deleteMany({ walletId: walletId });

        // Insert new assets
        const assetsToInsert = response.data.data.map(asset => ({
            assetId: asset.asset_id,
            walletId: asset.owner,
            name: asset.name || asset.data?.name,
            schemaName: asset.schema?.schema_name,
            rarity: asset.data?.rarity || '',
            tier: asset.data?.tier || '',
            power: parseInt(asset.data?.dp || asset.data?.ap || 0),
            ap: asset.data?.ap || '0',
            dp: asset.data?.dp || '0',
            xp: asset.data?.xp || '0',
            img: asset.data?.img ? `${IPFS_GATEWAY}${asset.data.img}` : '',
            about: asset.data?.about || '',
            templateId: asset.template?.template_id || '',
            templateMint: asset.template_mint || ''
        }));

        await Asset.insertMany(assetsToInsert);

        // Update profile last synced
        await Profile.findOneAndUpdate(
            { walletId: walletId },
            { lastSynced: new Date() },
            { upsert: true, new: true }
        );

        res.json({
            success: true,
            message: 'Assets synced successfully',
            data: {
                synced_count: assetsToInsert.length
            }
        });
    } catch (error) {
        console.error('Error syncing user assets:', error.message);
        res.status(500).json({
            success: false,
            message: 'Failed to sync user assets',
            error: error.message
        });
    }
};

// Get user profile with assets
export const getUserProfile = async (req, res) => {
    try {
        const { walletId } = req.params;

        // Validate walletId
        if (!walletId || walletId === 'undefined' || walletId === 'null') {
            return res.status(400).json({
                success: false,
                message: 'Invalid wallet ID provided'
            });
        }

        console.log('Profile Controller: Looking for walletId:', walletId);

        // Get user from authentication to determine login method
        let user = null;
        let name = null;
        try {
            user = await User.findOne({ walletId: walletId });
            name = user?.name;
        } catch (userError) {
            console.log('Profile Controller: Could not find user in auth system:', userError.message);
        }

        // Sync health and stamina from Player model first
        console.log('Profile Controller: Syncing data from Player model for walletId:', walletId);
        await syncHealthStaminaFromPlayer(walletId);

        // Get or create profile with proper error handling
        let profile = await Profile.findOne({ walletId: walletId });
        console.log('Profile Controller: Found profile for walletId:', walletId, profile ? 'YES' : 'NO');

        // Debug: Check if profile has collection field and log its type
        if (profile) {
            console.log('Profile Controller: Profile collection field check:', {
                hasCollection: profile.collection !== undefined,
                type: typeof profile.collection,
                isArray: Array.isArray(profile.collection),
                value: profile.collection
            });

            // Safety fix: Ensure collection is always an array or remove it entirely
            if (profile.collection !== undefined && !Array.isArray(profile.collection)) {
                console.log('Profile Controller: Converting non-array collection to empty array');
                profile.collection = [];
                await profile.save();
            }
        }

        if (!profile) {
            console.log('Profile Controller: Creating new profile for walletId:', walletId);
            try {
                // Determine login method - if no user found in auth system, assume wallet login
                const loginMethod = user ? (user.email ? 'email' : 'google') : 'wallet';

                profile = new Profile({
                    walletId: walletId,
                    level: 1,
                    xp: 0,
                    attack: 20,
                    defense: 16,
                    maxHealth: 100,
                    health: 100,
                    maxStamina: 100,
                    stamina: 100,
                    wins: 0,
                    losses: 0,
                    draws: 0,
                    totalBattles: 0,
                    totalDamageDealt: 0,
                    totalCoins: 0,
                    totalCollectionItems: 0,
                    equipment: {
                        avatar: null,
                        weapon: null,
                        armor: null,
                        helmet: null,
                        shield: null,
                        boots: null
                    },
                    collection: [],
                    loginMethod: loginMethod,
                    hasStarterNFTs: false
                });

                // Assign starter NFTs for Google/email users
                profile = await assignStarterNFTs(profile, loginMethod, walletId);

                await profile.save();
            } catch (createError) {
                console.error('Profile Controller: Error creating profile:', createError);
                // If creation fails due to duplicate key, try to find existing profile
                if (createError.code === 11000) {
                    profile = await Profile.findOne({ walletId: walletId });
                    if (!profile) {
                        return res.status(500).json({
                            success: false,
                            message: 'Failed to create or find profile',
                            error: createError.message
                        });
                    }
                } else {
                    throw createError;
                }
            }
        }

        const username = name || profile.name || 'Wanderer';

        // Additional safety check: Remove any problematic collection field from profile
        if (profile.collection !== undefined) {
            console.log('Profile Controller: Removing collection field from profile to prevent conflicts');
            profile.collection = undefined;
            await profile.save();
        }

        // Fetch NFTs from multiple sources
        let allAssets = [];

        // 1. Get assets from Asset collection (MongoDB stored NFTs)
        try {
            const mongoAssets = await Asset.find({ walletId: walletId });
            console.log(`Profile Controller: Found ${mongoAssets.length} assets in MongoDB for ${walletId}`);

            // Convert MongoDB assets to consistent format
            const formattedMongoAssets = mongoAssets.map(asset => ({
                assetId: asset.assetId,
                name: asset.name,
                category: asset.schemaName, // Use schemaName as category
                schema: asset.schemaName,
                rarity: asset.rarity,
                tier: asset.tier,
                ap: asset.ap || '0',
                dp: asset.dp || '0',
                power: asset.power || 0,
                img: asset.img,
                about: asset.about,
                templateId: asset.templateId,
                templateMint: asset.templateMint,
                isEquipped: asset.isEquipped,
                equippedSlot: asset.equippedSlot,
                source: 'mongodb'
            }));

            allAssets = [...allAssets, ...formattedMongoAssets];
        } catch (mongoError) {
            console.error('Profile Controller: Error fetching MongoDB assets:', mongoError);
        }

        // 2. Get assets from Player model collection
        let player = null;
        try {
            player = await Player.findOne({ walletId: walletId });

            if (player && Array.isArray(player.collection) && player.collection.length > 0) {
                console.log(`Profile Controller: Found ${player.collection.length} items in Player.collection for ${walletId}`);

                const playerCollectionAssets = player.collection.map(item => ({
                    assetId: item.assetId,
                    name: item.name,
                    category: item.category,
                    schema: item.schema,
                    rarity: item.rarity,
                    tier: item.tier,
                    ap: item.ap || '0',
                    dp: item.dp || '0',
                    power: parseInt(item.ap || item.dp || '0'),
                    img: item.img,
                    about: '',
                    templateId: item.templateId,
                    templateMint: '',
                    isEquipped: false,
                    equippedSlot: null,
                    source: 'player_collection'
                }));

                allAssets = [...allAssets, ...playerCollectionAssets];
            } else {
                console.log(`Profile Controller: No Player found or empty collection for ${walletId}`);
            }
        } catch (playerError) {
            console.error('Profile Controller: Error fetching Player collection:', playerError);
        }

        // 3. Fetch real-time wallet NFTs from AtomicAssets API
        try {
            const walletResponse = await axios.get(`${ATOMIC_API_BASE}/assets`, {
                params: {
                    collection_name: COLLECTION_NAME,
                    owner: walletId,
                    page: 1,
                    limit: 1000,
                    order: 'desc',
                    sort: 'asset_id'
                },
                timeout: 5000
            });

            if (walletResponse.data && walletResponse.data.data) {
                console.log(`Profile Controller: Found ${walletResponse.data.data.length} wallet NFTs for ${walletId}`);

                const walletAssets = walletResponse.data.data.map(asset => {
                    const templateData = asset.template?.immutable_data || {};
                    const assetData = asset.immutable_data || {};
                    const mutableData = asset.mutable_data || {};

                    return {
                        assetId: asset.asset_id,
                        name: templateData.name || assetData.name || `Asset ${asset.asset_id}`,
                        category: asset.schema?.schema_name || 'unknown',
                        schema: asset.schema?.schema_name || 'unknown',
                        rarity: templateData.rarity || assetData.rarity || 'common',
                        tier: templateData.tier || assetData.tier || '',
                        ap: templateData.ap || assetData.ap || mutableData.ap || '0',
                        dp: templateData.dp || assetData.dp || mutableData.dp || '0',
                        power: parseInt(templateData.ap || assetData.ap || mutableData.ap || '0'),
                        img: templateData.img || assetData.img || '',
                        about: templateData.about || assetData.about || '',
                        templateId: asset.template?.template_id || '',
                        templateMint: asset.template_mint || '',
                        isEquipped: false, // Wallet NFTs are not equipped by default
                        equippedSlot: null,
                        source: 'wallet'
                    };
                });

                allAssets = [...allAssets, ...walletAssets];
            }
        } catch (walletError) {
            console.error('Profile Controller: Error fetching wallet NFTs:', walletError);
        }

        // Remove duplicates (prefer MongoDB version over wallet version)
        const uniqueAssets = [];
        const seenAssetIds = new Set();

        // First add MongoDB assets (highest priority)
        allAssets.filter(asset => asset.source === 'mongodb').forEach(asset => {
            if (!seenAssetIds.has(asset.assetId)) {
                uniqueAssets.push(asset);
                seenAssetIds.add(asset.assetId);
            }
        });

        // Then add player collection assets
        allAssets.filter(asset => asset.source === 'player_collection').forEach(asset => {
            if (!seenAssetIds.has(asset.assetId)) {
                uniqueAssets.push(asset);
                seenAssetIds.add(asset.assetId);
            }
        });

        // Finally add wallet assets
        allAssets.filter(asset => asset.source === 'wallet').forEach(asset => {
            if (!seenAssetIds.has(asset.assetId)) {
                uniqueAssets.push(asset);
                seenAssetIds.add(asset.assetId);
            }
        });

        console.log(`Profile Controller: Total unique assets for ${walletId}: ${uniqueAssets.length}`);

        // Categorize all assets by equipment type
        const collectionCategorized = {
            avatars: uniqueAssets.filter(item => item && (item.category === 'avatar' || item.schema === 'avatar')),
            weapons: uniqueAssets.filter(item => item && (item.category === 'weapon' || item.schema === 'weapon')),
            armors: uniqueAssets.filter(item => item && (item.category === 'armor' || item.schema === 'armor')),
            helmets: uniqueAssets.filter(item => item && (item.category === 'helmet' || item.schema === 'helmet')),
            shields: uniqueAssets.filter(item => item && (item.category === 'shield' || item.schema === 'shield')),
            boots: uniqueAssets.filter(item => item && (item.category === 'boots' || item.schema === 'boots'))
        };

        console.log('Profile Controller: Categorized assets:', {
            avatars: collectionCategorized.avatars.length,
            weapons: collectionCategorized.weapons.length,
            armors: collectionCategorized.armors.length,
            helmets: collectionCategorized.helmets.length,
            shields: collectionCategorized.shields.length,
            boots: collectionCategorized.boots.length
        });

        // Return properly structured response
        const responseData = {
            success: true,
            data: {
                profile: {
                    username: username,
                    name: name,
                    level: profile.level || 1,
                    currentXp: Math.max(0, (profile.xp || 0) - ((profile.level || 1) - 1) * XP_PER_LEVEL),
                    nextLevelXp: getXPForNextLevel(profile.level || 1),
                    walletId: profile.walletId,
                    exp: profile.xp || 0,
                    health: profile.health || 100,
                    maxHealth: profile.maxHealth || 100,
                    stamina: profile.stamina || 100,
                    maxStamina: profile.maxStamina || 100
                },
                combatStats: {
                    attack: profile.attack || 20,
                    defense: profile.defense || 16,
                    speed: 0,
                    luck: 0,
                    matches: profile.totalBattles || 0
                },
                performance: {
                    wins: profile.wins || 0,
                    losses: profile.losses || 0,
                    best_victory_damage: profile.totalDamageDealt || 0
                },
                inventory: collectionCategorized,
                equipped: {
                    avatar: (player && player.equipment && player.equipment.avatar) || null,
                    weapon: (player && player.equipment && player.equipment.weapon) || null,
                    armor: (player && player.equipment && player.equipment.armor) || null,
                    helmet: (player && player.equipment && player.equipment.helmet) || null,
                    shield: (player && player.equipment && player.equipment.shield) || null,
                    boots: (player && player.equipment && player.equipment.boots) || null
                },
                lastSynced: profile.lastRecoveryAt || profile.createdAt || new Date()
            }
        };

        console.log('Profile Controller: Sending response for walletId:', walletId);
        res.json(responseData);

    } catch (error) {
        console.error('Profile Controller: Error getting user profile:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get user profile',
            error: error.message
        });
    }
};

// Equip an asset
export const equipAsset = async (req, res) => {
    try {
        const { walletId, assetId } = req.params;
        const { slot } = req.body;

        if (!['avatar', 'weapon', 'armor', 'helmet', 'shield', 'boots'].includes(slot)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid equipment slot'
            });
        }

        // Unequip current item in slot
        await Asset.updateMany(
            { walletId: walletId, equippedSlot: slot },
            { isEquipped: false, equippedSlot: null }
        );

        // Equip new item
        const asset = await Asset.findOneAndUpdate(
            { assetId: assetId, walletId: walletId },
            { isEquipped: true, equippedSlot: slot },
            { new: true }
        );

        if (!asset) {
            return res.status(404).json({
                success: false,
                message: 'Asset not found'
            });
        }

        res.json({
            success: true,
            message: 'Asset equipped successfully',
            data: asset
        });
    } catch (error) {
        console.error('Error equipping asset:', error.message);
        res.status(500).json({
            success: false,
            message: 'Failed to equip asset',
            error: error.message
        });
    }
};

// Unequip an asset
export const unequipAsset = async (req, res) => {
    try {
        const { walletId, assetId } = req.params;

        const asset = await Asset.findOneAndUpdate(
            { assetId: assetId, walletId: walletId },
            { isEquipped: false, equippedSlot: null },
            { new: true }
        );

        if (!asset) {
            return res.status(404).json({
                success: false,
                message: 'Asset not found'
            });
        }

        res.json({
            success: true,
            message: 'Asset unequipped successfully',
            data: asset
        });
    } catch (error) {
        console.error('Error unequipping asset:', error.message);
        res.status(500).json({
            success: false,
            message: 'Failed to unequip asset',
            error: error.message
        });
    }
};



// Simulate battle effects (for demonstration)
export const simulateBattleEffects = async (req, res) => {
    try {
        const { walletId } = req.params;

        // Validate walletId
        if (!walletId || walletId === 'undefined' || walletId === 'null') {
            return res.status(400).json({
                success: false,
                message: 'Invalid wallet ID provided'
            });
        }

        // Find or create player (source of truth)
        let player = await Player.findOne({ walletId: walletId });
        if (!player) {
            console.log(`simulateBattleEffects: Creating new player for ${walletId}`);
            player = new Player({
                walletId: walletId,
                health: 100,
                maxHealth: 100,
                stamina: 100,
                maxStamina: 100
            });
            await player.save();
        }

        // Simulate random battle effects
        const healthChange = Math.floor(Math.random() * 21) - 10; // -10 to +10
        const staminaChange = Math.floor(Math.random() * 21) - 10; // -10 to +10

        const newHealth = Math.round(Math.max(0, Math.min(player.maxHealth, player.health + healthChange)));
        const newStamina = Math.round(Math.max(0, Math.min(player.maxStamina, player.stamina + staminaChange)));

        // Update player model first (source of truth)
        player.health = newHealth;
        player.stamina = newStamina;
        player.lastRecoveryAt = new Date(); // Reset recovery timer
        await player.save();

        // Sync to profile model
        await syncHealthStaminaFromPlayer(walletId);

        console.log(`simulateBattleEffects: Updated ${walletId} - Health: ${healthChange > 0 ? '+' : ''}${healthChange} (${newHealth}/${player.maxHealth}), Stamina: ${staminaChange > 0 ? '+' : ''}${staminaChange} (${newStamina}/${player.maxStamina})`);

        res.json({
            success: true,
            message: 'Battle effects simulated',
            data: {
                healthChange,
                staminaChange,
                health: player.health,
                maxHealth: player.maxHealth,
                stamina: player.stamina,
                maxStamina: player.maxStamina
            }
        });

    } catch (error) {
        console.error('Error simulating battle effects:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to simulate battle effects',
            error: error.message
        });
    }
};

// Update health and stamina (updates both Player and Profile models)
export const updateHealthStamina = async (req, res) => {
    try {
        const { walletId } = req.params;
        const { health, stamina, maxHealth, maxStamina } = req.body;

        // Validate walletId
        if (!walletId || walletId === 'undefined' || walletId === 'null') {
            return res.status(400).json({
                success: false,
                message: 'Invalid wallet ID provided'
            });
        }

        // Prepare update data (round to whole numbers)
        const updateData = {};
        if (typeof health === 'number') updateData.health = Math.round(Math.max(0, health));
        if (typeof stamina === 'number') updateData.stamina = Math.round(Math.max(0, stamina));
        if (typeof maxHealth === 'number') updateData.maxHealth = Math.round(Math.max(1, maxHealth));
        if (typeof maxStamina === 'number') updateData.maxStamina = Math.round(Math.max(1, maxStamina));

        // Update Player model first (source of truth)
        const player = await Player.findOneAndUpdate(
            { walletId: walletId },
            updateData,
            { new: true, upsert: false }
        );

        if (!player) {
            console.log(`updateHealthStamina: No battle player found for ${walletId}, creating one`);
            // Create player if it doesn't exist
            const newPlayer = new Player({
                walletId: walletId,
                health: updateData.health || 100,
                maxHealth: updateData.maxHealth || 100,
                stamina: updateData.stamina || 100,
                maxStamina: updateData.maxStamina || 100
            });
            await newPlayer.save();
        }

        // Update Profile model to match Player model
        const profile = await Profile.findOneAndUpdate(
            { walletId: walletId },
            updateData,
            { new: true, upsert: false }
        );

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: 'Profile not found'
            });
        }

        console.log(`updateHealthStamina: Updated both Player and Profile for ${walletId} - Health: ${profile.health}/${profile.maxHealth}, Stamina: ${profile.stamina}/${profile.maxStamina}`);

        res.json({
            success: true,
            message: 'Health and stamina updated successfully',
            data: {
                health: profile.health,
                maxHealth: profile.maxHealth,
                stamina: profile.stamina,
                maxStamina: profile.maxStamina
            }
        });

    } catch (error) {
        console.error('Error updating health and stamina:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update health and stamina',
            error: error.message
        });
    }
};

// Create profile with specific login method
export const createProfileWithLoginMethod = async (req, res) => {
    try {
        const { walletId } = req.params;
        const { loginMethod = 'wallet' } = req.body;

        // Validate inputs
        if (!walletId || walletId === 'undefined' || walletId === 'null') {
            return res.status(400).json({
                success: false,
                message: 'Invalid wallet ID provided'
            });
        }

        if (!['wallet', 'google', 'email'].includes(loginMethod)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid login method. Must be wallet, google, or email'
            });
        }

        // Check if profile already exists
        let profile = await Profile.findOne({ walletId: walletId });
        if (profile) {
            // If profile exists but doesn't have starter NFTs and is not wallet login, assign them
            if (!profile.hasStarterNFTs && loginMethod !== 'wallet') {
                profile = await assignStarterNFTs(profile, loginMethod, walletId);
                await profile.save();
                console.log(`Added starter NFTs to existing profile for ${loginMethod} login`);
            }

            return res.json({
                success: true,
                message: 'Profile already exists',
                data: profile
            });
        }

        // Create new profile
        profile = new Profile({
            walletId: walletId,
            level: 1,
            xp: 0,
            attack: 20,
            defense: 16,
            maxHealth: 100,
            health: 100,
            maxStamina: 100,
            stamina: 100,
            wins: 0,
            losses: 0,
            draws: 0,
            totalBattles: 0,
            totalDamageDealt: 0,
            totalCoins: 0,
            totalCollectionItems: 0,
            equipment: {
                avatar: null,
                weapon: null,
                armor: null,
                helmet: null,
                shield: null,
                boots: null
            },
            collection: [],
            loginMethod: loginMethod,
            hasStarterNFTs: false
        });

        // Assign starter NFTs for Google/email users
        profile = await assignStarterNFTs(profile, loginMethod, walletId);

        await profile.save();

        res.json({
            success: true,
            message: 'Profile created successfully',
            data: profile
        });

    } catch (error) {
        console.error('Error creating profile with login method:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create profile',
            error: error.message
        });
    }
};
