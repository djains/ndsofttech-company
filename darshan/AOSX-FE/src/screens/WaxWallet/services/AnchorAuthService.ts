import { Linking } from 'react-native';
import { JsonRpc } from 'eosjs';
import { SigningRequest } from 'eosio-signing-request';
import { WAX_CHAIN, getRpcUrl } from '../config/wax.config';
import { getCallbackUrl, getAnchorDeepLink } from '../config/anchor.config';
import { StorageService, AuthSession } from './StorageService';

export class AnchorAuthService {
  private static rpc: JsonRpc;
  private static pendingAuth: {
    resolve: (value: AuthSession) => void;
    reject: (error: Error) => void;
  } | null = null;
  private static authTimeout: ReturnType<typeof setTimeout> | null = null;

  /**
   * Initialize the service
   */
  static initialize(): void {
    const rpcUrl = getRpcUrl();
    this.rpc = new JsonRpc(rpcUrl);
  }

  /**
   * Step 1: Create and open authentication request
   * This opens the Anchor wallet app
   */
  static async authenticate(): Promise<AuthSession> {
    return new Promise(async (resolve, reject) => {
      try {
        // Store the promise handlers for the callback
        this.pendingAuth = { resolve, reject };

        // Create ESR identity request
        const signingRequest = await this.createIdentityRequest();

        // Encode to URI format
        const encodedUri = signingRequest.encode();

        // Create deep link for Anchor
        const anchorDeepLink = getAnchorDeepLink(encodedUri);

        // Check if Anchor can be opened
        const canOpen = await Linking.canOpenURL(anchorDeepLink);
        
        if (!canOpen) {
          this.pendingAuth = null;
          throw new Error(
            'Anchor wallet app is not installed. Please install it from the Play Store.'
          );
        }

        // Open Anchor wallet app
        await Linking.openURL(anchorDeepLink);

        // Set a timeout to detect if user doesn't return from Anchor
        this.authTimeout = setTimeout(() => {
          if (this.pendingAuth) {
            this.pendingAuth.reject(
              new Error('Wallet connection failed. Please try again.')
            );
            this.pendingAuth = null;
            this.authTimeout = null;
          }
        }, 60000); // 60 seconds timeout - reasonable time for user to complete auth

      } catch (error) {
        this.pendingAuth = null;
        if (this.authTimeout) {
          clearTimeout(this.authTimeout);
          this.authTimeout = null;
        }
        reject(error);
      }
    });
  }

  /**
   * Step 2: Create ESR identity/login request
   */
  private static async createIdentityRequest(): Promise<SigningRequest> {
    const callbackUrl = getCallbackUrl();
    
    const options = {
      chainId: WAX_CHAIN.chainId,
      callback: {
        url: `${callbackUrl}?sa={{sa}}&sp={{sp}}&sig={{sig}}`,
        background: false,
      },
      broadcast: false,
    };

    return SigningRequest.identity(options as any);
  }

  /**
   * Step 3: Handle callback from Anchor wallet
   */
  static async handleCallback(url: string): Promise<void> {
    try {
      if (!this.pendingAuth) {
        return;
      }

      // Parse the URL to extract parameters
      const params = this.extractCallbackParams(url);
      
      if (!params || !params.sa) {
        throw new Error('No signer authority found in callback URL');
      }

      // Extract account and permission from separate parameters
      const accountName = params.sa;
      const permission = params.sp || 'active';
      
      if (!accountName) {
        throw new Error('No account name in callback');
      }

      // Create session object
      const session: AuthSession = {
        accountName: accountName,
        permission: permission,
        chainId: WAX_CHAIN.chainId,
        connectedAt: Date.now(),
      };

      // Save session
      await StorageService.saveSession(session);

      // Clear timeout and resolve the pending promise
      if (this.authTimeout) {
        clearTimeout(this.authTimeout);
        this.authTimeout = null;
      }
      this.pendingAuth.resolve(session);
      this.pendingAuth = null;

    } catch (error) {
      if (this.pendingAuth) {
        if (this.authTimeout) {
          clearTimeout(this.authTimeout);
          this.authTimeout = null;
        }
        this.pendingAuth.reject(
          error instanceof Error ? error : new Error('Wallet connection failed. Please try again.')
        );
        this.pendingAuth = null;
      }
    }
  }

  /**
   * Extract callback parameters from URL
   */
  private static extractCallbackParams(url: string): { sa?: string; sp?: string; sig?: string } | null {
    try {
      const urlParts = url.split('?');
      
      if (urlParts.length < 2) {
        return null;
      }

      const queryString = urlParts[1];
      const params: Record<string, string> = {};
      const paramPairs = queryString.split('&');
      
      paramPairs.forEach((param) => {
        const [key, value] = param.split('=');
        if (key && value) {
          params[key] = decodeURIComponent(value);
        }
      });
      
      return params;
      
    } catch (error) {
      return null;
    }
  }

  /**
   * Get current session from storage
   */
  static async getSession(): Promise<AuthSession | null> {
    return await StorageService.getSession();
  }

  /**
   * Cancel pending authentication
   */
  static cancelAuthentication(): void {
    if (this.pendingAuth) {
      if (this.authTimeout) {
        clearTimeout(this.authTimeout);
        this.authTimeout = null;
      }
      this.pendingAuth.reject(
        new Error('Wallet connection failed. Please try again.')
      );
      this.pendingAuth = null;
    }
  }

  /**
   * Logout and clear session
   */
  static async logout(): Promise<void> {
    await StorageService.clearSession();
    if (this.authTimeout) {
      clearTimeout(this.authTimeout);
      this.authTimeout = null;
    }
    this.pendingAuth = null;
  }

  /**
   * Check if user is authenticated
   */
  static async isAuthenticated(): Promise<boolean> {
    return await StorageService.hasValidSession();
  }
}

// Initialize on import
AnchorAuthService.initialize();