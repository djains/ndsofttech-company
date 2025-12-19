import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@wax_auth_session';

export interface AuthSession {
  accountName: string;
  permission: string;
  publicKey?: string;
  chainId: string;
  connectedAt: number;
}

export class StorageService {
  /**
   * Save authentication session
   */
  static async saveSession(session: AuthSession): Promise<void> {
    console.log('💾 [STORAGE] ========== SAVING SESSION ==========');
    console.log('💾 [STORAGE] Storage key:', STORAGE_KEY);
    console.log('💾 [STORAGE] Session data:', JSON.stringify(session, null, 2));
    
    try {
      console.log('💾 [STORAGE] Stringifying session data...');
      const sessionData = JSON.stringify(session);
      console.log('💾 [STORAGE] Session data length:', sessionData.length);
      
      console.log('💾 [STORAGE] Writing to AsyncStorage...');
      await AsyncStorage.setItem(STORAGE_KEY, sessionData);
      console.log('✅ [STORAGE] Session saved successfully!');
      console.log('✅ [STORAGE] Account:', session.accountName);
    } catch (error) {
      console.error('❌ [STORAGE] Failed to save session');
      console.error('❌ [STORAGE] Error:', error);
      throw new Error('Failed to save session');
    }
  }

  /**
   * Get saved authentication session
   */
  static async getSession(): Promise<AuthSession | null> {
    console.log('📂 [STORAGE] ========== GETTING SESSION ==========');
    console.log('📂 [STORAGE] Storage key:', STORAGE_KEY);
    
    try {
      console.log('📂 [STORAGE] Reading from AsyncStorage...');
      const sessionData = await AsyncStorage.getItem(STORAGE_KEY);
      
      if (!sessionData) {
        console.log('ℹ️ [STORAGE] No session data found in storage');
        return null;
      }

      console.log('📂 [STORAGE] Session data found!');
      console.log('📂 [STORAGE] Data length:', sessionData.length);
      console.log('📂 [STORAGE] Parsing session data...');
      const session: AuthSession = JSON.parse(sessionData);
      console.log('✅ [STORAGE] Session parsed successfully');
      console.log('📂 [STORAGE] Account:', session.accountName);
      console.log('📂 [STORAGE] Permission:', session.permission);
      console.log('📂 [STORAGE] Connected at:', new Date(session.connectedAt).toISOString());
      
      // Check if session is still valid (30 days)
      console.log('📂 [STORAGE] Checking if session is expired...');
      const thirtyDaysInMs = 30 * 24 * 60 * 60 * 1000;
      const ageInMs = Date.now() - session.connectedAt;
      const ageInDays = ageInMs / (24 * 60 * 60 * 1000);
      console.log('📂 [STORAGE] Session age:', ageInDays.toFixed(2), 'days');
      
      const isExpired = ageInMs > thirtyDaysInMs;
      
      if (isExpired) {
        console.warn('⚠️ [STORAGE] Session has expired (> 30 days)');
        console.log('📂 [STORAGE] Clearing expired session...');
        await this.clearSession();
        return null;
      }

      console.log('✅ [STORAGE] Session is valid (not expired)');
      return session;
    } catch (error) {
      console.error('❌ [STORAGE] Error getting session');
      console.error('❌ [STORAGE] Error:', error);
      return null;
    }
  }

  /**
   * Clear authentication session
   */
  static async clearSession(): Promise<void> {
    console.log('🗑️ [STORAGE] ========== CLEARING SESSION ==========');
    console.log('🗑️ [STORAGE] Storage key:', STORAGE_KEY);
    
    try {
      console.log('🗑️ [STORAGE] Removing from AsyncStorage...');
      await AsyncStorage.removeItem(STORAGE_KEY);
      console.log('✅ [STORAGE] Session cleared successfully');
    } catch (error) {
      console.error('❌ [STORAGE] Failed to clear session');
      console.error('❌ [STORAGE] Error:', error);
      throw new Error('Failed to clear session');
    }
  }

  /**
   * Check if there's a valid session
   */
  static async hasValidSession(): Promise<boolean> {
    console.log('🔍 [STORAGE] Checking if valid session exists...');
    const session = await this.getSession();
    const hasSession = session !== null;
    console.log('🔍 [STORAGE] Has valid session:', hasSession);
    return hasSession;
  }
}
