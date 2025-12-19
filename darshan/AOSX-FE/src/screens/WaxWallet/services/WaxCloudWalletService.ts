import * as waxjs from '@waxio/waxjs/dist';
import { WAX_CHAIN, getRpcUrl } from '../config/wax.config';
import { StorageService, AuthSession } from './StorageService';

/**
 * WAX Cloud Wallet Service
 * Alternative to Anchor wallet for web-based authentication
 * Note: This is primarily for web, may have limitations on React Native
 */
export class WaxCloudWalletService {
  private static wax: any = null;
  private static isInitialized = false;

  /**
   * Initialize WaxJS
   */
  static initialize(): void {
    console.log('🌐 [WAXJS] ========== INITIALIZING WAXJS ==========');
    console.log('🌐 [WAXJS] RPC URL:', getRpcUrl());
    console.log('🌐 [WAXJS] Chain ID:', WAX_CHAIN.chainId);

    try {
      this.wax = new waxjs.WaxJS({
        rpcEndpoint: getRpcUrl(),
        tryAutoLogin: false, // Don't auto-login on init
        userAccount: undefined,
        pubKeys: undefined,
      });

      this.isInitialized = true;
      console.log('✅ [WAXJS] WaxJS initialized successfully');
    } catch (error) {
      console.error('❌ [WAXJS] Failed to initialize WaxJS');
      console.error('❌ [WAXJS] Error:', error);
      throw error;
    }
  }

  /**
   * Login with WAX Cloud Wallet
   */
  static async login(): Promise<AuthSession> {
    console.log('🌐 [WAXJS] ========== STARTING WAXJS LOGIN ==========');
    console.log('🌐 [WAXJS] Timestamp:', new Date().toISOString());

    if (!this.isInitialized || !this.wax) {
      console.log('🌐 [WAXJS] Not initialized, initializing now...');
      this.initialize();
    }

    try {
      console.log('🌐 [WAXJS] Calling wax.login()...');
      console.log('🌐 [WAXJS] This will open WAX Cloud Wallet...');

      // This opens the WAX Cloud Wallet (web-based or app)
      const userAccount = await this.wax.login();

      console.log('✅ [WAXJS] ========== LOGIN SUCCESSFUL ==========');
      console.log('✅ [WAXJS] User account:', userAccount);

      // Get public keys
      console.log('🌐 [WAXJS] Getting public keys...');
      const pubKeys = this.wax.pubKeys;
      console.log('🌐 [WAXJS] Public keys:', pubKeys);

      // Create session
      const session: AuthSession = {
        accountName: userAccount,
        permission: 'active',
        publicKey: pubKeys && pubKeys.length > 0 ? pubKeys[0] : undefined,
        chainId: WAX_CHAIN.chainId,
        connectedAt: Date.now(),
      };

      console.log('🌐 [WAXJS] Session created:', JSON.stringify(session, null, 2));

      // Save session
      console.log('🌐 [WAXJS] Saving session to storage...');
      await StorageService.saveSession(session);
      console.log('✅ [WAXJS] Session saved successfully');

      return session;
    } catch (error) {
      console.error('❌ [WAXJS] ========== LOGIN FAILED ==========');
      console.error('❌ [WAXJS] Error:', error);
      console.error('❌ [WAXJS] Error message:', error instanceof Error ? error.message : String(error));
      throw error;
    }
  }

  /**
   * Check if user is logged in
   */
  static async isAutoLoginAvailable(): Promise<boolean> {
    console.log('🔍 [WAXJS] Checking if auto-login is available...');

    if (!this.isInitialized || !this.wax) {
      console.log('🔍 [WAXJS] Not initialized');
      return false;
    }

    try {
      const isAvailable = await this.wax.isAutoLoginAvailable();
      console.log('🔍 [WAXJS] Auto-login available:', isAvailable);
      return isAvailable;
    } catch (error) {
      console.error('❌ [WAXJS] Error checking auto-login:', error);
      return false;
    }
  }

  /**
   * Try auto-login (if user previously logged in)
   */
  static async tryAutoLogin(): Promise<AuthSession | null> {
    console.log('🔄 [WAXJS] ========== TRYING AUTO-LOGIN ==========');

    if (!this.isInitialized || !this.wax) {
      console.log('🔄 [WAXJS] Not initialized, initializing now...');
      this.initialize();
    }

    try {
      const isAvailable = await this.isAutoLoginAvailable();

      if (!isAvailable) {
        console.log('ℹ️ [WAXJS] Auto-login not available');
        return null;
      }

      console.log('🔄 [WAXJS] Auto-login available, attempting...');
      const userAccount = await this.wax.login();

      console.log('✅ [WAXJS] Auto-login successful');
      console.log('✅ [WAXJS] User account:', userAccount);

      const pubKeys = this.wax.pubKeys;

      const session: AuthSession = {
        accountName: userAccount,
        permission: 'active',
        publicKey: pubKeys && pubKeys.length > 0 ? pubKeys[0] : undefined,
        chainId: WAX_CHAIN.chainId,
        connectedAt: Date.now(),
      };

      await StorageService.saveSession(session);
      return session;
    } catch (error) {
      console.error('❌ [WAXJS] Auto-login failed:', error);
      return null;
    }
  }

