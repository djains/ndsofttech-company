import mongoose from "mongoose";
import Stake from "../models/Stake.js";
import TokenStake from "../models/TokenStake.js";

// Migration script to rename userId field to walletId in both NftStake and TokenStake collections

export const migrateUserIdToWalletId = async () => {
  try {
    console.log("Starting migration: userId -> walletId");

    // Migrate NftStake (Stake) collection
    const nftStakeResult = await Stake.updateMany(
      { userId: { $exists: true } },
      [
        {
          $set: {
            walletId: "$userId"
          }
        },
        {
          $unset: ["userId"]
        }
      ]
    );

    console.log(`✓ NftStake (Stake) collection migrated:`, {
      matched: nftStakeResult.matchedCount,
      modified: nftStakeResult.modifiedCount
    });

    // Migrate TokenStake collection
    const tokenStakeResult = await TokenStake.updateMany(
      { userId: { $exists: true } },
      [
        {
          $set: {
            walletId: "$userId"
          }
        },
        {
          $unset: ["userId"]
        }
      ]
    );

    console.log(`✓ TokenStake collection migrated:`, {
      matched: tokenStakeResult.matchedCount,
      modified: tokenStakeResult.modifiedCount
    });

    console.log("✓ Migration completed successfully!");
    return {
      nftStake: nftStakeResult,
      tokenStake: tokenStakeResult,
      success: true
    };
  } catch (error) {
    console.error("✗ Migration failed:", error);
    return {
      success: false,
      error: error.message
    };
  }
};

export default migrateUserIdToWalletId;
