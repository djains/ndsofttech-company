import {
  LayoutDashboard,
  Users,
  TrendingUp,
  Trophy,
  Gift,
  Target,
  Swords,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const Sidebar = ({ isCollapsed, onToggle, activeItem, onItemClick }) => {
  const { isDark, toggleTheme } = useTheme();

  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'users', icon: Users, label: 'Users' },
    { id: 'stake', icon: TrendingUp, label: 'Stake' },
    { id: 'leaderboard', icon: Trophy, label: 'Leaderboard' },
    { id: 'rewards', icon: Gift, label: 'Rewards' },
    { id: 'missions', icon: Target, label: 'Missions' },
    { id: 'attack', icon: Swords, label: 'Attack' },
  ];

  return (
    <div className={`fixed left-0 top-0 h-screen bg-sidebar-bg dark:bg-gray-900 text-white flex flex-col transition-all duration-300 z-50 border-r border-sidebar-border dark:border-gray-700 ${isCollapsed ? 'w-16' : 'w-60'}`}>
      <div className="p-4 flex items-center justify-between border-b border-sidebar-border">
        <div className="flex items-center gap-2 p-2 rounded-lg transition-all duration-300 hover:bg-sidebar-active/10">
          <span className="text-xl filter drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">⚔️</span>
          {!isCollapsed && <span className="text-lg font-semibold text-white text-shadow-[0_0_10px_rgba(255,255,255,0.2)]">AOSX</span>}
        </div>
        <button
          className="p-1 text-sidebar-text hover:bg-sidebar-border hover:text-white rounded transition-all duration-200"
          onClick={onToggle}
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <nav className="flex-1 py-4 overflow-hidden">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeItem === item.id;
          return (
            <div key={item.id} className="px-1.5 mb-1">
              <button
                className={`w-full flex items-center gap-2 px-3 py-3 rounded-lg transition-all duration-300 text-left relative overflow-hidden ${isActive
                    ? 'bg-gradient-to-r from-sidebar-active to-indigo-500 text-white shadow-lg shadow-sidebar-active/30'
                    : 'text-sidebar-text hover:bg-sidebar-border hover:text-white hover:scale-105'
                  }`}
                onClick={() => onItemClick(item.id)}
                title={isCollapsed ? item.label : ''}
              >
                {isActive && <div className="absolute -left-1 top-1/2 transform -translate-y-1/2 w-1 h-5 bg-white rounded-r"></div>}
                <Icon size={20} className="flex-shrink-0" />
                {!isCollapsed && (
                  <>
                    <span className="text-sm font-medium truncate">{item.label}</span>
                    {item.badge && (
                      <span className="ml-auto bg-red-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0">{item.badge}</span>
                    )}
                  </>
                )}
              </button>
            </div>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-sidebar-active rounded-full flex items-center justify-center text-xs font-semibold text-white flex-shrink-0">
            AX
          </div>
          {!isCollapsed && (
            <div className="flex flex-col flex-1">
              <span className="text-sm font-medium text-white">AOSX Admin</span>
            </div>
          )}
          <button
            onClick={toggleTheme}
            className={`p-2 text-sidebar-text hover:bg-sidebar-border hover:text-white rounded-lg transition-all duration-200 hover:scale-110 active:scale-95 relative overflow-hidden ${isDark ? 'shadow-lg shadow-yellow-500/20' : 'shadow-lg shadow-blue-500/20'}`}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            <div className="relative">
              <div className={`transition-all duration-300 ${isDark ? 'rotate-0 opacity-100' : 'rotate-180 opacity-0'} absolute inset-0 flex items-center justify-center`}>
                <Moon size={16} />
              </div>
              <div className={`transition-all duration-300 ${isDark ? 'rotate-180 opacity-0' : 'rotate-0 opacity-100'} flex items-center justify-center`}>
                <Sun size={16} />
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;