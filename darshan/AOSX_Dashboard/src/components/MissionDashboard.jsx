import { useState, useEffect } from 'react';
import { BarChart3, Table, Users } from 'lucide-react';
import MissionStats from './MissionStats';
import MissionTable from './MissionTable';
import MissionAnalytics from './MissionAnalytics';
import Missions from './Missions';

const MissionDashboard = () => {
  const [activeTab, setActiveTab] = useState(() => {
    const saved = localStorage.getItem('mission-dashboard-active-tab');
    return saved || 'overview';
  });

  // Save active tab to localStorage
  useEffect(() => {
    localStorage.setItem('mission-dashboard-active-tab', activeTab);
  }, [activeTab]);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'missions', label: 'Mission Management', icon: Table },
    { id: 'users', label: 'User Missions', icon: Users },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-4 sm:space-y-6">
            <MissionStats />
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <button 
                    onClick={() => setActiveTab('missions')}
                    className="w-full flex items-center gap-3 p-3 text-left bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg transition-colors"
                  >
                    <Table className="text-green-600 dark:text-green-400 flex-shrink-0" size={20} />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-green-900 dark:text-green-100">Manage Missions</p>
                      <p className="text-sm text-green-600 dark:text-green-400 truncate">View and edit existing missions</p>
                    </div>
                  </button>
                  <button 
                    onClick={() => setActiveTab('users')}
                    className="w-full flex items-center gap-3 p-3 text-left bg-orange-50 dark:bg-orange-900/20 hover:bg-orange-100 dark:hover:bg-orange-900/30 rounded-lg transition-colors"
                  >
                    <Users className="text-orange-600 dark:text-orange-400 flex-shrink-0" size={20} />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-orange-900 dark:text-orange-100">User Missions</p>
                      <p className="text-sm text-orange-600 dark:text-orange-400 truncate">Monitor user mission progress</p>
                    </div>
                  </button>
                  <button 
                    onClick={() => setActiveTab('analytics')}
                    className="w-full flex items-center gap-3 p-3 text-left bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded-lg transition-colors"
                  >
                    <BarChart3 className="text-purple-600 dark:text-purple-400 flex-shrink-0" size={20} />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-purple-900 dark:text-purple-100">View Analytics</p>
                      <p className="text-sm text-purple-600 dark:text-purple-400 truncate">Mission performance and statistics</p>
                    </div>
                  </button>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Mission Types</h3>
                <div className="space-y-3 sm:space-y-4">
                  <div className="flex items-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-sm font-bold">📅</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-green-900 dark:text-green-100">Daily Missions</p>
                        <p className="text-sm text-green-600 dark:text-green-400">Reset every 24 hours</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-sm font-bold">🏆</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-purple-900 dark:text-purple-100">Weekly Missions</p>
                        <p className="text-sm text-purple-600 dark:text-purple-400">Reset every Monday</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 bg-yellow-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-sm font-bold">🎁</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-yellow-900 dark:text-yellow-100">NFT Rewards</p>
                        <p className="text-sm text-yellow-600 dark:text-yellow-400">Special weekly rewards</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'missions':
        return <MissionTable />;
      case 'users':
        return <Missions />;
      case 'analytics':
        return <MissionAnalytics />;
      default:
        return null;
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 lg:mb-8">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-1">Mission Control</h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300">Manage missions, monitor user progress, and analyze performance</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 lg:mb-8">
        <div className="flex flex-wrap gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-md text-xs sm:text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                <Icon size={16} />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">
                  {tab.id === 'overview' ? 'Overview' : 
                   tab.id === 'missions' ? 'Missions' : 
                   tab.id === 'users' ? 'Users' : 'Analytics'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="min-h-0">
        {renderContent()}
      </div>
    </div>
  );
};

export default MissionDashboard;