import { fetchRewardPool } from './nftUtils.js';
import { getXPForNextLevel } from './levelingUtils.js';

// Cache for reward pool to avoid repeated API calls
let rewardPoolCache = null;
let lastFetchTime = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Get reward pool with caching
const getRewardPool = async () => {
    const now = Date.now();
    if (rewardPoolCache && (now - lastFetchTime) < CACHE_DURATION) {
        return rewardPoolCache;
    }

    rewardPoolCache = await fetchRewardPool('agesofswords');
    lastFetchTime = now;
    return rewardPoolCache;
};

// Get random NFT from category
const getRandomNFTFromCategory = (pool, category) => {
    const categoryItems = pool.filter(item => item.category === category);
    if (categoryItems.length === 0) return null;

    const randomIndex = Math.floor(Math.random() * categoryItems.length);
    return categoryItems[randomIndex];
};

// Generate default equipment from NFT pool
// Each user gets unique random NFTs that are stored in their MongoDB collection
export const generateDefaultEquipment = async () => {
    try {
        const pool = await getRewardPool();

        console.log(`[DEFAULT EQUIPMENT] Fetched ${pool?.length || 0} NFTs from reward pool`);

        if (!pool || pool.length === 0) {
            console.log('[DEFAULT EQUIPMENT] No NFTs in reward pool, using fallback equipment');
            return getFallbackEquipment();
        }

        const avatar = getRandomNFTFromCategory(pool, 'avatar');
        const weapon = getRandomNFTFromCategory(pool, 'weapon');
        const armor = getRandomNFTFromCategory(pool, 'armor');
        const helmet = getRandomNFTFromCategory(pool, 'helmet');
        const shield = getRandomNFTFromCategory(pool, 'shield');
        const boots = getRandomNFTFromCategory(pool, 'boots');

        console.log('[DEFAULT EQUIPMENT] Generated unique equipment for new user:', {
            avatar: avatar?.name || 'fallback',
            weapon: weapon?.name || 'fallback',
            armor: armor?.name || 'fallback',
            helmet: helmet?.name || 'fallback',
            shield: shield?.name || 'fallback',
            boots: boots?.name || 'fallback'
        });

        // Generate unique assetIds using timestamp and random number
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 10000);

        return {
            avatar: avatar ? {
                assetId: `starter_avatar_${timestamp}_${random}`,
                templateId: avatar.templateId,
                name: avatar.name,
                img: avatar.img,
                rarity: avatar.rarity || "Common",
                tier: avatar.tier || "Bronze",
                ap: avatar.ap || "2",
                dp: avatar.dp || "2"
            } : getFallbackEquipment().avatar,

            weapon: weapon ? {
                assetId: `starter_weapon_${timestamp}_${random + 1}`,
                templateId: weapon.templateId,
                name: weapon.name,
                img: weapon.img,
                rarity: weapon.rarity || "Common",
                tier: weapon.tier || "Bronze",
                ap: weapon.ap || "3",
                dp: weapon.dp || "0"
            } : getFallbackEquipment().weapon,

            armor: armor ? {
                assetId: `starter_armor_${timestamp}_${random + 2}`,
                templateId: armor.templateId,
                name: armor.name,
                img: armor.img,
                rarity: armor.rarity || "Common",
                tier: armor.tier || "Bronze",
                ap: armor.ap || "0",
                dp: armor.dp || "4"
            } : getFallbackEquipment().armor,

            helmet: helmet ? {
                assetId: `starter_helmet_${timestamp}_${random + 3}`,
                templateId: helmet.templateId,
                name: helmet.name,
                img: helmet.img,
                rarity: helmet.rarity || "Common",
                tier: helmet.tier || "Bronze",
                ap: helmet.ap || "0",
                dp: helmet.dp || "2"
            } : getFallbackEquipment().helmet,

            shield: shield ? {
                assetId: `starter_shield_${timestamp}_${random + 4}`,
                templateId: shield.templateId,
                name: shield.name,
                img: shield.img,
                rarity: shield.rarity || "Common",
                tier: helmet.tier || "Bronze",
                ap: shield.ap || "0",
                dp: shield.dp || "3"
            } : getFallbackEquipment().shield,

            boots: boots ? {
                assetId: `starter_boots_${timestamp}_${random + 5}`,
                templateId: boots.templateId,
                name: boots.name,
                img: boots.img,
                rarity: boots.rarity || "Common",
                tier: boots.tier || "Bronze",
                ap: boots.ap || "0",
                dp: boots.dp || "1"
            } : getFallbackEquipment().boots
        };
    } catch (error) {
        console.error('Error generating default equipment:', error);
        return getFallbackEquipment();
    }
};

