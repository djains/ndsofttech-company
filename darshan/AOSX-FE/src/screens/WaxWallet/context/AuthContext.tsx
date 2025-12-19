import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import { Linking } from 'react-native';
import { AnchorAuthService } from '../services/AnchorAuthService';
import { WaxCloudWalletService } from '../services/WaxCloudWalletService';
import { AuthSession } from '../services/StorageService';
import { connectWallet, disconnectWallet } from '../../LoadingScreen/loginApi';



export type WalletType = 'anchor' | 'waxjs';

interface AuthContextType {
  // State
  session: AuthSession | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  walletType: WalletType | null;

  // Actions
  login: (walletType?: WalletType) => Promise<void>;
  loginWithAnchor: () => Promise<void>;
  loginWithWaxJS: () => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  cancelAuthentication: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [walletType, setWalletType] = useState<WalletType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load saved session on mount
  useEffect(() => {
    console.log('🔄 [CONTEXT] AuthProvider mounted, loading saved session...');
    loadSavedSession();
  }, []);

  // Setup deep link listener
  useEffect(() => {
    console.log('🎧 [CONTEXT] ========== SETTING UP DEEP LINK LISTENER ==========');
    console.log('🎧 [CONTEXT] Timestamp:', new Date().toISOString());

    // Listen for deep links when app is already open
    console.log('🎧 [CONTEXT] Adding event listener for deep links...');
    const subscription = Linking.addEventListener('url', handleDeepLink);
    console.log('✅ [CONTEXT] Deep link listener added successfully');

    // Check if app was opened by a deep link
    console.log('🎧 [CONTEXT] Checking for initial URL (app opened via deep link)...');
    Linking.getInitialURL().then(url => {
      if (url) {
        console.log('🔗 [CONTEXT] App was opened with initial URL:', url);
        handleDeepLink({ url });
      } else {
        console.log('ℹ️ [CONTEXT] No initial URL found (normal app launch)');
      }
    }).catch(err => {
      console.error('❌ [CONTEXT] Error getting initial URL:', err);
    });

    return () => {
      console.log('🎧 [CONTEXT] Removing deep link listener (component unmounting)...');
      subscription.remove();
      console.log('✅ [CONTEXT] Deep link listener removed');
    };
  }, []);

  /**
   * Load saved session from storage
   */
  const loadSavedSession = async () => {
    console.log('📂 [CONTEXT] ========== LOADING SAVED SESSION ==========');
    try {
      console.log('📂 [CONTEXT] Setting loading state to true...');
      setIsLoading(true);
      console.log('📂 [CONTEXT] Calling AnchorAuthService.getSession()...');

      const savedSession = await AnchorAuthService.getSession();

      if (savedSession) {
        console.log('✅ [CONTEXT] Session found in storage!');
        console.log('📂 [CONTEXT] Account:', savedSession.accountName);
        console.log('📂 [CONTEXT] Permission:', savedSession.permission);
        console.log('📂 [CONTEXT] Connected at:', new Date(savedSession.connectedAt).toISOString());
        console.log('📂 [CONTEXT] Updating context state...');
        setSession(savedSession);
        setIsAuthenticated(true);
        console.log('✅ [CONTEXT] Context state updated with session');
      } else {
        console.log('ℹ️ [CONTEXT] No saved session found in storage');
        console.log('ℹ️ [CONTEXT] User needs to authenticate');
      }
    } catch (err) {
      console.error('❌ [CONTEXT] Error loading session:', err);
      console.error('❌ [CONTEXT] Error details:', err instanceof Error ? err.message : String(err));
      setError('Failed to load session');
    } finally {
      console.log('📂 [CONTEXT] Setting loading state to false...');
      setIsLoading(false);
      console.log('📂 [CONTEXT] ========== SESSION LOAD COMPLETE ==========');
    }
  };

  /**
   * Handle deep link callback from Anchor
   */
  const handleDeepLink = useCallback((event: { url: string }) => {
    const { url } = event;
    console.log('📲 [CONTEXT] ========== DEEP LINK RECEIVED ==========');
    console.log('📲 [CONTEXT] Timestamp:', new Date().toISOString());
    console.log('📲 [CONTEXT] Full URL:', url);
    console.log('📲 [CONTEXT] URL length:', url.length);

    // Check if this is an auth callback
    console.log('📲 [CONTEXT] Checking if URL contains "auth/callback"...');
    if (url.includes('auth/callback')) {
      console.log('✅ [CONTEXT] This is an auth callback URL!');
      console.log('🔐 [CONTEXT] Forwarding to AnchorAuthService.handleCallback()...');
      
      AnchorAuthService.handleCallback(url)
        .then(async () => {
          console.log('✅ [CONTEXT] AnchorAuthService.handleCallback() completed successfully');
          console.log('🔄 [CONTEXT] Reloading session from storage...');
          // Reload session after successful callback
          await loadSavedSession();
          console.log('✅ [CONTEXT] Session reloaded successfully');
        })
        .catch(err => {
          setError(err.message || 'Wallet connection failed. Please try again.');
        });
    } else {
      console.log('ℹ️ [CONTEXT] Not an auth callback URL, ignoring');
      console.log('ℹ️ [CONTEXT] URL was:', url);
    }
  }, []);

