import { useState, useEffect } from 'react';
import { Target, Calendar, Trophy, Gift, CheckCircle, Award } from 'lucide-react';
import { missionService } from '../services/missionService';

const MissionStats = () => {
  const [stats, setStats] = useState({
    totalMissions: 0,
    dailyMissions: 0,
    weeklyMissions: 0,
    nftRewardMissions: 0,
    completedMissions: 0,
    claimedRewards: 0,
    completionRate: 0,
    activeMissions: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await missionService.getMissionStats();
        if (response.success) {
          setStats(response.data);
        }
      } catch (error) {
        console.error('Error fetching mission stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const missionStats = [
    {
      title: 'Total Missions',
      value: loading ? '...' : stats.totalMissions.toString(),
      change: `${stats.activeMissions} active`,
      icon: Target,
      color: 'blue'
    },
    {
      title: 'Daily Missions',
      value: loading ? '...' : stats.dailyMissions.toString(),
      change: 'Reset daily',
      icon: Calendar,
      color: 'green'
    },
    {
      title: 'Weekly Missions',
      value: loading ? '...' : stats.weeklyMissions.toString(),
      change: `${stats.nftRewardMissions} with NFT rewards`,
      icon: Trophy,
      color: 'purple'
    },
    {
      title: 'Completion Rate',
      value: loading ? '...' : `${stats.completionRate}%`,
      change: `${stats.claimedRewards} rewards claimed`,
      icon: CheckCircle,
      color: 'yellow'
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
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 lg:mb-8">
      {missionStats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div key={index} className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
            <div className="flex justify-between items-start gap-3">
              <div className="flex-1 min-w-0">
                <h3 className="text-xs sm:text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2 truncate">{stat.title}</h3>
                <div className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-1 leading-tight">{stat.value}</div>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium truncate">{stat.change}</p>
              </div>
              <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${getIconStyles(stat.color)}`}>
                <Icon size={20} color="white" className="sm:w-6 sm:h-6" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MissionStats;