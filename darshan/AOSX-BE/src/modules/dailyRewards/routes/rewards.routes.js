import express from 'express';
import { 
  getRewards, 
  claimReward, 
  upgradeToPremium,
  getRewardsStats,
  getRecentClaims,
  getMasterRewards,
  getNFTDistribution
} from '../controllers/rewards.controller.js';

const router = express.Router();

// Dashboard endpoints (must come before parameterized routes)
router.get('/rewards/stats', getRewardsStats);
router.get('/rewards/claims/recent', getRecentClaims);
router.get('/rewards/master', getMasterRewards);
router.get('/rewards/nft-distribution', getNFTDistribution);

// User endpoints (parameterized routes come last)
router.get('/rewards/:walletId', getRewards);
router.post('/rewards/claim', claimReward);
router.post('/rewards/upgrade', upgradeToPremium);

export default router;