  /**
   * Sign and send a transaction
   */
  static async transact(actions: any[]): Promise<any> {
    console.log('📝 [WAXJS] ========== SENDING TRANSACTION ==========');
    console.log('📝 [WAXJS] Actions:', JSON.stringify(actions, null, 2));

    if (!this.isInitialized || !this.wax) {
      throw new Error('WaxJS not initialized. Please login first.');
    }

    if (!this.wax.userAccount) {
      throw new Error('No user account. Please login first.');
    }

    try {
      console.log('📝 [WAXJS] Calling wax.api.transact()...');

      const result = await this.wax.api.transact(
        {
          actions: actions,
        },
        {
          blocksBehind: 3,
          expireSeconds: 30,
        }
      );

      console.log('✅ [WAXJS] Transaction successful!');
      console.log('✅ [WAXJS] Transaction ID:', result.transaction_id);
      console.log('📝 [WAXJS] Full result:', JSON.stringify(result, null, 2));

      return result;
    } catch (error) {
      console.error('❌ [WAXJS] Transaction failed');
      console.error('❌ [WAXJS] Error:', error);
      throw error;
    }
  }

  /**
   * Transfer WAX tokens
   */
  static async transferWax(
    to: string,
    amount: string,
    memo: string = ''
  ): Promise<any> {
    console.log('💸 [WAXJS] ========== TRANSFERRING WAX ==========');
    console.log('💸 [WAXJS] To:', to);
    console.log('💸 [WAXJS] Amount:', amount);
    console.log('💸 [WAXJS] Memo:', memo);

    if (!this.wax || !this.wax.userAccount) {
      throw new Error('Not logged in');
    }

    const actions = [
      {
        account: 'eosio.token',
        name: 'transfer',
        authorization: [
          {
            actor: this.wax.userAccount,
            permission: 'active',
          },
        ],
        data: {
          from: this.wax.userAccount,
          to: to,
          quantity: `${amount} WAX`,
          memo: memo,
        },
      },
    ];

    return await this.transact(actions);
  }

  /**
   * Get account info
   */
  static async getAccount(accountName?: string): Promise<any> {
    console.log('👤 [WAXJS] Getting account info...');

    if (!this.isInitialized || !this.wax) {
      this.initialize();
    }

    const account = accountName || this.wax.userAccount;

    if (!account) {
      throw new Error('No account specified');
    }

    try {
      console.log('👤 [WAXJS] Fetching account:', account);
      const accountInfo = await this.wax.rpc.get_account(account);
      console.log('✅ [WAXJS] Account info retrieved');
      console.log('👤 [WAXJS] Account:', JSON.stringify(accountInfo, null, 2));
      return accountInfo;
    } catch (error) {
      console.error('❌ [WAXJS] Failed to get account info');
      console.error('❌ [WAXJS] Error:', error);
      throw error;
    }
  }

  /**
   * Get chain info
   */
  static async getChainInfo(): Promise<any> {
    console.log('⛓️ [WAXJS] Getting chain info...');

    if (!this.isInitialized || !this.wax) {
      this.initialize();
    }

    try {
      const info = await this.wax.rpc.get_info();
      console.log('✅ [WAXJS] Chain info retrieved');
      console.log('⛓️ [WAXJS] Info:', JSON.stringify(info, null, 2));
      return info;
    } catch (error) {
      console.error('❌ [WAXJS] Failed to get chain info');
      console.error('❌ [WAXJS] Error:', error);
      throw error;
    }
  }

  /**
   * Logout
   */
  static async logout(): Promise<void> {
    console.log('👋 [WAXJS] ========== LOGGING OUT ==========');

    try {
      await StorageService.clearSession();
      
      if (this.wax) {
        this.wax.userAccount = undefined;
        this.wax.pubKeys = undefined;
      }

      console.log('✅ [WAXJS] Logout successful');
    } catch (error) {
      console.error('❌ [WAXJS] Logout error:', error);
      throw error;
    }
  }

  /**
   * Get current user account
   */
  static getUserAccount(): string | null {
    if (!this.wax || !this.wax.userAccount) {
      return null;
    }
    return this.wax.userAccount;
  }

  /**
   * Check if logged in
   */
  static isLoggedIn(): boolean {
    return !!(this.wax && this.wax.userAccount);
  }
}

// Initialize on import
try {
  WaxCloudWalletService.initialize();
} catch (error) {
  console.error('Failed to initialize WaxCloudWalletService:', error);
}
