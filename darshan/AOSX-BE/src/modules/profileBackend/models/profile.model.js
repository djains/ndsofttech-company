import mongoose from 'mongoose';

const assetSchema = new mongoose.Schema({
    assetId: {
        type: String,
        required: true,
        unique: true
    },
    walletId: {
        type: String,
        required: true,
        index: true
    },
    name: {
        type: String,
        required: true
    },
    schemaName: {
        type: String,
        required: true
    },
    rarity: {
        type: String,
        default: ''
    },
    tier: {
        type: String,
        default: ''
    },
    power: {
        type: Number,
        default: 0
    },
    ap: {
        type: String,
        default: '0'
    },
    dp: {
        type: String,
        default: '0'
    },
    xp: {
        type: String,
        default: '0'
    },
    img: {
        type: String,
        default: ''
    },
    about: {
        type: String,
        default: ''
    },
    templateId: {
        type: String,
        default: ''
    },
    templateMint: {
        type: String,
        default: ''
    },
    isEquipped: {
        type: Boolean,
        default: false
    },
    equippedSlot: {
        type: String,
        enum: ['avatar', 'weapon', 'armor', 'helmet', 'shield', 'boots', null],
        default: null
    }
}, {
    timestamps: true
});

assetSchema.index({ walletId: 1, assetId: 1 });

// Equipment item schema - matches your example data structure
const EquipmentItemSchema = new mongoose.Schema({
    assetId: { type: String },
    name: { type: String },
    img: { type: String },
    rarity: { type: String },
    tier: { type: String },
    ap: { type: String, default: "0" },
    dp: { type: String, default: "0" },
}, { _id: false });

// Collection item schema - matches your example data structure
const CollectionItemSchema = new mongoose.Schema({
    assetId: { type: String },
    templateId: { type: String },
    name: { type: String },
    img: { type: String },
    category: { type: String },
    schema: { type: String },
    rarity: { type: String },
    tier: { type: String },
    ap: { type: String, default: "0" },
    dp: { type: String, default: "0" },
    wonAt: { type: Date, default: Date.now },
}, { _id: false });

const profileSchema = new mongoose.Schema({
    // Basic profile info
    walletId: {
        type: String,
        required: true,
        unique: true,
        index: true,
        sparse: true // This prevents null values from causing duplicate key errors
    },

    // Battle stats - direct fields as in your example
    maxHealth: { type: Number, default: 100 },
    health: { type: Number, default: 100 },
    maxStamina: { type: Number, default: 100 },
    stamina: { type: Number, default: 100 },
    attack: { type: Number, default: 20 },
    defense: { type: Number, default: 16 }, // Updated to match your example

    // Equipment - nested object structure as in your example
    equipment: {
        avatar: { type: EquipmentItemSchema, default: null },
        weapon: { type: EquipmentItemSchema, default: null },
        armor: { type: EquipmentItemSchema, default: null },
        helmet: { type: EquipmentItemSchema, default: null },
        shield: { type: EquipmentItemSchema, default: null },
        boots: { type: EquipmentItemSchema, default: null },
    },

    // Battle statistics - direct fields as in your example
    wins: { type: Number, default: 0 },
    losses: { type: Number, default: 0 },
    draws: { type: Number, default: 0 },
    totalBattles: { type: Number, default: 0 },
    totalDamageDealt: { type: Number, default: 0 },
    totalCoins: { type: Number, default: 0 },
    totalCollectionItems: { type: Number, default: 0 },

    // Experience and leveling - direct fields as in your example
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },

    // Collection array - matches your example structure
    collection: [CollectionItemSchema],

    // Timestamps - as in your example
    weeklyStatsResetAt: { type: Date, default: Date.now },
    lastRecoveryAt: { type: Date, default: Date.now },
    lastBattleAt: { type: Date },

    // Additional fields
    img: { type: String }, // Profile image
    loginMethod: {
        type: String,
        enum: ['wallet', 'google', 'email'],
        default: 'wallet'
    },
    hasStarterNFTs: {
        type: Boolean,
        default: false
    },
}, {
    timestamps: true, // This adds createdAt and updatedAt
    suppressReservedKeysWarning: true
});

export default mongoose.model('Asset', assetSchema);
export const Profile = mongoose.model('Profile', profileSchema);
