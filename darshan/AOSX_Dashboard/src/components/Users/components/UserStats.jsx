import React from 'react';
import { UserCheck, ShieldOff, Trash2, UserPlus } from 'lucide-react';

const UserStats = React.memo(({ userStats }) => {
  const statsConfig = [
    {
      title: 'TOTAL USERS',
      value: userStats.total,
      icon: UserCheck,
      color: 'bg-purple-500'
    },
    {
      title: 'NEW USERS TODAY',
    //   subtitle: 'Today registrations',
      value: userStats.newUsers,
      icon: UserPlus,
      color: 'bg-blue-500'
    },
    {
      title: 'ACTIVE USERS',
      value: userStats.active,
      icon: UserCheck,
      color: 'bg-green-500'
    },
    {
      title: 'BANNED USERS',
      value: userStats.banned,
      icon: ShieldOff,
      color: 'bg-red-500'
    },
    {
      title: 'DELETED USERS',
      value: userStats.deleted,
      icon: Trash2,
      color: 'bg-gray-500'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
      {statsConfig.map((stat, index) => {
        const Icon = stat.icon;
        const gradients = [
          'from-blue-500 to-blue-600',
          'from-green-500 to-green-600', 
          'from-yellow-500 to-yellow-600',
          'from-purple-500 to-purple-600',
          'from-gray-500 to-gray-600'
        ];
        return (
          <div
            key={index}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">{stat.title}</h3>
                <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1 leading-tight">{stat.value}</div>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                  {index === 1 ? 'Daily registrations' : 
                   index === 2 ? 'Active accounts' : 
                   index === 3 ? 'Restricted accounts' : 
                   index === 4 ? 'Deleted accounts' : 'Total accounts'}
                </p>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 bg-gradient-to-r ${gradients[index]}`}>
                <Icon size={24} color="white" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
});

UserStats.displayName = 'UserStats';

export default UserStats;