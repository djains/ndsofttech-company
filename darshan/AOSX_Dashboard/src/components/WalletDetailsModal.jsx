import React, { useEffect, useState } from 'react';
import { X, Wallet, Shield, Sword, Award, TrendingUp, Package } from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import './WalletDetailsModal.css';

const WalletDetailsModal = ({ walletId, onClose }) => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const result = await dashboardService.getWalletDetails(walletId);
        setData(result);
      } catch (error) {
        console.error('Error fetching wallet details:', error);
      } finally {
        setLoading(false);
      }
    };

    if (walletId) {
      fetchData();
    }
  }, [walletId]);

  if (!walletId) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <div className="modal-header-content">
            <div className="modal-header-info">
              <Wallet />
              <div className="modal-title">
                <h2>Wallet Details</h2>
                <p>
                  {walletId.slice(0, 12)}...{walletId.slice(-8)}
                </p>
              </div>
            </div>
            <button onClick={onClose} className="modal-close-button">
              <X />
            </button>
          </div>
        </div>

        <div className="modal-content">
          {loading ? (
            <div className="modal-loading">
              <div className="modal-spinner"></div>
            </div>
          ) : data ? (
            <div>
              {data.profile && (
                <div className="profile-stats-grid">
                  <div className="profile-stat-card blue">
                    <div className="profile-stat-header blue">
                      <TrendingUp />
                      <span className="profile-stat-label">Level</span>
                    </div>
                    <p className="profile-stat-value">{data.profile.level || 1}</p>
                  </div>
                  <div className="profile-stat-card green">
                    <div className="profile-stat-header green">
                      <Award />
                      <span className="profile-stat-label">XP</span>
                    </div>
                    <p className="profile-stat-value">{data.profile.currentXp || 0}</p>
                  </div>
                  <div className="profile-stat-card purple">
                    <div className="profile-stat-header purple">
                      <Sword />
                      <span className="profile-stat-label">Attack</span>
                    </div>
                    <p className="profile-stat-value">
                      {data.profile.combatStats?.attack || 0}
                    </p>
                  </div>
                  <div className="profile-stat-card orange">
                    <div className="profile-stat-header orange">
                      <Shield />
                      <span className="profile-stat-label">Defense</span>
                    </div>
                    <p className="profile-stat-value">
                      {data.profile.combatStats?.defense || 0}
                    </p>
                  </div>
                </div>
              )}

              <div>
                <div className="section-header">
                  <Package />
                  <h3>Assets ({data.assets?.length || 0})</h3>
                </div>
                <div className="assets-grid">
                  {data.assets?.slice(0, 6).map((asset) => (
                    <div key={asset.assetId} className="asset-card">
                      {asset.img && (
                        <img 
                          src={asset.img} 
                          alt={asset.name}
                          className="asset-image"
                        />
                      )}
                      <p className="asset-name">{asset.name}</p>
                      <p className="asset-rarity">{asset.rarity || 'Common'}</p>
                      {asset.isEquipped && (
                        <span className="asset-equipped-badge">
                          Equipped
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                {data.assets?.length > 6 && (
                  <p className="assets-more">
                    +{data.assets.length - 6} more assets
                  </p>
                )}
              </div>

              {data.missions && data.missions.length > 0 && (
                <div>
                  <div className="section-header">
                    <h3>Missions</h3>
                  </div>
                  <div className="missions-list">
                    {data.missions.slice(0, 5).map((mission, idx) => (
                      <div key={idx} className="mission-item">
                        <div className="mission-info">
                          <p>{mission.title || 'Mission'}</p>
                          <p>{mission.status || 'In Progress'}</p>
                        </div>
                        <span className={`mission-badge ${mission.completed ? 'completed' : 'active'}`}>
                          {mission.completed ? 'Completed' : 'Active'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {data.profile?.performance && (
                <div>
                  <div className="section-header">
                    <h3>Battle Performance</h3>
                  </div>
                  <div className="battle-stats-grid">
                    <div className="battle-stat wins">
                      <p className="battle-stat-value">{data.profile.performance.wins}</p>
                      <p className="battle-stat-label">Wins</p>
                    </div>
                    <div className="battle-stat losses">
                      <p className="battle-stat-value">{data.profile.performance.losses}</p>
                      <p className="battle-stat-label">Losses</p>
                    </div>
                    <div className="battle-stat winrate">
                      <p className="battle-stat-value">
                        {data.profile.performance.wins + data.profile.performance.losses > 0
                          ? ((data.profile.performance.wins / (data.profile.performance.wins + data.profile.performance.losses)) * 100).toFixed(1)
                          : 0}%
                      </p>
                      <p className="battle-stat-label">Win Rate</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="modal-empty">
              <p>No data available</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WalletDetailsModal;
