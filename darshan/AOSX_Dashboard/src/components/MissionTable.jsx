import { useState, useEffect } from 'react';
import { 
  Search, 
  Star, 
  Calendar, 
  Trophy, 
  Coins, 
  Award,
  RefreshCw,
  Eye,
  Settings
} from 'lucide-react';
import { missionService } from '../services/missionService';

const MissionTable = () => {
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStars, setFilterStars] = useState('all');
  const [selectedMission, setSelectedMission] = useState(null);

  useEffect(() => {
    fetchMissions();
  }, []);

  const fetchMissions = async () => {
    try {
      setLoading(true);
      const response = await missionService.getAllMissions();
      if (response.success) {
        setMissions(response.missions || []);
      }
    } catch (error) {
      console.error('Error fetching missions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResetExpired = async () => {
    try {
      const response = await missionService.resetExpiredMissions();
      if (response.success) {
        console.log(`Reset ${response.resetCount} expired missions`);
        fetchMissions(); // Refresh the list
      }
    } catch (error) {
      console.error('Error resetting expired missions:', error);
    }
  };

  // Filter missions based on search and filters
  const filteredMissions = missions.filter(mission => {
    const matchesSearch = mission.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         mission.subtitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         mission.requirement?.type.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'all' || mission.type === filterType;
    const matchesStars = filterStars === 'all' || mission.stars.toString() === filterStars;
    
    return matchesSearch && matchesType && matchesStars;
  });

  const getRequirementTypeLabel = (type) => {
    const labels = {
      'win_battles': 'Win Battles',
      'play_battles': 'Play Battles',
      'claim_reward': 'Claim Rewards',
      'collect_coins': 'Collect Coins',
      'deal_damage': 'Deal Damage',
      'login_streak': 'Login Streak',
      'leaderboard_rank': 'Leaderboard Rank',
      'low_health_win': 'Low Health Win',
      'collect_items': 'Collect Items',
      'collect_nfts': 'Collect NFTs'
    };
    return labels[type] || type;
  };

  const getTypeColor = (type) => {
    return type === 'daily' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
           'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
  };

  const renderStars = (stars) => {
    return (
      <div className="flex items-center gap-1">
        {[...Array(3)].map((_, i) => (
          <Star
            key={i}
            size={16}
            className={i < stars ? 'text-yellow-400 fill-current' : 'text-gray-300 dark:text-gray-600'}
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Mission Management</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Manage and monitor platform missions</p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <button
                onClick={handleResetExpired}
                className="flex items-center justify-center gap-2 px-3 py-2 text-sm bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
              >
                <RefreshCw size={16} />
                <span className="whitespace-nowrap">Reset Expired</span>
              </button>
              <button
                onClick={fetchMissions}
                className="flex items-center justify-center gap-2 px-3 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                <RefreshCw size={16} />
                <span className="whitespace-nowrap">Refresh</span>
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Search missions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-2">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent min-w-0 sm:min-w-[120px]"
              >
                <option value="all">All Types</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </select>
              <select
                value={filterStars}
                onChange={(e) => setFilterStars(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent min-w-0 sm:min-w-[120px]"
              >
                <option value="all">All Stars</option>
                <option value="1">1 Star</option>
                <option value="2">2 Stars</option>
                <option value="3">3 Stars</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Mission
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Type & Difficulty
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Requirement
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Rewards
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {filteredMissions.map((mission) => (
              <tr key={mission._id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                <td className="px-6 py-4">
                  <div className="flex items-center">
                    {mission.image && (
                      <img
                        src={mission.image}
                        alt={mission.title}
                        className="w-12 h-12 rounded-lg object-cover mr-4 flex-shrink-0"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {mission.title}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {mission.subtitle}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="space-y-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeColor(mission.type)}`}>
                      {mission.type === 'daily' ? <Calendar size={12} className="mr-1" /> : <Trophy size={12} className="mr-1" />}
                      {mission.type}
                    </span>
                    <div>{renderStars(mission.stars)}</div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-900 dark:text-white">
                    {getRequirementTypeLabel(mission.requirement?.type)}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Target: {mission.requirement?.target}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="space-y-1">
                    {mission.rewardCoins > 0 && (
                      <div className="flex items-center gap-1 text-sm">
                        <Coins size={14} className="text-yellow-600 dark:text-yellow-400" />
                        <span className="text-yellow-600 dark:text-yellow-400 font-medium">
                          {mission.rewardCoins} coins
                        </span>
                      </div>
                    )}
                    {mission.rewardXP > 0 && (
                      <div className="flex items-center gap-1 text-sm">
                        <Award size={14} className="text-blue-600 dark:text-blue-400" />
                        <span className="text-blue-600 dark:text-blue-400 font-medium">
                          {mission.rewardXP} XP
                        </span>
                      </div>
                    )}
                    {mission.hasNFTReward && (
                      <div className="flex items-center gap-1 text-sm">
                        <Trophy size={14} className="text-purple-600 dark:text-purple-400" />
                        <span className="text-purple-600 dark:text-purple-400 font-medium">
                          NFT Reward
                        </span>
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    mission.isActive !== false 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                  }`}>
                    {mission.isActive !== false ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedMission(mission)}
                      className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 p-1"
                      title="View Details"
                    >
                      <Eye size={16} />
                    </button>
                    <button 
                      className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-300 p-1"
                      title="Settings"
                    >
                      <Settings size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="lg:hidden space-y-4 p-4">
        {filteredMissions.map((mission) => (
          <div key={mission._id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            {/* Header */}
            <div className="flex items-start gap-3 mb-3">
              {mission.image && (
                <img
                  src={mission.image}
                  alt={mission.title}
                  className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="font-medium text-gray-900 dark:text-white">
                  {mission.title}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {mission.subtitle}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedMission(mission)}
                  className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 p-1"
                >
                  <Eye size={16} />
                </button>
                <button className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-300 p-1">
                  <Settings size={16} />
                </button>
              </div>
            </div>

            {/* Type and Difficulty */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeColor(mission.type)}`}>
                  {mission.type === 'daily' ? <Calendar size={12} className="mr-1" /> : <Trophy size={12} className="mr-1" />}
                  {mission.type}
                </span>
                {renderStars(mission.stars)}
              </div>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                mission.isActive !== false 
                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                  : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
              }`}>
                {mission.isActive !== false ? 'Active' : 'Inactive'}
              </span>
            </div>

            {/* Requirement */}
            <div className="mb-3">
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Requirement</div>
              <div className="text-sm text-gray-900 dark:text-white">
                {getRequirementTypeLabel(mission.requirement?.type)}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Target: {mission.requirement?.target}
              </div>
            </div>

            {/* Rewards */}
            <div>
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Rewards</div>
              <div className="flex flex-wrap items-center gap-3">
                {mission.rewardCoins > 0 && (
                  <div className="flex items-center gap-1">
                    <Coins size={14} className="text-yellow-600 dark:text-yellow-400" />
                    <span className="text-sm font-medium text-yellow-600 dark:text-yellow-400">
                      {mission.rewardCoins}
                    </span>
                  </div>
                )}
                {mission.rewardXP > 0 && (
                  <div className="flex items-center gap-1">
                    <Award size={14} className="text-blue-600 dark:text-blue-400" />
                    <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                      {mission.rewardXP}
                    </span>
                  </div>
                )}
                {mission.hasNFTReward && (
                  <div className="flex items-center gap-1">
                    <Trophy size={14} className="text-purple-600 dark:text-purple-400" />
                    <span className="text-sm font-medium text-purple-600 dark:text-purple-400">
                      NFT
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredMissions.length === 0 && (
        <div className="p-8 text-center">
          <Trophy className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-600 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No missions found</h3>
          <p className="text-gray-500 dark:text-gray-400">
            {searchTerm || filterType !== 'all' || filterStars !== 'all' 
              ? 'Try adjusting your search or filters'
              : 'No missions have been created yet'
            }
          </p>
        </div>
      )}

      {/* Mission Details Modal */}
      {selectedMission && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Mission Details</h3>
                <button
                  onClick={() => setSelectedMission(null)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-1"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row items-start gap-4 mb-6">
                {selectedMission.image && (
                  <img
                    src={selectedMission.image}
                    alt={selectedMission.title}
                    className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    {selectedMission.title}
                  </h4>
                  <p className="text-gray-600 dark:text-gray-400 mb-2">
                    {selectedMission.subtitle}
                  </p>
                  {selectedMission.description && (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {selectedMission.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Type
                  </label>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeColor(selectedMission.type)}`}>
                    {selectedMission.type}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Difficulty
                  </label>
                  {renderStars(selectedMission.stars)}
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Requirement
                  </label>
                  <p className="text-sm text-gray-900 dark:text-white">
                    {getRequirementTypeLabel(selectedMission.requirement?.type)} ({selectedMission.requirement?.target})
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Status
                  </label>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    selectedMission.isActive !== false 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                  }`}>
                    {selectedMission.isActive !== false ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Rewards
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  {selectedMission.rewardCoins > 0 && (
                    <div className="flex items-center gap-2 px-3 py-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                      <Coins size={16} className="text-yellow-600 dark:text-yellow-400" />
                      <span className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                        {selectedMission.rewardCoins} Coins
                      </span>
                    </div>
                  )}
                  {selectedMission.rewardXP > 0 && (
                    <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <Award size={16} className="text-blue-600 dark:text-blue-400" />
                      <span className="text-sm font-medium text-blue-800 dark:text-blue-200">
                        {selectedMission.rewardXP} XP
                      </span>
                    </div>
                  )}
                  {selectedMission.hasNFTReward && (
                    <div className="flex items-center gap-2 px-3 py-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <Trophy size={16} className="text-purple-600 dark:text-purple-400" />
                      <span className="text-sm font-medium text-purple-800 dark:text-purple-200">
                        NFT Reward
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {selectedMission.nftRewardImage && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    NFT Reward Preview
                  </label>
                  <img
                    src={selectedMission.nftRewardImage}
                    alt="NFT Reward"
                    className="w-24 h-24 rounded-lg object-cover"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MissionTable;