  /**
   * Login with Anchor wallet
   */
  const loginWithAnchor = async () => {
    console.log('🚀 [CONTEXT] ========== ANCHOR LOGIN INITIATED ==========');
    console.log('🚀 [CONTEXT] Timestamp:', new Date().toISOString());
    try {
      console.log('🚀 [CONTEXT] Setting loading state to true...');
      setIsLoading(true);
      console.log('🚀 [CONTEXT] Clearing any previous errors...');
      setError(null);
      
      console.log('🚀 [CONTEXT] Calling AnchorAuthService.authenticate()...');
      console.log('⏳ [CONTEXT] This will open Anchor wallet and wait for callback...');

      // This will open Anchor wallet and wait for callback
      const newSession = await AnchorAuthService.authenticate();

      console.log('✅ [CONTEXT] ========== ANCHOR LOGIN SUCCESSFUL ==========');
      console.log('✅ [CONTEXT] Account:', newSession.accountName);
      console.log('✅ [CONTEXT] Permission:', newSession.permission);
      console.log('🚀 [CONTEXT] Updating context state...');

      setSession(newSession);
      setIsAuthenticated(true);
      setWalletType('anchor');
      console.log('✅ [CONTEXT] Context state updated');

      // Save wallet ID to backend
      try {
        console.log('�[CONTEXT] Saving wallet ID to backend...');
        await connectWallet(newSession.accountName);
        console.log('� [CONTEXT] Wallet ID saved to backend');
      } catch (backendError: any) {
        console.error('� � [CONTEXT] Backend save failed:', backendError.message);
        if (backendError.message?.includes('already connected')) {
          setError('This wallet is already connected to another account');
          await AnchorAuthService.logout();
          setSession(null);
          setIsAuthenticated(false);
          setWalletType(null);
          throw new Error('This wallet is already connected to another account');
        }
      }

    } catch (err: any) {
      setError(err.message || 'Wallet connection failed. Please try again.');
      throw err;
    } finally {
      console.log('🚀 [CONTEXT] Setting loading state to false...');
      setIsLoading(false);
    }
  };

  /**
   * Login with WAX Cloud Wallet (WaxJS)
   */
  const loginWithWaxJS = async () => {
    console.log('🌐 [CONTEXT] ========== WAXJS LOGIN INITIATED ==========');
    console.log('🌐 [CONTEXT] Timestamp:', new Date().toISOString());
    try {
      console.log('🌐 [CONTEXT] Setting loading state to true...');
      setIsLoading(true);
      console.log('🌐 [CONTEXT] Clearing any previous errors...');
      setError(null);
      
      console.log('🌐 [CONTEXT] Calling WaxCloudWalletService.login()...');
      console.log('⏳ [CONTEXT] This will open WAX Cloud Wallet...');

      // This will open WAX Cloud Wallet
      const newSession = await WaxCloudWalletService.login();

      console.log('✅ [CONTEXT] ========== WAXJS LOGIN SUCCESSFUL ==========');
      console.log('✅ [CONTEXT] Account:', newSession.accountName);
      console.log('✅ [CONTEXT] Permission:', newSession.permission);
      console.log('🌐 [CONTEXT] Updating context state...');

      setSession(newSession);
      setIsAuthenticated(true);
      setWalletType('waxjs');
      console.log('✅ [CONTEXT] Context state updated');

      // Save wallet ID to backend
      try {
        console.log('�[CONTEXT] Saving wallet ID to backend...');
        await connectWallet(newSession.accountName);
        console.log('✅ [CONTEXT] Wallet ID saved to backend');
      } catch (backendError: any) {
        console.error('� � [CONTEXT] Backend save failed:', backendError.message);
        if (backendError.message?.includes('already connected')) {
          setError('This wallet is already connected to another account');
          await WaxCloudWalletService.logout();
          setSession(null);
          setIsAuthenticated(false);
          setWalletType(null);
          throw new Error('This wallet is already connected to another account');
        }
      }

    } catch (err: any) {
      setError(err.message || 'Wallet connection failed. Please try again.');
      throw err;
    } finally {
      console.log('🌐 [CONTEXT] Setting loading state to false...');
      setIsLoading(false);
    }
  };

  /**
   * Generic login (defaults to Anchor)
   */
  const login = async (type: WalletType = 'anchor') => {
    console.log('🚀 [CONTEXT] Login requested with wallet type:', type);
    if (type === 'waxjs') {
      return await loginWithWaxJS();
    } else {
      return await loginWithAnchor();
    }
  };

  /**
   * Logout
   */
  const logout = async () => {
    console.log('👋 [CONTEXT] ========== LOGOUT INITIATED ==========');
    console.log('👋 [CONTEXT] Current wallet type:', walletType);
    try {
      if (walletType === 'waxjs') {
        console.log('👋 [CONTEXT] Calling WaxCloudWalletService.logout()...');
        await WaxCloudWalletService.logout();
        console.log('✅ [CONTEXT] WaxCloudWalletService.logout() completed');
      } else {
        console.log('👋 [CONTEXT] Calling AnchorAuthService.logout()...');
        await AnchorAuthService.logout();
        console.log('✅ [CONTEXT] AnchorAuthService.logout() completed');
      }
      
      console.log('👋 [CONTEXT] Clearing context state...');
      setSession(null);
      setIsAuthenticated(false);
      setWalletType(null);
      setError(null);

      console.log('✅ [CONTEXT] ========== LOGOUT SUCCESSFUL ==========');
    } catch (err: any) {
      console.error('❌ [CONTEXT] ========== LOGOUT FAILED ==========');
      console.error('❌ [CONTEXT] Error:', err);
      setError(err.message || 'Failed to logout');
      throw err;
    }
  };

  /**
   * Clear error message
   */
  const clearError = () => {
    setError(null);
  };

  /**
   * Cancel authentication
   */
  const cancelAuthentication = () => {
    AnchorAuthService.cancelAuthentication();
    setIsLoading(false);
    setError('Wallet connection failed. Please try again.');
  };

  const value: AuthContextType = {
    session,
    isAuthenticated,
    isLoading,
    error,
    walletType,
    login,
    loginWithAnchor,
    loginWithWaxJS,
    logout,
    clearError,
    cancelAuthentication,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Hook to use auth context
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};











