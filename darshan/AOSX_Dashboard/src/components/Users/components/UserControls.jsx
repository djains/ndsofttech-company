import React from 'react';
import { Search, Download } from 'lucide-react';
import { exportUsersToCSV, formatDate } from '../utils/userUtils';

const UserControls = React.memo(({ searchTerm, setSearchTerm, users, currentPage, rowsPerPage }) => {
  const handleExportCSV = () => {
    exportUsersToCSV(users, currentPage, rowsPerPage, formatDate);
  };

  return (
    <div className="flex justify-between items-center px-8 py-5 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
      <div className="relative w-80">
        <Search size={16} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 transition-colors duration-200" />
        <input
          type="text"
          placeholder="Search users..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-sm outline-none transition-all duration-300 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 shadow-sm focus:border-blue-500 focus:bg-white dark:focus:bg-gray-600 focus:shadow-blue-100 focus:shadow-md"
        />
      </div>

      <button
        onClick={handleExportCSV}
        className="flex items-center gap-2 px-5 py-3 bg-blue-500 text-white rounded-lg text-sm font-medium cursor-pointer transition-all duration-300 shadow-sm hover:bg-blue-600 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:shadow-sm"
      >
        <Download size={16} />
        Download CSV
      </button>
    </div>
  );
});

UserControls.displayName = 'UserControls';

export default UserControls;