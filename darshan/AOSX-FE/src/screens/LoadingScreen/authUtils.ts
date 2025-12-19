// Logout utility
// Import this in any screen where you want to add logout functionality
// Example: import { handleLogout } from './path/to/authUtils';

import { Alert } from 'react-native';
import { logout } from './loginApi';

export const handleLogout = async (onLogoutSuccess: () => void) => {
  Alert.alert(
    'Logout',
    'Are you sure you want to logout?',
    [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            await logout();
            console.log('User logged out successfully');
            onLogoutSuccess();
          } catch (error) {
            console.error('Error during logout:', error);
            Alert.alert('Error', 'Failed to logout. Please try again.');
          }
        },
      },
    ],
  );
};