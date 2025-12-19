import RewardsMaster from '../models/master.model.js';
import RewardClaim from '../models/claim.model.js';
import RewardUser from '../models/rewardUser.model.js';
import RewardNFT from '../models/rewardNft.model.js';
import User from '../../authentication/models/User.model.js';
import { getCurrentDayForUser, calculateCycleIndex, determineStatus } from '../../../utils/reward.utils.js';

// Helper function to get random NFT from database
const getRandomNFT = async () => {
  try {
    const count = await RewardNFT.countDocuments();
    if (count === 0) return null;

    const random = Math.floor(Math.random() * count);
    const randomNFT = await RewardNFT.findOne().skip(random);
    return randomNFT;
  } catch (error) {
    console.error('Error getting random NFT:', error);
    return null;
  }
};

export const getRewards = async (req, res) => {
  try {
    const { walletId } = req.params;

    // Handle users without wallet connection
    if (!walletId) {
      return res.status(200).json({
        walletId: 'no-wallet',
        isSubscribed: false,
        currentDay: 1,
        days: Array.from({ length: 7 }, (_, i) => ({
          day: i + 1,
          free: {
            tokenAmount: 100 + (i * 50), // Show actual rewards
            nftImage1: '',
            nftImage2: '',
            status: 'locked'
          },
          premium: {
            tokenAmount: 200 + (i * 100), // Show actual premium rewards
            nftImage1: '',
            nftImage2: '',
            status: 'locked'
          }
        }))
      });
    }

    // Parallel queries for better performance
    const [user, allRewards, totalClaims] = await Promise.all([
      RewardUser.findOne({ walletId }),
      RewardsMaster.find().sort({ sortOrder: 1 }).lean(),
      RewardClaim.countDocuments({ walletId })
    ]);

    // Create user if doesn't exist (handle duplicate key error gracefully)
    let currentUser = user;
    if (!currentUser) {
      try {
        currentUser = await RewardUser.create({ walletId, isSubscribed: false });
      } catch (createError) {
        // If duplicate key error, try to find the user again (race condition)
        if (createError.code === 11000) {
          currentUser = await RewardUser.findOne({ walletId });
          if (!currentUser) {
            // If still not found, return error
            throw new Error('Unable to create or find user');
          }
        } else {
          throw createError;
        }
      }
    }

    // Calculate cycle index
    const cycleIndex = Math.floor(totalClaims / 14);

    // Get claims for current cycle
    let claims = await RewardClaim.find({
      walletId,
      cycleResetIndex: cycleIndex
    }).lean();

    // Get today's date (start of day in UTC)
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    // Check if a day was missed - reset cycle if needed
    if (claims.length > 0) {
      // Get the most recent claim for each reward type
      const freeClaims = claims.filter(c => c.rewardType === 'free').sort((a, b) => new Date(b.claimedAt) - new Date(a.claimedAt));
      const premiumClaims = claims.filter(c => c.rewardType === 'pass').sort((a, b) => new Date(b.claimedAt) - new Date(a.claimedAt));

      let shouldResetFree = false;
      let shouldResetPremium = false;

      // Check if free rewards missed a day
      if (freeClaims.length > 0) {
        const lastFreeClaim = new Date(freeClaims[0].claimedAt);
        lastFreeClaim.setUTCHours(0, 0, 0, 0);
        const daysSinceLastFreeClaim = Math.floor((today.getTime() - lastFreeClaim.getTime()) / (1000 * 60 * 60 * 24));

        // If more than 1 day has passed since last claim, reset
        if (daysSinceLastFreeClaim > 1) {
          shouldResetFree = true;
        }
      }

      // Check if premium rewards missed a day
      if (premiumClaims.length > 0) {
        const lastPremiumClaim = new Date(premiumClaims[0].claimedAt);
        lastPremiumClaim.setUTCHours(0, 0, 0, 0);
        const daysSinceLastPremiumClaim = Math.floor((today.getTime() - lastPremiumClaim.getTime()) / (1000 * 60 * 60 * 24));

        // If more than 1 day has passed since last claim, reset
        if (daysSinceLastPremiumClaim > 1) {
          shouldResetPremium = true;
        }
      }

      // Reset claims if a day was missed
      if (shouldResetFree || shouldResetPremium) {
        // Delete old claims for the types that need reset
        if (shouldResetFree) {
          await RewardClaim.deleteMany({
            walletId,
            rewardType: 'free',
            cycleResetIndex: cycleIndex
          });
        }
        if (shouldResetPremium) {
          await RewardClaim.deleteMany({
            walletId,
            rewardType: 'pass',
            cycleResetIndex: cycleIndex
          });
        }

        // Reload claims after reset
        claims = await RewardClaim.find({
          walletId,
          cycleResetIndex: cycleIndex
        }).lean();
      }
    }

    // Find today's claims (within last 24 hours)
    const todaysClaims = claims.filter(claim => {
      const claimDate = new Date(claim.claimedAt);
      claimDate.setUTCHours(0, 0, 0, 0);
      return claimDate.getTime() === today.getTime();
    });

    // Determine current available day based on claims
    const freeClaimsCount = claims.filter(c => c.rewardType === 'free').length;
    const premiumClaimsCount = claims.filter(c => c.rewardType === 'pass').length;

    const currentFreeDay = freeClaimsCount >= 7 ? 1 : freeClaimsCount + 1;
    const currentPremiumDay = premiumClaimsCount >= 7 ? 1 : premiumClaimsCount + 1;

    // Build response
    const days = [];
    for (let day = 1; day <= 7; day++) {
      const freeReward = allRewards.find(r => r.day === day && r.rewardType === 'free');
      const premiumReward = allRewards.find(r => r.day === day && r.rewardType === 'pass');

      const freeClaim = claims.find(c => c.day === day && c.rewardType === 'free');
      const premiumClaim = claims.find(c => c.day === day && c.rewardType === 'pass');

      // Check if claimed today
      const freeClaimedToday = todaysClaims.some(c => c.rewardType === 'free');
      const premiumClaimedToday = todaysClaims.some(c => c.rewardType === 'pass');

      days.push({
        day,
        free: {
          tokenAmount: freeReward?.tokenAmount || 0,
          nftImage1: '', // Deprecated - kept for backward compatibility
          nftImage2: '', // Deprecated - kept for backward compatibility
          status: determineStatus(day, currentFreeDay, !!freeClaim, currentUser.isSubscribed, 'free', freeClaimedToday)
        },
        premium: {
          tokenAmount: premiumReward?.tokenAmount || 0,
          nftImage1: '', // Deprecated - kept for backward compatibility
          nftImage2: '', // Deprecated - kept for backward compatibility
          status: determineStatus(day, currentPremiumDay, !!premiumClaim, currentUser.isSubscribed, 'pass', premiumClaimedToday)
        }
      });
    }

    res.json({
      walletId,
      isSubscribed: currentUser.isSubscribed,
      currentDay: currentFreeDay,
      days
    });
  } catch (error) {
    console.error('Error fetching rewards:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

export const claimReward = async (req, res) => {
  try {
    const { walletId, day, rewardType } = req.body;

    // Validate walletId is provided and connected
    if (!walletId || typeof walletId !== 'string' || walletId.trim() === '') {
      return res.status(400).json({ success: false, message: 'Wallet address is required. Please connect your wallet.' });
    }

    // Prevent users without wallet from claiming
    if (walletId === 'no-wallet') {
      return res.status(401).json({ success: false, message: 'Please connect your wallet to claim rewards.' });
    }

    if (!day || !rewardType) {
      return res.status(400).json({ success: false, message: 'Missing required information. Please try again.' });
    }

    if (!['free', 'pass'].includes(rewardType)) {
      return res.status(400).json({ success: false, message: 'Invalid reward type.' });
    }

    // Auto-create user if doesn't exist (no error, just create)
    let user = await RewardUser.findOne({ walletId });
    if (!user) {
      console.log(`🆕 [CLAIM] Auto-creating user for wallet: ${walletId}`);
      user = await RewardUser.create({
        walletId,
        isSubscribed: false,
        createdAt: new Date(),
      });
      console.log(`✅ [CLAIM] User auto-created successfully`);
    }

    // Check premium subscription for pass rewards
    if (rewardType === 'pass' && !user.isSubscribed) {
      return res.status(403).json({ success: false, message: 'Premium subscription required. Please upgrade to claim premium rewards.' });
    }

    const cycleIndex = await calculateCycleIndex(walletId);

    // Check if already claimed this specific reward
    const existingClaim = await RewardClaim.findOne({
      walletId,
      day,
      rewardType,
      cycleResetIndex: cycleIndex
    });

    if (existingClaim) {
      return res.status(400).json({ success: false, message: 'You have already claimed this reward.' });
    }

    // Check if claimed same reward type today (24-hour restriction)
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayClaim = await RewardClaim.findOne({
      walletId,
      rewardType,
      cycleResetIndex: cycleIndex,
      claimedAt: {
        $gte: today,
        $lt: tomorrow
      }
    });

    if (todayClaim) {
      const rewardTypeName = rewardType === 'free' ? 'free' : 'premium';
      return res.status(400).json({
        success: false,
        message: `You have already claimed a ${rewardTypeName} reward today. Come back tomorrow!`
      });
    }

    // Validate day is correct for this reward type
    let claims = await RewardClaim.find({
      walletId,
      rewardType,
      cycleResetIndex: cycleIndex
    }).lean();

    // Check if a day was missed - reset if needed
    if (claims.length > 0) {
      const lastClaim = claims.sort((a, b) => new Date(b.claimedAt) - new Date(a.claimedAt))[0];
      const lastClaimDate = new Date(lastClaim.claimedAt);
      lastClaimDate.setUTCHours(0, 0, 0, 0);

      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);

      const daysSinceLastClaim = Math.floor((today.getTime() - lastClaimDate.getTime()) / (1000 * 60 * 60 * 24));

      // If more than 1 day has passed since last claim, reset
      if (daysSinceLastClaim > 1) {
        await RewardClaim.deleteMany({
          walletId,
          rewardType,
          cycleResetIndex: cycleIndex
        });

        // Reload claims after reset
        claims = [];
      }
    }

    const expectedDay = claims.length >= 7 ? 1 : claims.length + 1;
    if (day !== expectedDay) {
      const rewardTypeName = rewardType === 'free' ? 'free' : 'premium';
      return res.status(400).json({
        success: false,
        message: `Please claim Day ${expectedDay} ${rewardTypeName} reward first.`
      });
    }

    const reward = await RewardsMaster.findOne({ day, rewardType });
    if (!reward) {
      return res.status(404).json({ success: false, message: 'Reward not found. Please contact support.' });
    }

    console.log(`🎁 [CLAIM] Reward template found:`, { day, rewardType, tokenAmount: reward.tokenAmount, nftCount: reward.nftCount });

    // Get random NFTs from database based on nftCount
    const nfts = [];
    const nftCount = reward.nftCount || 0;

    console.log(`🎁 [CLAIM] Fetching ${nftCount} random NFT(s)...`);

    for (let i = 0; i < nftCount; i++) {
      const randomNFT = await getRandomNFT();
      if (randomNFT) {
        nfts.push({
          nftName: randomNFT.name,
          nftImageurl: randomNFT.imageurl
        });
        console.log(`🎁 [CLAIM] NFT ${i + 1}/${nftCount} fetched:`, randomNFT.name);
      }
    }

    console.log(`🎁 [CLAIM] Total NFTs fetched: ${nfts.length}`);

    // Prepare claim data (store first NFT for backward compatibility)
    const claimData = {
      walletId,
      day,
      rewardType,
      status: 'claimed',
      claimedAt: new Date(),
      cycleResetIndex: cycleIndex,
      tokensAwarded: reward.tokenAmount,
      nftTemplateId: nfts.length > 0 ? nfts[0].nftName : null,
      nftName: nfts.length > 0 ? nfts[0].nftName : null,
      nftImageurl: nfts.length > 0 ? nfts[0].nftImageurl : null
    };

    await RewardClaim.create(claimData);
    console.log(`✅ [CLAIM] Claim record created successfully`);

    const nextClaimDay = day >= 7 ? 1 : day + 1;

    res.json({
      success: true,
      message: 'Reward claimed successfully!',
      claimed: {
        day: reward.day,
        rewardType: reward.rewardType,
        tokenAmount: reward.tokenAmount,
        nfts: nfts // Return array of NFTs
      },
      nextClaimDay
    });
  } catch (error) {
    console.error('Error claiming reward:', error);
    res.status(500).json({ success: false, message: 'Something went wrong. Please try again later.' });
  }
};

export const upgradeToPremium = async (req, res) => {
  try {
    const { walletId } = req.body;

    // Validate walletId is provided and connected
    if (!walletId || typeof walletId !== 'string' || walletId.trim() === '') {
      return res.status(400).json({ success: false, message: 'Wallet address is required. Please connect your wallet.' });
    }

    // Prevent users without wallet from upgrading
    if (walletId === 'no-wallet') {
      return res.status(401).json({ success: false, message: 'Please connect your wallet to upgrade to premium.' });
    }

    // Find or create user
    let user = await RewardUser.findOne({ walletId });
    if (!user) {
      console.log(`🆕 [UPGRADE] Auto-creating user for wallet: ${walletId}`);
      user = await RewardUser.create({
        walletId,
        isSubscribed: false,
        createdAt: new Date(),
      });
      console.log(`✅ [UPGRADE] User auto-created successfully`);
    }

    if (user.isSubscribed) {
      return res.status(400).json({ success: false, message: 'You are already subscribed to premium' });
    }

    // Update user to premium
    user.isSubscribed = true;
    await user.save();

    console.log(`👑 [UPGRADE] User ${walletId} upgraded to premium`);

    res.json({
      success: true,
      message: 'Successfully upgraded to premium',
      user: {
        walletId: user.walletId,
        isSubscribed: user.isSubscribed
      }
    });
  } catch (error) {
    console.error('❌ [UPGRADE] Error upgrading to premium:', error);
    res.status(500).json({ success: false, message: 'Server error. Please try again.', error: error.message });
  }
};

// Dashboard API endpoints
export const getRewardsStats = async (req, res) => {
  try {
    const [
      totalClaims,
      totalUsers,
      premiumUsers,
      totalTokensResult,
      totalNFTsResult,
      todaysClaimsResult
    ] = await Promise.all([
      RewardClaim.countDocuments(),
      RewardUser.countDocuments(),
      RewardUser.countDocuments({ isSubscribed: true }),
      RewardClaim.aggregate([
        { $group: { _id: null, total: { $sum: '$tokensAwarded' } } }
      ]),
      RewardClaim.countDocuments({ nftName: { $ne: null } }),
      RewardClaim.countDocuments({
        claimedAt: {
          $gte: new Date(new Date().setHours(0, 0, 0, 0)),
          $lt: new Date(new Date().setHours(23, 59, 59, 999))
        }
      })
    ]);

    const totalTokensDistributed = totalTokensResult.length > 0 ? totalTokensResult[0].total : 0;

    res.json({
      success: true,
      data: {
        totalClaims,
        totalUsers,
        premiumUsers,
        totalTokensDistributed,
        totalNFTsDistributed: totalNFTsResult,
        todaysClaims: todaysClaimsResult
      }
    });
  } catch (error) {
    console.error('Error fetching rewards stats:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

export const getRecentClaims = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const search = req.query.search || '';
    const rewardType = req.query.rewardType || 'all';
    const skip = (page - 1) * limit;

    // Build match conditions
    const matchConditions = {};
    
    if (rewardType !== 'all') {
      matchConditions.rewardType = rewardType;
    }

    // Build aggregation pipeline
    const pipeline = [
      {
        $lookup: {
          from: 'users',
          localField: 'walletId',
          foreignField: 'walletId',
          as: 'userInfo'
        }
      },
      {
        $addFields: {
          email: { $arrayElemAt: ['$userInfo.email', 0] },
          userName: { $arrayElemAt: ['$userInfo.name', 0] }
        }
      },
      {
        $project: {
          userInfo: 0 // Remove the userInfo array to clean up response
        }
      }
    ];

    // Add match stage if there are conditions
    if (Object.keys(matchConditions).length > 0) {
      pipeline.unshift({ $match: matchConditions });
    }

    // Add search functionality
    if (search) {
      pipeline.push({
        $match: {
          $or: [
            { walletId: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
            { userName: { $regex: search, $options: 'i' } },
            { nftName: { $regex: search, $options: 'i' } }
          ]
        }
      });
    }

    // Get total count for pagination
    const totalPipeline = [...pipeline, { $count: 'total' }];
    const totalResult = await RewardClaim.aggregate(totalPipeline);
    const total = totalResult.length > 0 ? totalResult[0].total : 0;

    // Add sorting, skip, and limit
    pipeline.push(
      { $sort: { claimedAt: -1 } },
      { $skip: skip },
      { $limit: limit }
    );

    const claims = await RewardClaim.aggregate(pipeline);

    res.json({
      success: true,
      data: {
        claims,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: limit,
          hasNextPage: page < Math.ceil(total / limit),
          hasPrevPage: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Error fetching recent claims:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

export const getMasterRewards = async (req, res) => {
  try {
    const masterRewards = await RewardsMaster.find().sort({ sortOrder: 1 }).lean();

    res.json({
      success: true,
      data: masterRewards
    });
  } catch (error) {
    console.error('Error fetching master rewards:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

export const getNFTDistribution = async (req, res) => {
  try {
    // Get NFT distribution by template ID
    const nftDistribution = await RewardClaim.aggregate([
      {
        $match: {
          nftTemplateId: { $ne: null }
        }
      },
      {
        $group: {
          _id: '$nftTemplateId',
          count: { $sum: 1 },
          nftName: { $first: '$nftName' },
          nftImageurl: { $first: '$nftImageurl' },
          lastClaimed: { $max: '$claimedAt' }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    // Get total NFTs distributed
    const totalNFTs = await RewardClaim.countDocuments({ nftName: { $ne: null } });

    res.json({
      success: true,
      data: {
        distribution: nftDistribution,
        totalNFTs
      }
    });
  } catch (error) {
    console.error('Error fetching NFT distribution:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};
