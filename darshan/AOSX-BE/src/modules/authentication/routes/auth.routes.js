import express from 'express';
import { register, login, googleAuth, verifyToken, connectWallet, disconnectWallet, updateUserStatus, getUsersByStatus, getAllUsers, updateUser } from '../controllers/auth.controller.js';

const router = express.Router();

// Register with email/password
router.post('/auth/register', register);

// Login with email/password
router.post('/auth/login', login);

// Google authentication
router.post('/auth/google', googleAuth);

// Verify token
router.get('/auth/verify', verifyToken);

// Connect wallet
router.post('/auth/wallet/connect', connectWallet);

// Disconnect wallet
router.post('/auth/wallet/disconnect', disconnectWallet);

// Admin routes for user management
router.put('/auth/admin/user/:userId/status', updateUserStatus);
router.put('/auth/admin/user/:userId', updateUser);
router.get('/auth/admin/users/status/:status', getUsersByStatus);
router.get('/auth/admin/users', getAllUsers);

export default router;
