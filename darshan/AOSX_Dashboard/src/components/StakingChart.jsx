import React from 'react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import './StakingChart.css';

const StakingChart = ({ data, type = 'line' }) => {
  if (!data || data.length === 0) {
    return (
      <div className="chart-empty-state">
        <p>No data available</p>
      </div>
    );
  }

  const ChartComponent = type === 'area' ? AreaChart : LineChart;
  const DataComponent = type === 'area' ? Area : Line;

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height="100%">
        <ChartComponent data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="date" 
            stroke="#9ca3af"
            style={{ fontSize: '12px' }}
          />
          <YAxis 
            stroke="#9ca3af"
            style={{ fontSize: '12px' }}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            }}
          />
          <Legend />
          <DataComponent
            type="monotone"
            dataKey="amount"
            stroke="#3b82f6"
            fill="#3b82f6"
            fillOpacity={type === 'area' ? 0.2 : 1}
            strokeWidth={2}
            name="Staked Amount"
          />
          <DataComponent
            type="monotone"
            dataKey="earned"
            stroke="#10b981"
            fill="#10b981"
            fillOpacity={type === 'area' ? 0.2 : 1}
            strokeWidth={2}
            name="Earned"
          />
        </ChartComponent>
      </ResponsiveContainer>
    </div>
  );
};

export default StakingChart;
