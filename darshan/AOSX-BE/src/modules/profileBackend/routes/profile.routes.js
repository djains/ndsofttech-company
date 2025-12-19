import express from 'express';
import {
    fetchUserAssets,
    syncUserAssets,
    getUserProfile,
    equipAsset,
    unequipAsset,
    createProfileWithLoginMethod,
    updateHealthStamina,
    simulateBattleEffects
} from '../controllers/profile.controller.js';

const router = express.Router();

// Get user assets from AtomicAssets API (real-time)
router.get('/assets/:walletId', fetchUserAssets);

// Sync user assets to database
router.post('/assets/:walletId/sync', syncUserAssets);

// Get user profile with assets from database
router.get('/:walletId', getUserProfile);

// Create profile with specific login method
router.post('/:walletId/create', createProfileWithLoginMethod);

// Equip an asset
router.put('/assets/:walletId/:assetId/equip', equipAsset);

// Unequip an asset
router.put('/assets/:walletId/:assetId/unequip', unequipAsset);

// Update health and stamina
router.put('/:walletId/health-stamina', updateHealthStamina);

// Simulate battle effects (for demonstration)
router.post('/:walletId/simulate-battle', simulateBattleEffects);

export default router;
