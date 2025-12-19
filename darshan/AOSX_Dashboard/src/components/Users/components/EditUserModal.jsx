import { Save, User, Mail, Wallet, Shield, Edit3, X } from 'lucide-react';

const EditUserModal = ({ user, formData, setFormData, onSave, onClose, loading }) => {
  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Status badge colors
  const getStatusColor = (status) => {
    const statusColors = {
      active: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900 dark:text-green-200 dark:border-green-700',
      inactive: 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600',
      banned: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900 dark:text-red-200 dark:border-red-700',
      deleted: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900 dark:text-orange-200 dark:border-orange-700'
    };
    return statusColors[status?.toLowerCase()] || statusColors.inactive;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl transform transition-all duration-300 scale-100 hover:scale-[1.01]" onClick={e => e.stopPropagation()}>
        
        {/* Header with Gradient */}
        <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-700 dark:to-purple-700 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
                <Edit3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white">Edit User Profile</h3>
                <p className="text-blue-100 dark:text-blue-200 text-sm">Update user information and settings</p>
              </div>
            </div>
            <button 
              className="text-white hover:text-gray-200 transition-colors duration-200 p-2 hover:bg-white hover:bg-opacity-20 rounded-full" 
              onClick={onClose}
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          
          {/* Profile Picture Section */}
          <div className="bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-700 dark:to-blue-900 rounded-xl p-6 mb-6 border border-gray-200 dark:border-gray-600">
            <div className="flex items-center mb-4">
              <User className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-2" />
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white">Profile Picture</h4>
            </div>
            
            <div className="flex items-center space-x-6">
              <div className="relative">
                <div className="w-20 h-20 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-600 border-4 border-white dark:border-gray-200 shadow-lg">
                  {formData.profilePicture ? (
                    <img
                      src={formData.profilePicture}
                      alt="Profile Preview"
                      className="w-full h-full object-cover"
                      crossOrigin="anonymous"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div className={`absolute inset-0 flex items-center justify-center text-gray-400 dark:text-gray-300 ${formData.profilePicture ? 'hidden' : 'flex'}`}>
                    <User size={32} />
                  </div>
                </div>
              </div>
              
              <div className="flex-1">
                {/* <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Profile Picture</label> */}
                {/* <input
                  type="url"
                  value={formData.profilePicture || ''}
                  onChange={(e) => handleInputChange('profilePicture', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-200 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                  placeholder="Enter profile picture URL"
                /> */}
              </div>
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-6">
            
            {/* Name Field */}
            <div className="bg-white dark:bg-gray-700 rounded-xl p-6 border border-gray-200 dark:border-gray-600 shadow-sm">
              <div className="flex items-center mb-3">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mr-3">
                  <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
                  <p className="text-xs text-gray-500 dark:text-gray-400">User's display name</p>
                </div>
              </div>
              <input
                type="text"
                value={formData.name || ''}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-200 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                placeholder="Enter user's full name"
              />
            </div>

            {/* Email Field - Disabled */}
            <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6 border border-gray-200 dark:border-gray-600 shadow-sm opacity-75">
              <div className="flex items-center mb-3">
                <div className="w-10 h-10 bg-gray-100 dark:bg-gray-600 rounded-lg flex items-center justify-center mr-3">
                  <Mail className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">Email Address</label>
                  <p className="text-xs text-gray-400 dark:text-gray-500">Cannot be modified for security reasons</p>
                </div>
              </div>
              <input
                type="email"
                value={formData.email || ''}
                disabled
                className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl outline-none transition-all duration-200 bg-gray-100 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                placeholder="Email cannot be changed"
              />
            </div>

            {/* Wallet ID Field - Disabled */}
            <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6 border border-gray-200 dark:border-gray-600 shadow-sm opacity-75">
              <div className="flex items-center mb-3">
                <div className="w-10 h-10 bg-gray-100 dark:bg-gray-600 rounded-lg flex items-center justify-center mr-3">
                  <Wallet className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">Wallet ID</label>
                  <p className="text-xs text-gray-400 dark:text-gray-500">Blockchain wallet identifier (read-only)</p>
                </div>
              </div>
              <input
                type="text"
                value={formData.walletId || 'Not connected'}
                disabled
                className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl outline-none transition-all duration-200 bg-gray-100 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                placeholder="Wallet ID cannot be changed"
              />
            </div>

            {/* Status Field */}
            <div className="bg-white dark:bg-gray-700 rounded-xl p-6 border border-gray-200 dark:border-gray-600 shadow-sm">
              <div className="flex items-center mb-3">
                <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mr-3">
                  <Shield className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Account Status</label>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Current user account status</p>
                </div>
              </div>
              
              <div className="space-y-3">
                <select
                  value={formData.status || 'active'}
                  onChange={(e) => handleInputChange('status', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all duration-200 bg-white dark:bg-gray-800 text-gray-900 dark:text-white cursor-pointer"
                >
                  <option value="active">Active - Full access to all features</option>
                  <option value="banned">Banned - Account suspended</option>
                  <option value="deleted">Deleted - Account marked for deletion</option>
                </select>
                
                {/* Status Preview */}
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Preview:</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(formData.status)}`}>
                    {(formData.status || 'active').toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-gray-50 dark:bg-gray-700 px-6 py-4 border-t border-gray-200 dark:border-gray-600">
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-6 py-3 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-600 hover:bg-gray-100 dark:hover:bg-gray-500 border border-gray-300 dark:border-gray-500 rounded-xl transition-all duration-200 font-medium"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              onClick={onSave}
              disabled={loading}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-xl transition-all duration-200 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditUserModal;