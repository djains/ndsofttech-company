/**
 * Custom hook to easily access WAX account information
 * Use this in any screen that needs the user's WAX account
 */

import { useAuth } from '../context/AuthContext';

export const useWaxAccount = () => {
  const { session, isAuthenticated, logout } = useAuth();

  return {
    // User's WAX account name (e.g., "myaccount.wam")
    accountName: session?.accountName || null,
    
    // Permission level (usually "active")
    permission: session?.permission || null,
    
    // Whether user is connected to Anchor
    isConnected: isAuthenticated,
    
    // Full session object
    session,
    
    // Disconnect wallet
    disconnect: logout,
  };
};

// Example usage in a screen:
// const { accountName, isConnected, disconnect } = useWaxAccount();
// if (isConnected) {
//   console.log('Connected as:', accountName);
// }
