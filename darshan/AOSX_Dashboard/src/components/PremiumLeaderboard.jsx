import { useState, useEffect } from 'react';
import { Trophy, Medal, Crown, Coins, Shield, Gem, Sparkles, Star } from 'lucide-react';
import { api, endpoints } from '../config/api';
import { LEADERBOARD_IMAGES } from '../constants/leaderboard';
import './PremiumLeaderboard.css';

const PremiumLeaderboard = () => {
  const [activeCategory, setActiveCategory] = useState('tokens');
  const [leaderboardData, setLeaderboardData] = useState({
    tokens: [],
    stakes: [],
    nfts: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch all leaderboard data
  useEffect(() => {
    const fetchLeaderboardData = async () => {
      try {
        setLoading(true);
        const [tokensRes, stakesRes, nftsRes] = await Promise.all([
          api.get(endpoints.leaderboardTokens),
          api.get(endpoints.leaderboardStakes),
          api.get(endpoints.leaderboardNFTs)
        ]);

        setLeaderboardData({
          tokens: tokensRes.data.data || tokensRes.data || [],
          stakes: stakesRes.data.data || stakesRes.data || [],
          nfts: nftsRes.data.data || nftsRes.data || []
        });
      } catch (err) {
        console.error('Error fetching leaderboard data:', err);
        setError('Failed to load leaderboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboardData();
  }, []);

  const categories = [
    {
      id: 'tokens',
      name: 'Tokens',
      icon: Coins,
      color: 'from-yellow-400 to-amber-600',
      bgColor: 'bg-gradient-to-br from-yellow-500/20 to-amber-600/20',
      borderColor: 'border-yellow-400/50'
    },
    {
      id: 'stakes',
      name: 'Stakes',
      icon: Shield,
      color: 'from-blue-400 to-indigo-600',
      bgColor: 'bg-gradient-to-br from-blue-500/20 to-indigo-600/20',
      borderColor: 'border-blue-400/50'
    },
    {
      id: 'nfts',
      name: 'NFTs',
      icon: Gem,
      color: 'from-purple-400 to-pink-600',
      bgColor: 'bg-gradient-to-br from-purple-500/20 to-pink-600/20',
      borderColor: 'border-purple-400/50'
    }
  ];

  const getCurrentData = () => {
    return leaderboardData[activeCategory] || [];
  };

  const getValue = (player) => {
    switch (activeCategory) {
      case 'tokens':
        return player.totalTokens || 0;
      case 'stakes':
        return player.totalStakedAmount || 0;
      case 'nfts':
        return player.totalNFTs || 0;
      default:
        return 0;
    }
  };

  const formatValue = (value) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toFixed(2);
  };

  const getRankIcon = (rank) => {
    switch (rank) {
      case 1:
        return <Crown className="w-6 h-6 text-yellow-400" />;
      case 2:
        return <Trophy className="w-6 h-6 text-gray-300" />;
      case 3:
        return <Medal className="w-6 h-6 text-amber-600" />;
      default:
        return <span className="text-lg font-bold text-gray-400">#{rank}</span>;
    }
  };

  const getPodiumImage = (rank) => {
    switch (rank) {
      case 1:
        return LEADERBOARD_IMAGES.FIRST;
      case 2:
        return LEADERBOARD_IMAGES.SECOND;
      case 3:
        return LEADERBOARD_IMAGES.THIRD;
      default:
        return null;
    }
  };



  const getPodiumGlow = (rank) => {
    switch (rank) {
      case 1: return 'shadow-2xl shadow-yellow-400/50';
      case 2: return 'shadow-xl shadow-gray-300/30';
      case 3: return 'shadow-lg shadow-amber-600/30';
      default: return 'shadow-md';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center transition-colors duration-300">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500 dark:border-yellow-400 mx-auto mb-4"></div>
          <p className="text-gray-900 dark:text-white text-lg">Loading Leaderboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center transition-colors duration-300">
        <div className="text-center">
          <p className="text-red-500 dark:text-red-400 text-lg mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-6 py-2 bg-blue-500 dark:bg-yellow-500 text-white dark:text-black rounded-lg hover:bg-blue-600 dark:hover:bg-yellow-400 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const currentData = getCurrentData();
  const topThree = currentData.slice(0, 3);
  const restPlayers = currentData.slice(3);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6 relative overflow-hidden transition-colors duration-300">
      {/* Mystical Particles */}
      <div className="particle particle-1 dark:opacity-100 opacity-30"></div>
      <div className="particle particle-2 dark:opacity-100 opacity-30"></div>
      <div className="particle particle-3 dark:opacity-100 opacity-30"></div>
      <div className="particle particle-4 dark:opacity-100 opacity-30"></div>
      <div className="particle particle-5 dark:opacity-100 opacity-30"></div>
      
      {/* Header */}
      <div className="text-center mb-8 fade-in-scale">
        <div className="relative inline-block">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 dark:from-yellow-400 dark:via-yellow-500 dark:to-amber-600 bg-clip-text text-transparent mb-4 glow-text">
            Champions Leaderboard
          </h1>
          <Sparkles className="absolute -top-2 -right-8 w-8 h-8 text-blue-500 dark:text-yellow-400 sparkle-animation" />
          <Star className="absolute -bottom-2 -left-8 w-6 h-6 text-indigo-500 dark:text-amber-500 sparkle-animation" style={{animationDelay: '0.5s'}} />
        </div>
        <p className="text-gray-600 dark:text-gray-300 text-lg">Rise through the ranks and claim your throne</p>
      </div>

      {/* Category Tabs */}
      <div className="flex justify-center mb-12">
        <div className="flex bg-white/80 dark:bg-black/30 backdrop-blur-sm rounded-2xl p-2 border border-gray-200 dark:border-white/10 shadow-lg">
          {categories.map((category) => {
            const Icon = category.icon;
            const isActive = activeCategory === category.id;
            
            return (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`
                  flex items-center space-x-2 px-6 py-3 rounded-xl transition-all duration-300
                  ${isActive 
                    ? `bg-gradient-to-r ${category.color} text-white shadow-lg transform scale-105` 
                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10'
                  }
                `}
              >
                <Icon className="w-5 h-5" />
                <span className="font-semibold">{category.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Enhanced Podium Section */}
      {topThree.length > 0 && (
        <div className="mb-16">
          <div className="podium-container-enhanced mb-12">
            {/* 2nd Place - Enhanced */}
            {topThree[1] && (
              <div className="podium-item-enhanced text-center fade-in-scale stagger-1">
                {/* Enhanced Circular Podium Image */}
                <div className="relative mb-6 podium-second-place" style={{animationDelay: '0.5s'}}>
                  <div className="podium-glow-ring-silver">
                    <div className={`
                      w-32 h-32 md:w-40 md:h-40 rounded-full mx-auto overflow-hidden
                      ${getPodiumGlow(2)} float-animation pulse-silver border-6 border-gray-300 dark:border-gray-400
                      relative z-10 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800
                    `}>
                      <img 
                        src={getPodiumImage(2)} 
                        alt="2nd Place Podium" 
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>
                  <div className="rank-badge-enhanced silver">
                    <div className="bg-gradient-to-r from-gray-300 to-gray-500 rounded-full px-4 py-2 shadow-lg">
                      <span className="text-sm font-bold text-black">#2</span>
                    </div>
                  </div>
                  <div className="floating-particles silver">
                    <div className="particle-silver particle-1"></div>
                    <div className="particle-silver particle-2"></div>
                    <div className="particle-silver particle-3"></div>
                  </div>
                </div>
                <div className="enhanced-card silver mt-6 p-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800/60 dark:to-gray-900/60 backdrop-blur-lg rounded-2xl border-2 border-gray-300 dark:border-gray-500/50 premium-hover-enhanced relative shadow-2xl">
                  <div className="w-20 h-20 bg-gradient-to-br from-gray-300 to-gray-600 rounded-full mx-auto mb-4 flex items-center justify-center glow-silver shadow-lg">
                    <span className="text-black font-bold text-xl">
                      {(topThree[1].name || topThree[1].walletId || 'U').charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <p className="text-gray-900 dark:text-white font-bold text-lg truncate mb-2">
                    {topThree[1].name || `${topThree[1].walletId?.slice(0, 8)}...`}
                  </p>
                  <p className="text-gray-600 dark:text-gray-300 text-base font-semibold">{formatValue(getValue(topThree[1]))}</p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">{topThree[1].walletId ? `${topThree[1].walletId.slice(0, 8)}...${topThree[1].walletId.slice(-4)}` : 'No Wallet ID'}</p>
                  <div className="absolute -top-3 -right-3">
                    <Trophy className="w-6 h-6 text-gray-400 sparkle-animation" />
                  </div>
                </div>
              </div>
            )}

            {/* 1st Place - Mega Enhanced */}
            {topThree[0] && (
              <div className="podium-item-champion text-center fade-in-scale stagger-2">
                {/* Mega Enhanced Circular Podium Image */}
                <div className="relative mb-8 podium-first-place">
                  <div className="podium-glow-ring-gold">
                    <div className={`
                      w-44 h-44 md:w-52 md:h-52 rounded-full mx-auto overflow-hidden
                      ${getPodiumGlow(1)} float-animation-champion glow-animation-gold border-8 border-yellow-400 dark:border-yellow-500
                      relative z-10 bg-gradient-to-br from-yellow-100 to-amber-100 dark:from-yellow-900/50 dark:to-amber-900/50
                    `}>
                      <img 
                        src={getPodiumImage(1)} 
                        alt="1st Place Podium" 
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>
                  <div className="winner-crown-enhanced">
                    <Crown className="w-12 h-12 text-yellow-400 crown-animation" />
                  </div>
                  <div className="rank-badge-enhanced gold">
                    <div className="bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full px-6 py-3 shadow-2xl">
                      <span className="text-lg font-bold text-black">#1</span>
                    </div>
                  </div>
                  <div className="floating-particles gold">
                    <div className="particle-gold particle-1"></div>
                    <div className="particle-gold particle-2"></div>
                    <div className="particle-gold particle-3"></div>
                    <div className="particle-gold particle-4"></div>
                    <div className="particle-gold particle-5"></div>
                  </div>

                </div>
                <div className="enhanced-card champion mt-8 p-8 bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50 dark:from-yellow-500/30 dark:via-amber-600/30 dark:to-orange-600/30 backdrop-blur-lg rounded-3xl border-2 border-yellow-300 dark:border-yellow-400/70 border-glow-enhanced premium-hover-champion relative overflow-hidden">
                  <div className="champion-bg-pattern"></div>
                  <div className="w-24 h-24 bg-gradient-to-br from-yellow-400 via-amber-500 to-orange-600 rounded-full mx-auto mb-6 flex items-center justify-center glow-animation-gold relative z-10">
                    <span className="text-black font-bold text-2xl">
                      {(topThree[0].name || topThree[0].walletId || 'U').charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <p className="text-yellow-600 dark:text-yellow-400 font-bold text-2xl truncate mb-3 relative z-10">
                    {topThree[0].name || `${topThree[0].walletId?.slice(0, 8)}...`}
                  </p>
                  <p className="text-yellow-500 dark:text-yellow-300 text-lg font-bold relative z-10">{formatValue(getValue(topThree[0]))}</p>
                  <p className="text-yellow-400 dark:text-yellow-200 text-sm relative z-10 mt-1">{topThree[0].walletId ? `${topThree[0].walletId.slice(0, 8)}...${topThree[0].walletId.slice(-4)}` : 'No Wallet ID'}</p>
                  <div className="absolute -top-4 -right-4">
                    <Sparkles className="w-8 h-8 text-yellow-400 sparkle-animation-enhanced" />
                  </div>
                  <div className="absolute -top-2 -left-4">
                    <Star className="w-6 h-6 text-amber-500 sparkle-animation" style={{animationDelay: '0.7s'}} />
                  </div>
                  <div className="champion-title absolute top-2 left-1/2 transform -translate-x-1/2">
                    <span className="text-xs font-bold text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/50 px-3 py-1 rounded-full">
                      CHAMPION
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 3rd Place - Enhanced */}
            {topThree[2] && (
              <div className="podium-item-enhanced text-center fade-in-scale stagger-3">
                {/* Enhanced Circular Podium Image */}
                <div className="relative mb-6 podium-third-place" style={{animationDelay: '1s'}}>
                  <div className="podium-glow-ring-bronze">
                    <div className={`
                      w-32 h-32 md:w-40 md:h-40 rounded-full mx-auto overflow-hidden
                      ${getPodiumGlow(3)} float-animation pulse-bronze border-6 border-amber-400 dark:border-amber-500
                      relative z-10 bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/50 dark:to-orange-900/50
                    `}>
                      <img 
                        src={getPodiumImage(3)} 
                        alt="3rd Place Podium" 
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>
                  <div className="rank-badge-enhanced bronze">
                    <div className="bg-gradient-to-r from-amber-400 to-orange-500 rounded-full px-4 py-2 shadow-lg">
                      <span className="text-sm font-bold text-black">#3</span>
                    </div>
                  </div>
                  <div className="floating-particles bronze">
                    <div className="particle-bronze particle-1"></div>
                    <div className="particle-bronze particle-2"></div>
                    <div className="particle-bronze particle-3"></div>
                  </div>
                </div>
                <div className="enhanced-card bronze mt-6 p-6 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-800/60 dark:to-orange-900/60 backdrop-blur-lg rounded-2xl border-2 border-amber-300 dark:border-amber-500/50 premium-hover-enhanced relative shadow-2xl">
                  <div className="w-20 h-20 bg-gradient-to-br from-amber-500 to-orange-700 rounded-full mx-auto mb-4 flex items-center justify-center glow-bronze shadow-lg">
                    <span className="text-black font-bold text-xl">
                      {(topThree[2].name || topThree[2].walletId || 'U').charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <p className="text-gray-900 dark:text-white font-bold text-lg truncate mb-2">
                    {topThree[2].name || `${topThree[2].walletId?.slice(0, 8)}...`}
                  </p>
                  <p className="text-gray-600 dark:text-gray-300 text-base font-semibold">{formatValue(getValue(topThree[2]))}</p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">{topThree[2].walletId ? `${topThree[2].walletId.slice(0, 8)}...${topThree[2].walletId.slice(-4)}` : 'No Wallet ID'}</p>
                  <div className="absolute -top-3 -right-3">
                    <Medal className="w-6 h-6 text-amber-600 sparkle-animation" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Rest of Players */}
      {restPlayers.length > 0 && (
        <div className="max-w-4xl mx-auto">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">Rising Champions</h3>
          <div className="space-y-3">
            {restPlayers.map((player, index) => {
              const rank = index + 4;
              const staggerClass = `stagger-${Math.min(index + 1, 5)}`;
              return (
                <div
                  key={player.walletId || index}
                  className={`bg-white/80 dark:bg-black/30 backdrop-blur-sm border border-gray-200 dark:border-white/10 rounded-xl p-4 hover:bg-white dark:hover:bg-black/40 transition-all duration-300 hover:border-gray-300 dark:hover:border-white/20 slide-in-up ${staggerClass} premium-hover shadow-lg`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center justify-center w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full">
                        {getRankIcon(rank)}
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                          <span className="text-white font-bold">
                            {(player.name || player.walletId || 'U').charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="text-gray-900 dark:text-white font-semibold">
                            {player.name || `${player.walletId?.slice(0, 8)}...${player.walletId?.slice(-4)}`}
                          </p>
                          <p className="text-gray-500 dark:text-gray-400 text-sm">{player.walletId ? `${player.walletId.slice(0, 8)}...${player.walletId.slice(-4)}` : `Rank #${rank}`}</p>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-blue-600 dark:text-yellow-400 font-bold text-lg">
                        {formatValue(getValue(player))}
                      </p>
                      <p className="text-gray-500 dark:text-gray-400 text-sm capitalize">{activeCategory}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty State */}
      {currentData.length === 0 && (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto mb-4 flex items-center justify-center">
            <Trophy className="w-12 h-12 text-gray-400 dark:text-gray-500" />
          </div>
          <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">No Champions Yet</h3>
          <p className="text-gray-500 dark:text-gray-500">Be the first to claim your place on the leaderboard!</p>
        </div>
      )}
    </div>
  );
};

export default PremiumLeaderboard;