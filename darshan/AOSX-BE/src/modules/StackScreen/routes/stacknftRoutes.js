import express from 'express';
import { getStackNfts, stakeNft, getStakedNfts } from '../controllers/Stacknft.controller.js';

const router = express.Router();

router.get('/stacknft', getStackNfts);
router.put('/stacknft/stake/:asset_id', stakeNft);
router.get('/stacknft/staked', getStakedNfts);

export default router;
