import { useState, useEffect } from 'react';
import { Search, RefreshCw, Eye, CheckCircle, XCircle, Clock, Trophy, Coins, Award, Target } from 'lucide-react';
import { usersAPI, missionsAPI } from '../services/api';

const Missions = () => {
  const [userMissions, setUserMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedUser, setSelectedUser] = useState(null);
  const itemsPerPage = 20;

  useEffect(() => {
    fetchUserMissions();
  }, [currentPage]);

  // Listen for refresh events from parent component
  useEffect(() => {
    const handleRefresh = () => {
      fetchUserMissions();
    };

    window.addEventListener('refreshMissionData', handleRefresh);
    return () => window.removeEventListener('refreshMissionData', handleRefresh);
  }, []);

  const fetchUserMissions = async () => {
    try {
      setLoading(true);
      
      // Get all users first
      const usersResponse = await usersAPI.getAllUsers({ 
        page: currentPage, 
        limit: itemsPerPage 
      });
      
      if (!usersResponse.success || !usersResponse.data?.users) {
        setUserMissions([]);
        return;
      }

      const users = usersResponse.data.users;
      setTotalPages(Math.ceil(usersResponse.data.pagination.total / itemsPerPage));

      // Get missions for each user
      const userMissionPromises = users.map(async (user, index) => {
        try {
          // Skip users without walletId
          if (!user.walletId) {
            console.warn(`User at index ${index} has no walletId:`, user);
            return {
              sno: (currentPage - 1) * itemsPerPage + index + 1,
              walletId: 'N/A',
              status: user.status || 'inactive',
              totalMissions: 0,
              completedMissions: 0,
              claimedMissions: 0,
              completionRate: 0,
              dailyMissions: 0,
              weeklyMissions: 0,
              completedDaily: 0,
              completedWeekly: 0,
              totalCoins: 0,
              totalXP: 0,
              nftRewards: 0,
              completedMissionTitles: [],
              inProgressMissions: [],
              missions: []
            };
          }

          const missionsResponse = await missionsAPI.getUserMissions(user.walletId);
          const missions = missionsResponse.missions || [];
          
          // Calculate detailed mission stats
          const totalMissions = missions.length;
          const completedMissions = missions.filter(m => m.completed).length;
          const claimedMissions = missions.filter(m => m.claimed).length;
          
          // Calculate rewards
          const totalCoins = missions
            .filter(m => m.claimed)
            .reduce((sum, m) => sum + (m.rewardCoins || 0), 0);
          const totalXP = missions
            .filter(m => m.claimed)
            .reduce((sum, m) => sum + (m.rewardXP || 0), 0);
          const nftRewards = missions.filter(m => m.claimed && m.hasNFTReward).length;
          
          // Get mission progress details
          const dailyMissions = missions.filter(m => m.type === 'daily');
          const weeklyMissions = missions.filter(m => m.type === 'weekly');
          
          const completedDaily = dailyMissions.filter(m => m.completed).length;
          const completedWeekly = weeklyMissions.filter(m => m.completed).length;
          
          // Get specific mission completions
          const completedMissionTitles = missions
            .filter(m => m.completed)
            .map(m => m.title)
            .slice(0, 3); // Show first 3 completed missions
          
          // Get in-progress missions
          const inProgressMissions = missions
            .filter(m => !m.completed && m.progress > 0)
            .map(m => ({
              title: m.title,
              progress: m.progress,
              target: m.requirement?.target || 100,
              percentage: m.progressPercentage || 0
            }))
            .slice(0, 2); // Show first 2 in-progress missions
          
          return {
            sno: (currentPage - 1) * itemsPerPage + index + 1,
            walletId: user.walletId,
            status: user.status || 'active',
            
            // Mission completion stats
            totalMissions,
            completedMissions,
            claimedMissions,
            completionRate: totalMissions > 0 ? Math.round((completedMissions / totalMissions) * 100) : 0,
            
            // Mission type breakdown
            dailyMissions: dailyMissions.length,
            weeklyMissions: weeklyMissions.length,
            completedDaily,
            completedWeekly,
            
            // Rewards earned
            totalCoins,
            totalXP,
            nftRewards,
            
            // Mission details
            completedMissionTitles,
            inProgressMissions,
            
            // Full missions data for modal
            missions: missions
          };
        } catch (error) {
          console.error(`Error fetching missions for user ${user.walletId}:`, error);
          console.error('User object:', user);
          return {
            sno: (currentPage - 1) * itemsPerPage + index + 1,
            walletId: user.walletId,
            status: user.status || 'active',
            totalMissions: 0,
            completedMissions: 0,
            claimedMissions: 0,
            completionRate: 0,
            dailyMissions: 0,
            weeklyMissions: 0,
            completedDaily: 0,
            completedWeekly: 0,
            totalCoins: 0,
            totalXP: 0,
            nftRewards: 0,
            completedMissionTitles: [],
            inProgressMissions: [],
            missions: []
          };
        }
      });

      const results = await Promise.all(userMissionPromises);
      setUserMissions(results);
    } catch (error) {
      console.error('Error fetching user missions:', error);
      setUserMissions([]);
    } finally {
      setLoading(false);
    }
  };

  // Filter missions based on search and filters
  const filteredMissions = userMissions
    .filter(userMission => {
      // Skip users without valid walletId
      if (!userMission.walletId || userMission.walletId === 'N/A') {
        return false;
      }
      
      const matchesSearch = userMission.walletId.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || userMission.status === filterStatus;
      
      return matchesSearch && matchesStatus;
    })
    .map((userMission, index) => ({
      ...userMission,
      sno: index + 1 // Recalculate S.No for filtered results
    }));

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200', icon: CheckCircle },
      inactive: { color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200', icon: XCircle },
      banned: { color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200', icon: XCircle },
      deleted: { color: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200', icon: XCircle }
    };
    
    const config = statusConfig[status] || statusConfig.active;
    const Icon = config.icon;
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <Icon size={12} className="mr-1" />
        {status}
      </span>
    );
  };

  const getCompletionColor = (rate) => {
    if (rate >= 80) return 'text-green-600 dark:text-green-400';
    if (rate >= 50) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  // Generate consistent color for wallet ID based on hash
  const getWalletIdColor = (walletId) => {
    const colors = [
      'text-blue-600 dark:text-blue-400',
      'text-green-600 dark:text-green-400', 
      'text-purple-600 dark:text-purple-400',
      'text-pink-600 dark:text-pink-400',
      'text-indigo-600 dark:text-indigo-400',
      'text-teal-600 dark:text-teal-400',
      'text-orange-600 dark:text-orange-400',
      'text-cyan-600 dark:text-cyan-400'
    ];
    
    // Simple hash function to get consistent color for same wallet ID
    let hash = 0;
    for (let i = 0; i < walletId.length; i++) {
      hash = ((hash << 5) - hash + walletId.charCodeAt(i)) & 0xffffffff;
    }
    return colors[Math.abs(hash) % colors.length];
  };

  if (loading) {
    return (
      <div className="p-8">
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
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 lg:mb-8">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-1">User Missions</h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300">Monitor user mission progress and completion</p>
        </div>
        <button 
          onClick={fetchUserMissions} 
          className="flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg w-full sm:w-auto"
        >
          <RefreshCw size={16} />
          <span className="whitespace-nowrap">Refresh Data</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 mb-4 sm:mb-6">
        <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-col gap-3">
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Search by wallet ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-2">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent min-w-0 sm:min-w-[120px]"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="banned">Banned</option>
              </select>
            </div>
          </div>
        </div>

        {/* Desktop Table View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  S.No
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Wallet ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Mission Progress
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Completed Missions
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Rewards Earned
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
              {filteredMissions.map((userMission) => (
                <tr key={userMission.walletId} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {userMission.sno}
                  </td>
                  <td className="px-6 py-4">
                    <div className={`text-sm font-medium ${getWalletIdColor(userMission.walletId)}`}>
                      {userMission.walletId.slice(0, 8)}...{userMission.walletId.slice(-6)}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-900 dark:text-white">
                          Daily: {userMission.completedDaily}/{userMission.dailyMissions}
                        </span>
                        <span className="text-sm text-gray-900 dark:text-white">
                          Weekly: {userMission.completedWeekly}/{userMission.weeklyMissions}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${userMission.completionRate}%` }}
                        ></div>
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {userMission.completionRate}% complete
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      {userMission.completedMissionTitles.length > 0 ? (
                        userMission.completedMissionTitles.map((title, index) => (
                          <div key={index} className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                            <CheckCircle size={12} />
                            {title}
                          </div>
                        ))
                      ) : (
                        <div className="text-xs text-gray-500 dark:text-gray-400">No missions completed</div>
                      )}
                      {userMission.completedMissions > 3 && (
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          +{userMission.completedMissions - 3} more
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-sm">
                        <Coins size={14} className="text-yellow-600 dark:text-yellow-400" />
                        <span className="font-medium text-yellow-600 dark:text-yellow-400">
                          {userMission.totalCoins.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-sm">
                        <Award size={14} className="text-blue-600 dark:text-blue-400" />
                        <span className="font-medium text-blue-600 dark:text-blue-400">
                          {userMission.totalXP.toLocaleString()} XP
                        </span>
                      </div>
                      {userMission.nftRewards > 0 && (
                        <div className="flex items-center gap-1 text-sm">
                          <Trophy size={14} className="text-purple-600 dark:text-purple-400" />
                          <span className="font-medium text-purple-600 dark:text-purple-400">
                            {userMission.nftRewards} NFTs
                          </span>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(userMission.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => setSelectedUser(userMission)}
                      className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 p-1"
                      title="View Details"
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="lg:hidden space-y-4">
          {filteredMissions.map((userMission) => (
            <div key={userMission.walletId} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              {/* Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">#{userMission.sno}</span>
                  <div className={`text-sm font-medium ${getWalletIdColor(userMission.walletId)}`}>
                    {userMission.walletId.slice(0, 6)}...{userMission.walletId.slice(-4)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusBadge(userMission.status)}
                  <button
                    onClick={() => setSelectedUser(userMission)}
                    className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 p-1"
                  >
                    <Eye size={16} />
                  </button>
                </div>
              </div>

              {/* Mission Progress */}
              <div className="mb-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Mission Progress</span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">{userMission.completionRate}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2 mb-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: `${userMission.completionRate}%` }}
                  ></div>
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-600 dark:text-gray-400">
                  <span>Daily: {userMission.completedDaily}/{userMission.dailyMissions}</span>
                  <span>Weekly: {userMission.completedWeekly}/{userMission.weeklyMissions}</span>
                </div>
              </div>

              {/* Rewards */}
              <div className="mb-3">
                <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Rewards Earned</div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Coins size={14} className="text-yellow-600 dark:text-yellow-400" />
                    <span className="text-sm font-medium text-yellow-600 dark:text-yellow-400">
                      {userMission.totalCoins.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Award size={14} className="text-blue-600 dark:text-blue-400" />
                    <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                      {userMission.totalXP.toLocaleString()}
                    </span>
                  </div>
                  {userMission.nftRewards > 0 && (
                    <div className="flex items-center gap-1">
                      <Trophy size={14} className="text-purple-600 dark:text-purple-400" />
                      <span className="text-sm font-medium text-purple-600 dark:text-purple-400">
                        {userMission.nftRewards}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Completed Missions */}
              {userMission.completedMissionTitles.length > 0 && (
                <div>
                  <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Recent Completions</div>
                  <div className="space-y-1">
                    {userMission.completedMissionTitles.slice(0, 2).map((title, index) => (
                      <div key={index} className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                        <CheckCircle size={10} />
                        {title}
                      </div>
                    ))}
                    {userMission.completedMissions > 2 && (
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        +{userMission.completedMissions - 2} more completed
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredMissions.length === 0 && (
          <div className="p-8 text-center">
            <Clock className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-600 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No mission data found</h3>
            <p className="text-gray-500 dark:text-gray-400">
              {searchTerm || filterStatus !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'No users with mission data available'
              }
            </p>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-4 sm:px-6 py-3 border-t border-gray-200 dark:border-gray-700">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="text-sm text-gray-700 dark:text-gray-300 text-center sm:text-left">
                Showing page {currentPage} of {totalPages}
              </div>
              <div className="flex justify-center sm:justify-end gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-2 text-sm bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded disabled:opacity-50 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-2 text-sm bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded disabled:opacity-50 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* User Mission Details Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Mission Details</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Wallet: <span className={getWalletIdColor(selectedUser.walletId)}>{selectedUser.walletId}</span>
                  </p>
                </div>
                <button
                  onClick={() => setSelectedUser(null)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  ✕
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {/* Summary Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="text-blue-600 dark:text-blue-400" size={20} />
                    <span className="font-medium text-blue-900 dark:text-blue-100">Total Progress</span>
                  </div>
                  <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {selectedUser.completionRate}%
                  </div>
                  <div className="text-sm text-blue-600 dark:text-blue-400">
                    {selectedUser.completedMissions}/{selectedUser.totalMissions} completed
                  </div>
                </div>
                
                <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Coins className="text-yellow-600 dark:text-yellow-400" size={20} />
                    <span className="font-medium text-yellow-900 dark:text-yellow-100">Coins Earned</span>
                  </div>
                  <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                    {selectedUser.totalCoins.toLocaleString()}
                  </div>
                  <div className="text-sm text-yellow-600 dark:text-yellow-400">
                    {selectedUser.totalXP.toLocaleString()} XP earned
                  </div>
                </div>
                
                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Trophy className="text-purple-600 dark:text-purple-400" size={20} />
                    <span className="font-medium text-purple-900 dark:text-purple-100">NFT Rewards</span>
                  </div>
                  <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                    {selectedUser.nftRewards}
                  </div>
                  <div className="text-sm text-purple-600 dark:text-purple-400">
                    NFTs claimed
                  </div>
                </div>
              </div>

              {/* Mission Breakdown */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Completed Missions */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Completed Missions ({selectedUser.completedMissions})
                  </h4>
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {selectedUser.missions
                      .filter(m => m.completed)
                      .map((mission, index) => (
                        <div key={index} className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="font-medium text-green-900 dark:text-green-100">
                                {mission.title}
                              </div>
                              <div className="text-sm text-green-600 dark:text-green-400">
                                {mission.subtitle}
                              </div>
                              <div className="flex items-center gap-2 mt-1">
                                {mission.rewardCoins > 0 && (
                                  <span className="text-xs bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200 px-2 py-1 rounded">
                                    {mission.rewardCoins} coins
                                  </span>
                                )}
                                {mission.rewardXP > 0 && (
                                  <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
                                    {mission.rewardXP} XP
                                  </span>
                                )}
                                {mission.hasNFTReward && (
                                  <span className="text-xs bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200 px-2 py-1 rounded">
                                    NFT
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
                              <CheckCircle size={16} />
                              {mission.claimed ? 'Claimed' : 'Ready to claim'}
                            </div>
                          </div>
                        </div>
                      ))}
                    {selectedUser.missions.filter(m => m.completed).length === 0 && (
                      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        No missions completed yet
                      </div>
                    )}
                  </div>
                </div>

                {/* In Progress Missions */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    In Progress Missions
                  </h4>
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {selectedUser.missions
                      .filter(m => !m.completed)
                      .map((mission, index) => (
                        <div key={index} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <div className="font-medium text-gray-900 dark:text-white">
                                {mission.title}
                              </div>
                              <div className="text-sm text-gray-600 dark:text-gray-400">
                                {mission.subtitle}
                              </div>
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              {mission.progressPercentage || 0}%
                            </div>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2 mb-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full" 
                              style={{ width: `${mission.progressPercentage || 0}%` }}
                            ></div>
                          </div>
                          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                            <span>
                              {mission.progress || 0} / {mission.requirement?.target || 0}
                            </span>
                            <span className={`px-2 py-1 rounded ${
                              mission.type === 'daily' 
                                ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200'
                                : 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200'
                            }`}>
                              {mission.type}
                            </span>
                          </div>
                        </div>
                      ))}
                    {selectedUser.missions.filter(m => !m.completed).length === 0 && (
                      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        All missions completed!
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Missions;