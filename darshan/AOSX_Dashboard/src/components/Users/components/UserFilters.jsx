import React from 'react';

const UserFilters = React.memo(({ statusFilter, setStatusFilter }) => {
  return (
    <div className="px-8 py-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
      <div className="flex items-center gap-4">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Filter by Status:</label>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 cursor-pointer outline-none min-w-40 transition-all duration-300 shadow-sm hover:border-gray-400 dark:hover:border-gray-500 focus:border-blue-500 focus:shadow-blue-100 focus:shadow-md"
        >
          <option value="all">All Users</option>
          <option value="active">Active</option>
          <option value="banned">Banned</option>
          <option value="deleted">Deleted</option>
        </select>
      </div>
    </div>
  );
});

UserFilters.displayName = 'UserFilters';

export default UserFilters;