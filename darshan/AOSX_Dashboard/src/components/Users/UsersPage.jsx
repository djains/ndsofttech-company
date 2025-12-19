import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Search, 
  Filter, 
  ChevronDown, 
  Users, 
  UserCheck, 
  UserX, 
  Trash2,
  Eye
} from 'lucide-react';
import { usersAPI } from '../../services/api';
import { useDebounce } from './hooks/useDebounce';
import { exportUsersToCSV, formatDate } from './utils/userUtils';
import UserStats from './components/UserStats';
import UserTable from './components/UserTable';
import UserPagination from './components/UserPagination';
import EditUserModal from './components/EditUserModal';
import UserDetailModal from './components/UserDetailModal';
import NotificationToast from './components/NotificationToast';

const UsersPage = () => {
  // State management
  const [users, setUsers] = useState([]);
  const [userStats, setUserStats] = useState({
    total: 0,
    active: 0,
    banned: 0,
    deleted: 0,
    newUsers: 0
  });
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false); // Separate loading state for table
  const [updatingStatus, setUpdatingStatus] = useState(null);
  const [savingUser, setSavingUser] = useState(false);
  const [notification, setNotification] = useState(null);
  
  // Search and filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const filterRef = useRef(null);
  
  // Modal state
  const [showUserDetail, setShowUserDetail] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(50);

  // Fetch users from API
  const fetchUsers = useCallback(async (isInitialLoad = false) => {
    try {
      // Use different loading states for initial load vs search/filter
      if (isInitialLoad) {
        setLoading(true);
      } else {
        setTableLoading(true);
      }
      
      const response = await usersAPI.getAllUsers({
        page: currentPage,
        limit: rowsPerPage,
        search: debouncedSearchTerm,
        status: statusFilter
      });

      if (response.success) {
        setUsers(response.data.users);
        setUserStats(response.data.stats);
        setTotalPages(response.data.pagination.totalPages);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
      setTableLoading(false);
    }
  }, [currentPage, rowsPerPage, debouncedSearchTerm, statusFilter]);

  useEffect(() => {
    // Determine if this is initial load or subsequent search/filter
    const isInitialLoad = users.length === 0 && loading;
    fetchUsers(isInitialLoad);
  }, [fetchUsers]);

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

  // Reset to first page when search term changes
  useEffect(() => {
    if (debouncedSearchTerm !== searchTerm) return;
    if (currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [debouncedSearchTerm, searchTerm, currentPage]);

  // Auto-hide notification after 3 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Memoized event handlers to prevent unnecessary re-renders
  const handleRefresh = useCallback(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleStatusChange = useCallback(async (userId, newStatus) => {
    try {
      setUpdatingStatus(userId);
      await usersAPI.updateUserStatus(userId, newStatus);
      fetchUsers();
    } catch (error) {
      console.error('Error updating user status:', error);
    } finally {
      setUpdatingStatus(null);
    }
  }, [fetchUsers]);

  const handleEditUser = useCallback((user) => {
    setEditingUser(user);
    setEditFormData({
      name: user.name || '',
      email: user.email || '',
      walletId: user.walletId || '',
      status: user.status || 'active',
      profilePicture: user.profilePicture || ''
    });
    setShowEditModal(true);
  }, []);

  const handleSaveUser = useCallback(async () => {
    try {
      setSavingUser(true);
      const response = await usersAPI.updateUser(editingUser._id, editFormData);
      if (response.success) {
        setNotification({ type: 'success', message: 'User updated successfully!' });
        setShowEditModal(false);
        setEditingUser(null);
        setEditFormData({});
        fetchUsers();
      } else {
        setNotification({ type: 'error', message: response.message || 'Failed to update user' });
      }
    } catch (error) {
      console.error('Error updating user:', error);
      setNotification({ type: 'error', message: error.response?.data?.message || 'Failed to update user' });
    } finally {
      setSavingUser(false);
    }
  }, [editingUser, editFormData, fetchUsers]);

  const handleCloseEditModal = useCallback(() => {
    setShowEditModal(false);
    setEditingUser(null);
    setEditFormData({});
  }, []);

  // Memoized handlers for search and filter
  const handleSearchChange = useCallback((value) => {
    setSearchTerm(value);
  }, []);

  const handleViewUser = useCallback((user) => {
    setShowUserDetail(user);
  }, []);

  const handleCloseUserDetail = useCallback(() => {
    setShowUserDetail(null);
  }, []);

  const handleNotificationClose = useCallback(() => {
    setNotification(null);
  }, []);

  // Memoized pagination handlers
  const handlePageChange = useCallback((page) => {
    setCurrentPage(page);
  }, []);

  const handleRowsPerPageChange = useCallback((rows) => {
    setRowsPerPage(rows);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-gray-200 dark:border-gray-600 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">User Management</h1>
          <p className="text-gray-600 dark:text-gray-300">Monitor and manage user accounts and activities</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => exportUsersToCSV(users, currentPage, rowsPerPage, formatDate)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Download CSV</span>
          </button>
          <button 
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50"
          >
            <svg className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Refresh Data</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <UserStats userStats={userStats} />

      {/* Users Table Section - Boxy Layout */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center">
              <Users size={20} color="white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">User Accounts</h2>
              <p className="text-sm text-gray-600 dark:text-gray-300">Manage user accounts and permissions</p>
            </div>
          </div>

          {/* Search and Filter Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 sm:flex-none sm:w-64">
              <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search wallet or user..."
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
                  {statusFilter === 'all' ? 'All Users' : 
                   statusFilter === 'active' ? 'Active Users' : 
                   statusFilter === 'banned' ? 'Banned Users' : 'Deleted Users'}
                </span>
                <ChevronDown size={14} className={`transition-transform duration-200 ${showFilters ? 'rotate-180' : ''}`} />
              </button>
              
              {showFilters && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl shadow-xl z-20 animate-in slide-in-from-top-2 duration-200 overflow-hidden">
                  <div className="p-1">
                    <button
                      onClick={() => { setStatusFilter('all'); setShowFilters(false); }}
                      className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                        statusFilter === 'all' 
                          ? 'bg-blue-50 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-700 shadow-sm' 
                          : 'hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Users size={16} className={statusFilter === 'all' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'} />
                        <span>All Users</span>
                      </div>
                    </button>
                    <button
                      onClick={() => { setStatusFilter('active'); setShowFilters(false); }}
                      className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                        statusFilter === 'active' 
                          ? 'bg-blue-50 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-700 shadow-sm' 
                          : 'hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <UserCheck size={16} className={statusFilter === 'active' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'} />
                        <span>Active Users</span>
                      </div>
                    </button>
                    <button
                      onClick={() => { setStatusFilter('banned'); setShowFilters(false); }}
                      className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                        statusFilter === 'banned' 
                          ? 'bg-blue-50 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-700 shadow-sm' 
                          : 'hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <UserX size={16} className={statusFilter === 'banned' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'} />
                        <span>Banned Users</span>
                      </div>
                    </button>
                    <button
                      onClick={() => { setStatusFilter('deleted'); setShowFilters(false); }}
                      className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                        statusFilter === 'deleted' 
                          ? 'bg-blue-50 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-700 shadow-sm' 
                          : 'hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Trash2 size={16} className={statusFilter === 'deleted' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'} />
                        <span>Deleted Users</span>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Table */}
        <UserTable 
          users={users}
          loading={tableLoading || loading}
          currentPage={currentPage}
          rowsPerPage={rowsPerPage}
          updatingStatus={updatingStatus}
          onStatusChange={handleStatusChange}
          onEditUser={handleEditUser}
          onViewUser={handleViewUser}
        />

        {/* Real-time indicator and pagination info */}
        {users.length > 0 && (
          <div className="mt-4 flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
            <span>Showing {users.length} of {userStats.total} users</span>
            <div className="flex items-center gap-2">
              <Eye size={14} />
              <span>Real-time data</span>
            </div>
          </div>
        )}
      </div>

      {/* Pagination */}
      <UserPagination 
        currentPage={currentPage}
        totalPages={totalPages}
        rowsPerPage={rowsPerPage}
        userStats={userStats}
        setCurrentPage={handlePageChange}
        setRowsPerPage={handleRowsPerPageChange}
      />

      {/* Modals */}
      {showEditModal && (
        <EditUserModal 
          user={editingUser}
          formData={editFormData}
          setFormData={setEditFormData}
          onSave={handleSaveUser}
          onClose={handleCloseEditModal}
          loading={savingUser}
        />
      )}

      {showUserDetail && (
        <UserDetailModal 
          user={showUserDetail}
          onClose={handleCloseUserDetail}
        />
      )}

      {/* Notification Toast */}
      {notification && (
        <NotificationToast 
          notification={notification}
          onClose={handleNotificationClose}
        />
      )}
    </div>
  );
};

export default UsersPage;