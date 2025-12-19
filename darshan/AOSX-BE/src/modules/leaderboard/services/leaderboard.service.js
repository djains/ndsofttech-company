// src/modules/leaderboard/services/leaderboard.service.js

import mongoose from "mongoose";
import { COLLECTIONS } from "../leaderboard.model.js";

class LeaderboardService {
  // getting leaderboard based on tokens
  async getTokensLeaderboard() {
    const Users = mongoose.connection.collection(COLLECTIONS.USERS);

    const leaderboard = await Users.aggregate([
      // 1) Only essential user info
      {
        $project: {
          walletId: 1,
          name: 1,
        }
      },

      // 2) BattleSessions
      {
        $lookup: {
          from: COLLECTIONS.BATTLESESSION,
          localField: "walletId",
          foreignField: "walletId",
          as: "battles"
        }
      },

      // 3) Reward Claims
      {
        $lookup: {
          from: COLLECTIONS.REWARDCLAIMS,
          localField: "walletId",
          foreignField: "walletId",
          as: "rewardclaims"
        }
      },

      // 4) Stake TOKENS (interest)
      {
        $lookup: {
          from: COLLECTIONS.STAKETOKENS,
          localField: "walletId",
          foreignField: "walletId", 
          as: "staketokens"
        }
      },

      // 5) Stake NFT's (interest)
      {
        $lookup: {
          from: COLLECTIONS.STAKENFTS,
          localField: "walletId",
          foreignField: "walletId",
          as: "stakenfts"
        }
      },

      // 6) Missions tokens
      {
        $lookup: {
          from: COLLECTIONS.USERMISSIONS,
          localField: "walletId",
          foreignField: "walletId",
          as: "usermissions"
        }
      },

      
      // 7) Sum each category
      {
        $addFields: {
          battleTokens: { $round: [{ $sum: "$battles.rewards.coins" }, 2] }, // Rounded to 2 decimals
          rewardTokens: { $round: [{ $sum: "$rewardclaims.tokensAwarded" }, 2] }, // Rounded to 2 decimals
          stakeTokens: { $round:[{ $sum: "$staketokens.earnedAmount" },2] }, // Tokens can have decimal earnings
          stakeNFTs: { $round: [{ $sum: "$stakenfts.earnedAmount" }, 2] }, // NFTs can have decimal earnings
          missionTokens: { $round: [{ $sum: "$usermissions.rewardsEarned.coins" }, 2] } // Rounded to 2 decimals
        }
      },

      // 8) Total tokens
      {
        $addFields: {
          totalTokens: {
            $round: [
              {
                $add: [
                  { $ifNull: ["$battleTokens", 0] },
                  { $ifNull: ["$rewardTokens", 0] },
                  { $ifNull: ["$stakeTokens", 0] },
                  { $ifNull: ["$stakeNFTs", 0] },
                  { $ifNull: ["$missionTokens", 0] }
                ]
              },
              2
            ]
          }
        }
      },

      // 8) Sort from highest to lowest
      { $sort: { totalTokens: -1 } },

      // 9) Remove raw arrays - keep list clean
      {
        $project: {
          battles: 0,
          rewardclaims: 0,
          staketokens: 0,
          stakenfts: 0,
          usermissions: 0
        }
      }
    ]).toArray();

    return leaderboard;
  }

  // getting NFT based leaderboard
  async getNFTLeaderboard() {
    const Users = mongoose.connection.collection(COLLECTIONS.USERS);

    const leaderboard = await Users.aggregate([
      // 1) Only essential user info
      {
        $project: {
          walletId: 1,
          name: 1,
        }
      },

      // 2) Reward Claims - NFTs with image URLs
      {
        $lookup: {
          from: COLLECTIONS.REWARDCLAIMS,
          localField: "walletId",
          foreignField: "walletId",
          as: "rewardclaims"
        }
      },

      // 3) User Missions - NFTs claimed from missions
      {
        $lookup: {
          from: COLLECTIONS.USERMISSIONS,
          localField: "walletId",
          foreignField: "walletId",
          as: "usermissions"
        }
      },

      // 4) Battle Sessions - NFTs from battle rewards
      {
        $lookup: {
          from: COLLECTIONS.BATTLESESSION,
          localField: "walletId",
          foreignField: "walletId",
          as: "battles"
        }
      },

      // 5) Count NFTs from each source
      {
        $addFields: {
          // Count NFTs from reward claims (where nftImageurl is not null)
          rewardNFTs: {
            $size: {
              $filter: {
                input: "$rewardclaims",
                cond: { $ne: ["$$this.nftImageurl", null] }
              }
            }
          },
          
          // Count NFTs from user missions (where rewardsEarned.nftClaimed is true)
          missionNFTs: {
            $size: {
              $filter: {
                input: "$usermissions",
                cond: { $eq: ["$$this.rewardsEarned.nftClaimed", true] }
              }
            }
          },
          
          // Count NFTs from battle sessions (where rewards.nft is not null)
          battleNFTs: {
            $size: {
              $filter: {
                input: "$battles",
                cond: { $ne: ["$$this.rewards.nft", null] }
              }
            }
          }
        }
      },

      // 6) Calculate total NFTs for each user
      {
        $addFields: {
          totalNFTs: {
            $add: [
              { $ifNull: ["$rewardNFTs", 0] },
              { $ifNull: ["$missionNFTs", 0] },
              { $ifNull: ["$battleNFTs", 0] }
            ]
          }
        }
      },

      // 7) Sort from highest to lowest NFT count
      { $sort: { totalNFTs: -1 } },

      // 8) Remove raw arrays - keep list clean
      {
        $project: {
          name: 1,
          walletId: 1,
          totalNFTs: 1
        }
      }
    ]).toArray();

    return leaderboard;
  }

  // getting Stake-Amount based leaderboard
  async getStakeAmountLeaderboard() {
    const Users = mongoose.connection.collection(COLLECTIONS.USERS);

    const leaderboard = await Users.aggregate([
      // 1) Only essential user info
      {
        $project: {
          walletId: 1,
          name: 1,
        }
      },

      // 2) Stake TOKENS (only unclaimed amounts)
      {
        $lookup: {
          from: COLLECTIONS.STAKETOKENS,
          localField: "walletId",
          foreignField: "walletId", // CHANGE TO: 'walletId'
          as: "staketokens"
        }
      },

      // 3) Filter only unclaimed stakes and sum the staked amounts
      {
        $addFields: {
          totalStakedAmount: {
            $round: [
              {
                $sum: {
                  $map: {
                    input: {
                      $filter: {
                        input: "$staketokens",
                        cond: { $eq: ["$$this.claimed", false] }
                      }
                    },
                    as: "stake",
                    in: "$$stake.amount"
                  }
                }
              },
              2
            ]
          }
        }
      },

      // 4) Sort from highest to lowest
      { $sort: { totalStakedAmount: -1 } },

      // 5) Remove raw arrays - keep list clean
      {
        $project: {
          name: 1,
          walletId: 1,
          totalStakedAmount: 1
        }
      }
    ]).toArray();

    return leaderboard;
  }
}

export default new LeaderboardService();
