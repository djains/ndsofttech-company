import { X } from 'lucide-react';

const NotificationToast = ({ notification, onClose }) => {
  return (
    <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg transition-all duration-300 ${
      notification.type === 'success' 
        ? 'bg-green-500 text-white' 
        : 'bg-red-500 text-white'
    }`}>
      <div className="flex items-center gap-2">
        {notification.type === 'success' ? (
          <div className="w-5 h-5 rounded-full bg-white text-green-500 flex items-center justify-center">
            ✓
          </div>
        ) : (
          <div className="w-5 h-5 rounded-full bg-white text-red-500 flex items-center justify-center">
            ✕
          </div>
        )}
        <span className="text-sm font-medium">{notification.message}</span>
        <button 
          onClick={onClose}
          className="ml-2 text-white hover:text-gray-200"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

export default NotificationToast;