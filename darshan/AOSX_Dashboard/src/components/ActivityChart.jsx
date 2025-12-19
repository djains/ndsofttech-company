import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';

const ActivityChart = () => {
  const data = [
    { day: 'Tue', users: 10 },
    { day: 'Wed', users: 25 },
    { day: 'Thu', users: 45 },
    { day: 'Fri', users: 60 },
    { day: 'Sat', users: 35 },
    { day: 'Sun', users: 15 },
    { day: 'Mon', users: 8 }
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">Daily Active Users</h3>
          <p className="text-sm text-gray-600 dark:text-gray-300">Mining activity over the last 7 days</p>
        </div>
        <div className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full">
          <span className="text-xs font-medium text-gray-600 dark:text-gray-300">Last 7 Days</span>
        </div>
      </div>
      
      <div className="h-80">
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <defs>
              <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.05}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis 
              dataKey="day" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#64748b' }}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#64748b' }}
              domain={[0, 80]}
            />
            <Area
              type="monotone"
              dataKey="users"
              stroke="#3b82f6"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorUsers)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ActivityChart;