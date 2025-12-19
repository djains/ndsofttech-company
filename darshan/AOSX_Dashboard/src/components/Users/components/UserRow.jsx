import React from 'react';
import { Edit, Eye, User } from 'lucide-react';
import { formatDate } from '../utils/userUtils';
import StatusDropdown from './StatusDropdown';

const UserRow = React.memo(({ 
  user, 
  index, 
  currentPage, 
  rowsPerPage, 
  updatingStatus, 
  onStatusChange, 
  onEditUser, 
  onViewUser 
}) => {
  return (
    <tr className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200">
      <td className="px-8 py-4 text-sm text-gray-900 dark:text-gray-100 align-middle">
        {(currentPage - 1) * rowsPerPage + index + 1}
      </td>
      <td className="px-8 py-4 align-middle">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-600 flex items-center justify-center relative">
            {user.profilePicture && user.profilePicture.trim() ? (
              <>
                <img
                  src={user.profilePicture}
                  alt={user.name || user.email}
                  className="w-full h-full object-cover"
                  crossOrigin="anonymous"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
                <div className="absolute inset-0 flex items-center justify-center text-gray-500 dark:text-gray-400 hidden">
                  <User size={20} />
                </div>
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-500 dark:text-gray-400">
                <User size={20} />
              </div>
            )}
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{user.email}</span>
            {user.name && <span className="text-xs text-gray-500 dark:text-gray-400">{user.name}</span>}
          </div>
        </div>
      </td>
      <td className="px-8 py-4 align-middle">
        <StatusDropdown 
          user={user}
          updatingStatus={updatingStatus}
          onStatusChange={onStatusChange}
        />
      </td>
      <td className="px-8 py-4 text-sm font-medium text-gray-700 dark:text-gray-300 align-middle">
        {formatDate(user.createdAt)}
      </td>
      <td className="px-8 py-4 align-middle">
        <div className="flex items-center gap-2">
          <button
            className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 dark:hover:text-blue-400 rounded-md transition-all duration-200 hover:scale-110 active:scale-95"
            onClick={() => onEditUser(user)}
            title="Edit User"
          >
            <Edit size={14} />
          </button>
          <button
            className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 rounded-md transition-all duration-200 hover:scale-110 active:scale-95"
            onClick={() => onViewUser(user)}
            title="View Details"
          >
            <Eye size={14} />
          </button>
        </div>
      </td>
    </tr>
  );
});

UserRow.displayName = 'UserRow';

export default UserRow;