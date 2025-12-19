import React from 'react';
import { Trophy, Medal, Award } from 'lucide-react';
import './LeaderboardTable.css';

const LeaderboardTable = ({ data, type = 'tokens' }) => {
  const getRankIcon = (rank) => {
    if (rank === 1) return <div className="rank-icon gold"><Trophy /></div>;
    if (rank === 2) return <div className="rank-icon silver"><Medal /></div>;
    if (rank === 3) return <div className="rank-icon bronze"><Award /></div>;
    return <span className="rank-number">#{rank}</span>;
  };

  const getValueLabel = () => {
    switch (type) {
      case 'tokens': return 'Tokens Staked';
      case 'stakes': return 'Stake Amount';
      case 'nfts': return 'NFTs Owned';
      default: return 'Value';
    }
  };

  if (!data || data.length === 0) {
    return (
      <div className="empty-state">
        <p>No leaderboard data available</p>
      </div>
    );
  }

  return (
    <div className="leaderboard-container">
      <table className="leaderboard-table">
        <thead>
          <tr>
            <th>Rank</th>
            <th>Wallet</th>
            <th>{getValueLabel()}</th>
            <th>Earned</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => (
            <tr key={item.userId || index}>
              <td>
                <div className="rank-cell">
                  {getRankIcon(index + 1)}
                </div>
              </td>
              <td>
                <div className="wallet-cell">
                  <div className="wallet-avatar">
                    {(item.userId || item.walletId || 'U').charAt(0).toUpperCase()}
                  </div>
                  <span className="wallet-address">
                    {(item.userId || item.walletId || '').slice(0, 8)}...
                    {(item.userId || item.walletId || '').slice(-4)}
                  </span>
                </div>
              </td>
              <td>
                <span className="value-cell">
                  {item.totalStaked || item.amount || item.nftCount || 0}
                </span>
              </td>
              <td>
                <span className="earned-cell">
                  {item.totalEarned || item.earnedAmount || 0}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default LeaderboardTable;
