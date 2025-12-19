import React from 'react';
import { Wallet, TrendingUp, Award, Swords } from 'lucide-react';
import './WalletCard.css';

const WalletCard = ({ wallet, onClick }) => {
  return (
    <div className="wallet-card" onClick={() => onClick(wallet.walletId)}>
      <div className="wallet-card-header">
        <div className="wallet-card-info">
          <div className="wallet-card-avatar">
            <Wallet />
          </div>
          <div className="wallet-card-details">
            <h3>
              {wallet.walletId.slice(0, 8)}...{wallet.walletId.slice(-6)}
            </h3>
            <p>Level {wallet.level || 1}</p>
          </div>
        </div>
        <span className="wallet-card-badge">Active</span>
      </div>

      <div className="wallet-card-stats">
        <div className="wallet-stat">
          <div className="wallet-stat-icon blue">
            <TrendingUp />
          </div>
          <p className="wallet-stat-label">XP</p>
          <p className="wallet-stat-value">{wallet.currentXp || 0}</p>
        </div>
        <div className="wallet-stat">
          <div className="wallet-stat-icon yellow">
            <Award />
          </div>
          <p className="wallet-stat-label">Wins</p>
          <p className="wallet-stat-value">{wallet.performance?.wins || 0}</p>
        </div>
        <div className="wallet-stat">
          <div className="wallet-stat-icon red">
            <Swords />
          </div>
          <p className="wallet-stat-label">Battles</p>
          <p className="wallet-stat-value">{wallet.combatStats?.matches || 0}</p>
        </div>
      </div>
    </div>
  );
};

export default WalletCard;