// Fallback equipment using actual NFT data
const getFallbackEquipment = () => ({
    avatar: {
        assetId: "1099603732626",
        name: "Soul Of The Hero",
        img: "https://ipfs.io/ipfs/bafybeic3sa272vkbdsvtkvqwos6yd7yjjcxidw437pexmzekxr545f2asy",
        rarity: "Common",
        tier: "Bronze",
        ap: "2",
        dp: "2"
    },
    weapon: {
        assetId: "1099599348677",
        name: "Gold Sword",
        img: "https://ipfs.io/ipfs/bafybeiaizwxzb7a3slgmnav3ibtmm4gbwxglf2t3jro5kkul4okdmz5zte",
        rarity: "Common",
        tier: "Bronze",
        ap: "3",
        dp: "0"
    },
    armor: {
        assetId: "1099603746201",
        name: "Mythic Ranger Armor",
        img: "https://ipfs.io/ipfs/QmQ6v8S1QmpgEfpAYwr1QHikWQHTxub1TGVnt2pNm7Jfz5",
        rarity: "Mythic",
        tier: "Bronze",
        ap: "0",
        dp: "16"
    },
    helmet: {
        assetId: "1099603732628",
        name: "Arcane Ranger Helm",
        img: "https://ipfs.io/ipfs/QmPkXFmC9EuDXAiGpLsrm7EZqqx8wL6ZZsqrNZoD5ifcJL",
        rarity: "Arcane",
        tier: "Bronze",
        ap: "0",
        dp: "5"
    },
    shield: {
        assetId: "1099603732630",
        name: "Basic Ranger Shield",
        img: "https://ipfs.io/ipfs/QmWrKV2T5HZYx3CAzdtNQjFrDjfmiPqqg219WcBNHaVjbm",
        rarity: "Basic",
        tier: "Bronze",
        ap: "1",
        dp: "3"
    },
    boots: {
        assetId: "1099603732627",
        name: "Common Trail Boots",
        img: "https://ipfs.io/ipfs/QmebbTg5RG26AgNKVHayRGUNDeZCyaKfxCBQ3KiUjjLiHQ",
        rarity: "Common",
        tier: "Bronze",
        ap: "0",
        dp: "3"
    }
});

// For backward compatibility - export static version
export const DEFAULT_EQUIPMENT = getFallbackEquipment();

// Calculate base stats from XP level
export const calculateBaseStatsFromXP = (xp) => {
    const level = Math.floor(xp / 100) + 1; // Every 100 XP = 1 level

    // Base stats at level 1
    const baseAttack = 20;
    const baseDefense = 15;

    // Each level adds +2 attack and +2 defense
    const attackBonus = (level - 1) * 2;
    const defenseBonus = (level - 1) * 2;

    return {
        level,
        baseAttack: baseAttack + attackBonus,
        baseDefense: baseDefense + defenseBonus
    };
};

// Calculate total stats from equipment
export const calculateEquipmentStats = (equipment, playerXP = 0) => {
    let totalAP = 0;
    let totalDP = 0;

    // Sum up equipment stats
    Object.values(equipment).forEach(item => {
        if (item) {
            totalAP += parseInt(item.ap || 1);
            totalDP += parseInt(item.dp || 1);
        }
    });

    // Calculate base stats from player XP
    const baseStats = calculateBaseStatsFromXP(playerXP);

    // Total stats = Base stats (from XP level) + Equipment bonuses
    return {
        level: baseStats.level,
        baseAttack: baseStats.baseAttack,
        baseDefense: baseStats.baseDefense,
        equipmentAP: totalAP,
        equipmentDP: totalDP,
        totalAttack: baseStats.baseAttack + totalAP,
        totalDefense: baseStats.baseDefense + totalDP,
        // Legacy fields for backward compatibility
        attack: baseStats.baseAttack + totalAP,
        defense: baseStats.baseDefense + totalDP
    };
};

// Calculate stats breakdown for display
export const getStatsBreakdown = (equipment, playerXP = 0) => {
    const stats = calculateEquipmentStats(equipment, playerXP);

    return {
        level: stats.level,
        xp: playerXP,
        nextLevelXP: getXPForNextLevel(stats.level),
        attack: {
            base: stats.baseAttack,
            equipment: stats.equipmentAP,
            total: stats.totalAttack
        },
        defense: {
            base: stats.baseDefense,
            equipment: stats.equipmentDP,
            total: stats.totalDefense
        }
    };
};

// Generate random reward NFT from available pool
export const generateRandomReward = (nftPool) => {
    if (!nftPool || nftPool.length === 0) {
        return null;
    }

    const randomIndex = Math.floor(Math.random() * nftPool.length);
    return nftPool[randomIndex];
};

// Calculate coins reward based on bot level and rarity
export const calculateCoinsReward = (botLevel, botRarity) => {
    const baseReward = 10;
    const levelMultiplier = botLevel;

    const rarityMultipliers = {
        common: 1,
        uncommon: 1.5,
        rare: 2,
        epic: 3
    };

    const multiplier = rarityMultipliers[botRarity] || 1;
    return Math.floor(baseReward * levelMultiplier * multiplier);
};
