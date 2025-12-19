import { useState, useEffect } from 'react';
import { Users, Coins, Activity, Trophy } from 'lucide-react';
import { dashboardAPI } from '../services/api';

const DashboardStats = () => {
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    banned: 0,
    deleted: 0,
    newUsers: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await dashboardAPI.getStats();
        if (response.success) {
          setStats(response.data);
        }
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const dashboardStats = [
    {
      title: 'Total Users',
      value: loading ? '...' : stats.total.toString(),
      change: `+${stats.newUsers} this week`,
      icon: Users,
      color: 'blue'
    },
    {
      title: 'Active Users',
      value: loading ? '...' : stats.active.toString(),
      change: 'Currently active',
      icon: Activity,
      color: 'green'
    },
    {
      title: 'Banned Users',
      value: loading ? '...' : stats.banned.toString(),
      change: 'Restricted accounts',
      icon: Trophy,
      color: 'red'
    },
    {
      title: 'Deleted Users',
      value: loading ? '...' : stats.deleted.toString(),
      change: 'Removed accounts',
      icon: Coins,
      color: 'gray'
    }
  ];

  const getIconStyles = (color) => {
    const styles = {
      blue: 'bg-blue-500',
      yellow: 'bg-yellow-500',
      green: 'bg-green-500',
      purple: 'bg-purple-500',
      red: 'bg-red-500',
      gray: 'bg-gray-500'
    };
    return styles[color] || 'bg-gray-500';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {dashboardStats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div key={index} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">{stat.title}</h3>
                <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1 leading-tight">{stat.value}</div>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{stat.change}</p>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${getIconStyles(stat.color)}`}>
                <Icon size={24} color="white" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default DashboardStats;