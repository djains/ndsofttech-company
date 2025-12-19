// src/modules/leaderboard/controllers/leaderboard.controller.js

import LeaderboardService from "../services/leaderboard.service.js";

class LeaderboardController {
  async getTokensLeaderboard(req, res) {
    try {
      const data = await LeaderboardService.getTokensLeaderboard();

      res.status(200).json({
        success: true,
        count: data.length,
        message: "Tokens/Coins Leaderboard fetched successfully",
        data
      });
    } catch (err) {
      console.error("Leaderboard Tokens Error:", err);
      res.status(500).json({
        success: false,
        message: "Failed to fetch tokens leaderboard",
        error: err.message
      });
    }
  }
  async getNFTLeaderboard(req, res) {
    try {
      const data = await LeaderboardService.getNFTLeaderboard();
      
      res.status(200).json({
        success: true,
        count: data.length,
        message: "NFT Leaderboard fetched successfully",
        data
      });
    }
    catch (err) {
      console.error("Leaderboard NFT Error:", err);
      res.status(500).json({
        success: false,
        message: "Failed to fetch NFT leaderboard",
        error: err.message
      });
    }  
  }
  async getStakeAmountLeaderboard(req, res) {
    try {       
        const data = await LeaderboardService.getStakeAmountLeaderboard();
        
        res.status(200).json({
          success: true,
          count: data.length,
          message: "Stake Amount Leaderboard fetched successfully",
          data
        });
    }
    catch (err) {
        console.error("Leaderboard Stake Amount Error:", err);
        res.status(500).json({
            success: false,
            message: "Failed to fetch Stake Amount leaderboard",
            error: err.message
        });
    }
  }
}

export default new LeaderboardController();
