import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, UserCheck, UserX, Trash2 } from 'lucide-react';

const StatusDropdown = React.memo(({ user, updatingStatus, onStatusChange }) => {
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef(null);
    const isUpdating = updatingStatus === user._id;

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const statusConfig = {
        active: {
            buttonClass: 'text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/60 border-green-200 dark:border-green-800 hover:bg-green-100 dark:hover:bg-green-900/80',
            text: 'Active',
            icon: UserCheck
        },
        banned: {
            buttonClass: 'text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/30',
            text: 'Banned',
            icon: UserX
        },
        deleted: {
            buttonClass: 'text-gray-700 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600',
            text: 'Deleted',
            icon: Trash2
        }
    };

    const config = statusConfig[user.status] || statusConfig.active;
    const StatusIcon = config.icon;

    const handleStatusChange = (newStatus) => {
        onStatusChange(user._id, newStatus);
        setShowDropdown(false);
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => !isUpdating && setShowDropdown(!showDropdown)}
                disabled={isUpdating}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer outline-none transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 ${config.buttonClass} ${isUpdating ? 'opacity-50 cursor-not-allowed' : ''} ${showDropdown ? 'ring-2 ring-blue-500 ring-opacity-50' : ''}`}
            >
                <StatusIcon size={12} />
                <span>{config.text}</span>
                <ChevronDown size={10} className={`transition-transform duration-200 ${showDropdown ? 'rotate-180' : ''}`} />
            </button>

            {showDropdown && !isUpdating && (
                <div className="absolute right-0 top-full mt-1 w-32 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg shadow-xl z-30 animate-in slide-in-from-top-2 duration-200 overflow-hidden">
                    <div className="p-1">
                        <button
                            onClick={() => handleStatusChange('active')}
                            className={`w-full text-left px-3 py-2 rounded text-xs font-medium transition-all duration-200 ${
                                user.status === 'active' 
                                    ? 'bg-green-50 dark:bg-green-900/50 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-700' 
                                    : 'hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'
                            }`}
                        >
                            <div className="flex items-center gap-2">
                                <UserCheck size={12} className={user.status === 'active' ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'} />
                                <span>Active</span>
                            </div>
                        </button>
                        <button
                            onClick={() => handleStatusChange('banned')}
                            className={`w-full text-left px-3 py-2 rounded text-xs font-medium transition-all duration-200 ${
                                user.status === 'banned' 
                                    ? 'bg-red-50 dark:bg-red-900/50 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-700' 
                                    : 'hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'
                            }`}
                        >
                            <div className="flex items-center gap-2">
                                <UserX size={12} className={user.status === 'banned' ? 'text-red-600 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'} />
                                <span>Banned</span>
                            </div>
                        </button>
                        <button
                            onClick={() => handleStatusChange('deleted')}
                            className={`w-full text-left px-3 py-2 rounded text-xs font-medium transition-all duration-200 ${
                                user.status === 'deleted' 
                                    ? 'bg-gray-50 dark:bg-gray-900/50 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700' 
                                    : 'hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'
                            }`}
                        >
                            <div className="flex items-center gap-2">
                                <Trash2 size={12} className={user.status === 'deleted' ? 'text-gray-600 dark:text-gray-400' : 'text-gray-500 dark:text-gray-400'} />
                                <span>Deleted</span>
                            </div>
                        </button>
                    </div>
                </div>
            )}

            {isUpdating && (
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                </div>
            )}
        </div>
    );
});

StatusDropdown.displayName = 'StatusDropdown';

export default StatusDropdown;