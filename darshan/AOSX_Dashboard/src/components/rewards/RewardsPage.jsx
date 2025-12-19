import { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Gift, 
  Crown, 
  Calendar, 
  Users, 
  TrendingUp, 
  Award,
  RefreshCw,
  Search,
  Filter,
  ChevronDown,
  Eye,
  Clock,
  Coins,
  Mail,
  X,
  BarChart3
} from 'lucide-react';
import { rewardsAPI } from '../../services/api';
import { useDebounce } from '../hooks/useDebounce';
import RewardsPagination from './RewardsPagination';

const RewardsPage = () => {
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [rewardsStats, setRewardsStats] = useState({
    totalClaims: 0,
    totalUsers: 0,
    premiumUsers: 0,
    totalTokensDistributed: 0,
    totalNFTsDistributed: 0,
    todaysClaims: 0
  });
  const [recentClaims, setRecentClaims] = useState([]);
  const [rewardsMaster, setRewardsMaster] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [showNFTModal, setShowNFTModal] = useState(false);
  const [nftDistribution, setNftDistribution] = useState([]);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(50);
  
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const filterRef = useRef(null);

  const fetchRewardsData = useCallback(async (isInitialLoad = false) => {
    try {
      if (isInitialLoad) {
        setLoading(true);
      } else {
        setTableLoading(true);
      }

      const [statsData, claimsData, masterData] = await Promise.all([
        rewardsAPI.getStats(),
        rewardsAPI.getRecentClaims({
          page: currentPage,
          limit: rowsPerPage,
          search: debouncedSearchTerm,
          rewardType: filterType
        }),
        rewardsAPI.getMasterRewards()
      ]);

      if (statsData.success) {
        setRewardsStats(statsData.data);
      } else {
        // Set empty stats if backend is not available
        setRewardsStats({
          totalClaims: 0,
          totalUsers: 0,
          premiumUsers: 0,
          totalTokensDistributed: 0,
          totalNFTsDistributed: 0,
          todaysClaims: 0
        });
      }
      if (claimsData.success) {
        setRecentClaims(claimsData.data.claims || claimsData.data);
        if (claimsData.data.pagination) {
          setTotalPages(claimsData.data.pagination.totalPages);
          setTotalItems(claimsData.data.pagination.totalItems);
        }
      }
      if (masterData.success) {
        setRewardsMaster(masterData.data);
      }
    } catch (error) {
      console.error('Error fetching rewards data:', error);
    } finally {
      setLoading(false);
      setTableLoading(false);
    }
  }, [currentPage, rowsPerPage, debouncedSearchTerm, filterType]);

  const fetchNFTDistribution = async () => {
    try {
      const nftData = await rewardsAPI.getNFTDistribution();
      if (nftData.success) {
        setNftDistribution(nftData.data.distribution);
      }
    } catch (error) {
      console.error('Error fetching NFT distribution:', error);
    }
  };

  const handleNFTStatsClick = async () => {
    await fetchNFTDistribution();
    setShowNFTModal(true);
  };

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchRewardsData();
    setRefreshing(false);
  }, [fetchRewardsData]);

  // Pagination handlers
  const handlePageChange = useCallback((page) => {
    setCurrentPage(page);
  }, []);

  const handleRowsPerPageChange = useCallback((rows) => {
    setRowsPerPage(rows);
    setCurrentPage(1); // Reset to first page when changing rows per page
  }, []);

  const handleSearchChange = useCallback((value) => {
    setSearchTerm(value);
  }, []);

  const handleFilterChange = useCallback((filter) => {
    setFilterType(filter);
    setShowFilters(false);
  }, []);

  useEffect(() => {
    const isInitialLoad = recentClaims.length === 0 && loading;
    fetchRewardsData(isInitialLoad);
  }, [fetchRewardsData]);

  // Reset to first page when search term or filter changes
  useEffect(() => {
  setCurrentPage(1);
}, [debouncedSearchTerm, filterType]);


  // Close filter dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setShowFilters(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const statsCards = [
    {
      title: 'Total Claims',
      value: loading ? '...' : rewardsStats.totalClaims.toLocaleString(),
      change: `${rewardsStats.todaysClaims || 0} today`,
      icon: Gift,
      color: 'blue',
      gradient: 'from-blue-500 to-blue-600'
    },

    {
      title: 'Tokens Distributed',
      value: loading ? '...' : `${((rewardsStats.totalTokensDistributed || 0) )} AOSX`,
      change: 'AOSX tokens',
      icon: Coins,
      color: 'yellow',
      gradient: 'from-yellow-500 to-yellow-600'
    },
    {
      title: 'NFTs Distributed',
      value: loading ? '...' : (rewardsStats.totalNFTsDistributed || 0).toLocaleString(),
      change: 'Unique rewards',
      icon: Award,
      color: 'purple',
      gradient: 'from-purple-500 to-purple-600',
      onClick: handleNFTStatsClick,
      clickable: true
    }
  ];

  if (loading) {
    return (
      <div className="p-8">
        {/* Header Skeleton */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="h-8 w-64 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-2"></div>
            <div className="h-4 w-96 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          </div>
          <div className="h-10 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
        </div>

        {/* Stats Cards Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[...Array(4)].map((_, index) => (
            <div key={index} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-2"></div>
                  <div className="h-8 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-1"></div>
                  <div className="h-3 w-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </div>
                <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse"></div>
              </div>
            </div>
          ))}
        </div>

        {/* Content Skeleton */}
        <div className="space-y-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="h-6 w-48 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-4"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {[...Array(2)].map((_, index) => (
                <div key={index} className="space-y-3">
                  <div className="h-5 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-4"></div>
                  {[...Array(7)].map((_, i) => (
                    <div key={i} className="h-16 bg-gray-100 dark:bg-gray-700 rounded-lg animate-pulse"></div>
                  ))}
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="h-6 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-6"></div>
            <div className="space-y-4">
              {[...Array(5)].map((_, index) => (
                <div key={index} className="h-12 bg-gray-100 dark:bg-gray-700 rounded animate-pulse"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Rewards Management</h1>
          <p className="text-gray-600 dark:text-gray-300">Monitor daily rewards system and user claims</p>
        </div>
        <button 
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statsCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div 
              key={index} 
              className={`bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 ${stat.clickable ? 'cursor-pointer hover:ring-2 hover:ring-purple-500 hover:border-purple-500' : ''}`}
              onClick={stat.onClick}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">{stat.title}</h3>
                  <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1 leading-tight">{stat.value}</div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{stat.change}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 bg-gradient-to-r ${stat.gradient} ${stat.clickable ? 'hover:scale-110' : ''} transition-transform duration-200`}>
                  <Icon size={24} color="white" />
                  {stat.clickable && (
                    <BarChart3 size={12} className="absolute -bottom-1 -right-1 bg-white text-purple-600 rounded-full p-0.5" />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Rewards Master Configuration */}
      

      {/* Recent Claims */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-green-500 to-green-600 flex items-center justify-center">
              <TrendingUp size={20} color="white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Recent Claims</h2>
              <p className="text-sm text-gray-600 dark:text-gray-300">Latest reward claims from users</p>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 sm:flex-none sm:w-64">
              <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search wallet, email, name, or NFT..."
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              />
            </div>
            
            <div className="relative" ref={filterRef}>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 transition-all duration-200 w-full sm:w-auto ${showFilters ? 'ring-2 ring-blue-500 border-blue-500' : ''}`}
              >
                <Filter size={16} />
                <span className="text-sm font-medium">
                  {filterType === 'all' ? 'All Claims' : filterType === 'free' ? 'Free Rewards' : 'Premium Rewards'}
                </span>
                <ChevronDown size={14} className={`transition-transform duration-200 ${showFilters ? 'rotate-180' : ''}`} />
              </button>
              
              {showFilters && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg z-20 animate-in slide-in-from-top-2 duration-200">
                  <div className="p-2">
                    <button
                      onClick={() => handleFilterChange('all')}
                      className={`w-full text-left px-3 py-2 rounded text-sm transition-colors duration-200 ${filterType === 'all' ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300' : 'hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'}`}
                    >
                      All Claims
                    </button>
                    <button
                      onClick={() => handleFilterChange('free')}
                      className={`w-full text-left px-3 py-2 rounded text-sm transition-colors duration-200 ${filterType === 'free' ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300' : 'hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'}`}
                    >
                      <div className="flex items-center gap-2">
                        <Gift size={12} />
                        Free Rewards
                      </div>
                    </button>
                    <button
                      onClick={() => handleFilterChange('pass')}
                      className={`w-full text-left px-3 py-2 rounded text-sm transition-colors duration-200 ${filterType === 'pass' ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300' : 'hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'}`}
                    >
                      <div className="flex items-center gap-2">
                        <Crown size={12} />
                        Premium Rewards
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Claims Table - Desktop */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide text-xs">User</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide text-xs">Email</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide text-xs">Day</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide text-xs">Type</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide text-xs">Tokens</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide text-xs">NFT</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide text-xs">Claimed</th>
              </tr>
            </thead>
            <tbody>
              {tableLoading ? (
                [...Array(rowsPerPage)].map((_, index) => (
                  <tr key={index} className="border-b border-gray-100 dark:border-gray-700">
                    <td colSpan="7" className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse"></div>
                        <div className="flex-1">
                          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-1"></div>
                          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-2/3"></div>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              ) : recentClaims.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-8 text-gray-500 dark:text-gray-400">
                    {searchTerm || filterType !== 'all' ? 'No claims match your filters' : 'No recent claims found'}
                  </td>
                </tr>
              ) : (
                recentClaims.map((claim, index) => (
                  <tr key={index} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-semibold">
    {claim.userName
      ? claim.userName.slice(0, 2).toUpperCase()
      : claim.walletId.slice(0, 2).toUpperCase()}
  </div>

  <div>
    <p className="font-medium text-gray-900 dark:text-white text-sm">
      {claim.userName || claim.walletId}
    </p>

    <p className="text-xs text-gray-500 dark:text-gray-400">
      {claim.walletId}
    </p>
  </div>
</div>

                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <Mail size={14} className="text-gray-400" />
                        <span className="text-sm text-gray-900 dark:text-white">
                          {claim.email || 'No email'}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                        Day {claim.day}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        claim.rewardType === 'free' 
                          ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200' 
                          : 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
                      }`}>
                        {claim.rewardType === 'free' ? (
                          <>
                            <Gift size={12} className="mr-1" />
                            Free
                          </>
                        ) : (
                          <>
                            <Crown size={12} className="mr-1" />
                            Premium
                          </>
                        )}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {claim.tokensAwarded} AOSX
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      {claim.nftName ? (
                        <div className="flex items-center gap-2">
                          {claim.nftImageurl && (
                            <img 
                              src={claim.nftImageurl} 
                              alt={claim.nftName}
                              className="w-8 h-8 rounded object-cover"
                            />
                          )}
                          <span className="text-sm text-purple-600 dark:text-purple-400 font-medium">
                            {claim.nftName}
                          </span>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-sm">No NFT</span>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        <div className="flex items-center gap-1 mb-1">
                          <Clock size={12} />
                          {new Date(claim.claimedAt).toLocaleDateString()}
                        </div>
                        <div className="text-xs">
                          {new Date(claim.claimedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Claims Cards - Mobile */}
        <div className="lg:hidden space-y-4">
          {tableLoading ? (
            [...Array(rowsPerPage)].map((_, index) => (
              <div key={index} className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-2"></div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-2/3"></div>
                    </div>
                  </div>
                  <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-16"></div>
                </div>
              </div>
            ))
          ) : recentClaims.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              {searchTerm || filterType !== 'all' ? 'No claims match your filters' : 'No recent claims found'}
            </div>
          ) : (
            recentClaims.map((claim, index) => (
              <div key={index} className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-semibold">
                      {claim.walletId.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white text-sm">
                        {claim.userName || `${claim.walletId.slice(0, 8)}...${claim.walletId.slice(-4)}`}
                      </p>
                      <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 mb-1">
                        <Mail size={10} />
                        {claim.email || 'No email'}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                          Day {claim.day}
                        </span>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                          claim.rewardType === 'free' 
                            ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200' 
                            : 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
                        }`}>
                          {claim.rewardType === 'free' ? (
                            <>
                              <Gift size={10} className="mr-1" />
                              Free
                            </>
                          ) : (
                            <>
                              <Crown size={10} className="mr-1" />
                              Premium
                            </>
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900 dark:text-white text-lg">
                      {claim.tokensAwarded} AOSX
                    </p>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      <div className="flex items-center gap-1">
                        <Clock size={10} />
                        {new Date(claim.claimedAt).toLocaleDateString()}
                      </div>
                      <div className="ml-3">
                        {new Date(claim.claimedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                </div>
                
                {claim.nftName && (
                  <div className="flex items-center gap-2 pt-3 border-t border-gray-200 dark:border-gray-600">
                    {claim.nftImageurl && (
                      <img 
                        src={claim.nftImageurl} 
                        alt={claim.nftName}
                        className="w-8 h-8 rounded object-cover"
                      />
                    )}
                    <span className="text-sm text-purple-600 dark:text-purple-400 font-medium">
                      {claim.nftName}
                    </span>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {recentClaims.length > 0 && (
          <div className="mt-4 flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
            <span>Showing {((currentPage - 1) * rowsPerPage) + 1}-{Math.min(currentPage * rowsPerPage, totalItems)} of {totalItems} claims</span>
            <div className="flex items-center gap-2">
              <Eye size={14} />
              <span>Real-time data</span>
            </div>
          </div>
        )}
      </div>

      {/* Pagination */}
      {recentClaims.length > 0 && (
        <RewardsPagination 
          currentPage={currentPage}
          totalPages={totalPages}
          rowsPerPage={rowsPerPage}
          totalItems={totalItems}
          setCurrentPage={handlePageChange}
          setRowsPerPage={handleRowsPerPageChange}
        />
      )}

      {/* NFT Distribution Modal */}
      {showNFTModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-4xl w-full max-h-[80vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-purple-500 to-purple-600 flex items-center justify-center">
                  <Award size={20} color="white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">NFT Distribution</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Breakdown by template ID</p>
                </div>
              </div>
              <button
                onClick={() => setShowNFTModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X size={20} className="text-gray-500 dark:text-gray-400" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {nftDistribution.length === 0 ? (
                <div className="text-center py-8">
                  <Award size={48} className="mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">No NFT distribution data available</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {nftDistribution.map((nft, index) => (
                    <div key={nft._id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          {nft.nftImageurl ? (
                            <img 
                              src={nft.nftImageurl} 
                              alt={nft.nftName}
                              className="w-12 h-12 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-purple-400 to-purple-600 flex items-center justify-center">
                              <Award size={24} color="white" />
                            </div>
                          )}
                          {/* <div className="absolute -top-2 -right-2 bg-purple-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                            {index + 1}
                          </div> */}
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-white">
                            {nft.nftName || nft._id}
                          </h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Template ID: {nft._id}
                          </p>
                          <p className="text-xs text-gray-400 dark:text-gray-500">
                            Last claimed: {new Date(nft.lastClaimed).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                          {nft.count}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          distributed
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-600 dark:text-gray-300">
                  Total NFTs distributed: <span className="font-semibold">{nftDistribution.reduce((sum, nft) => sum + nft.count, 0)}</span>
                </div>
                <button
                  onClick={() => setShowNFTModal(false)}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RewardsPage;