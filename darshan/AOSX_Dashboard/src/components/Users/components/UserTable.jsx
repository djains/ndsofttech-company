import React from 'react';
import UserRow from './UserRow';

const UserTable = React.memo(({ 
  users, 
  loading, 
  currentPage, 
  rowsPerPage, 
  updatingStatus, 
  onStatusChange, 
  onEditUser, 
  onViewUser 
}) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="text-left px-8 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
              SR. NO
            </th>
            <th className="text-left px-8 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
              EMAIL
            </th>
            <th className="text-left px-8 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
              STATUS
            </th>
            <th className="text-left px-8 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
              CREATED DATE
            </th>
            <th className="text-left px-8 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
              ACTIONS
            </th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan="5" className="px-8 py-10 text-center text-gray-500 dark:text-gray-400">
                <div className="flex items-center justify-center gap-3">
                  <div className="w-5 h-5 border-2 border-gray-200 dark:border-gray-600 border-t-blue-500 rounded-full animate-spin"></div>
                  <span>Loading users...</span>
                </div>
              </td>
            </tr>
          ) : users.length === 0 ? (
            <tr>
              <td colSpan="5" className="px-8 py-10 text-center text-gray-500 dark:text-gray-400">
                No users found
              </td>
            </tr>
          ) : (
            users.map((user, index) => (
              <UserRow
                key={user._id}
                user={user}
                index={index}
                currentPage={currentPage}
                rowsPerPage={rowsPerPage}
                updatingStatus={updatingStatus}
                onStatusChange={onStatusChange}
                onEditUser={onEditUser}
                onViewUser={onViewUser}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
});

UserTable.displayName = 'UserTable';

export default UserTable;