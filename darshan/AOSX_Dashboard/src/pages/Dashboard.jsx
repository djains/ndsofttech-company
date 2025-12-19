import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import DashboardStats from '../components/DashboardStats';
import ActivityChart from '../components/ActivityChart';
import UsersPage from '../components/Users';
import MissionDashboard from '../components/MissionDashboard';
import RewardsPage from '../components/rewards/RewardsPage';
import PremiumLeaderboard from '../components/PremiumLeaderboard';

const Dashboard = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeItem, setActiveItem] = useState("dashboard");

  const handleRefresh = () => {
    // Refresh dashboard data
    console.log("Refreshing dashboard data...");
  };

  const renderContent = () => {
    switch (activeItem) {
      case "dashboard":
        return (
          <div className="p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                  Dashboard
                </h1>
                <p className="text-gray-600 dark:text-gray-300">
                  Overview of your AOSX platform
                </p>
              </div>
              <button
                onClick={handleRefresh}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
              >
                <RefreshCw size={16} />
                <span>Refresh Stats</span>
              </button>
            </div>
            <DashboardStats />
            <ActivityChart />
          </div>
        );
      case "users":
        return (
          <div className="p-0">
            <UsersPage />
          </div>
        );
      case "stake":
        return (
          <div className="p-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                Stake
              </h1>
              <p className="text-gray-600 dark:text-gray-300">
                Monitor staking activities and rewards
              </p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-sm border border-gray-200 dark:border-gray-700 text-center">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Staking Dashboard
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                This section would show staking pools, user stakes, and reward
                distributions.
              </p>
            </div>
          </div>
        );
      case "leaderboard":
        return (
          <div className="p-0 h-full">
            <PremiumLeaderboard />
          </div>
        );
      case "rewards":
        return <RewardsPage />;
      case "missions":
        return (
          <div className="p-0">
            <MissionDashboard />
          </div>
        );
      case "attack":
        return (
          <div className="p-0">
            <BattleRecords />
          </div>
        );
      default:
        return (
          <div className="p-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                {activeItem.charAt(0).toUpperCase() + activeItem.slice(1)}
              </h1>
              <p className="text-gray-600 dark:text-gray-300">
                This section is under development
              </p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-sm border border-gray-200 dark:border-gray-700 text-center">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Coming Soon
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                This feature will be available in a future update.
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        activeItem={activeItem}
        onItemClick={setActiveItem}
      />
      <main
        className={`flex-1 transition-all duration-300 ${
          sidebarCollapsed ? "ml-16" : "ml-60"
        }`}
      >
        {renderContent()}
      </main>
    </div>
  );
};

export default Dashboard;
