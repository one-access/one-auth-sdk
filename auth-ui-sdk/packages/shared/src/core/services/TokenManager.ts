/**
 * Token Management Service
 * Handles token storage, validation, and refresh operations
 */

import { User, StorageAdapter } from '../types.js';
import { TokenStorageManager } from '../security.js';
import { TokenUtils } from '../utils/TokenUtils.js';

export class TokenManager {
  private static readonly TOKEN_KEY = 'oneauth_token';
  private static readonly USER_DATA_KEY = 'oneauth_user_data';
  private refreshTimer: number | null = null;

  constructor(
    private storage: StorageAdapter,
    private tokenStorage: TokenStorageManager,
    private onTokenRefresh: (user: User) => void,
    private onTokenExpired: () => void,
    private debug: (message: string, ...args: any[]) => void
  ) {}

  /**
   * Store token securely
   */
  async storeToken(token: string): Promise<void> {
    this.debug('Storing token, length:', token.length);
    const encodedToken = this.tokenStorage.prepareTokenForStorage(token);
    await this.storage.setItem(TokenManager.TOKEN_KEY, encodedToken);
    this.debug('Token stored successfully');
  }

  /**
   * Retrieve and decode token from storage
   */
  async getToken(): Promise<string | null> {
    const encodedToken = await this.storage.getItem(TokenManager.TOKEN_KEY);
    if (!encodedToken) {
      this.debug('No token found in storage');
      return null;
    }
    
    try {
      const token = this.tokenStorage.retrieveTokenFromStorage(encodedToken);
      this.debug('Token retrieved from storage, length:', token?.length);
      return token;
    } catch (error) {
      this.debug('Failed to decode token:', error);
      // Clear corrupted token
      await this.clearToken();
      return null;
    }
  }

  /**
   * Clear stored token and user data
   */
  async clearToken(): Promise<void> {
    await this.storage.removeItem(TokenManager.TOKEN_KEY);
    await this.clearUserData();
    this.clearRefreshTimer();
  }

  /**
   * Store user data with obfuscation
   */
  async storeUserData(userData: User): Promise<void> {
    try {
      this.debug('Storing user data:', {
        id: userData.id,
        email: userData.email,
        tokenExpiryDate: userData.tokenExpiryDate,
        exp: userData.exp
      });
      const userDataString = JSON.stringify(userData);
      const encodedUserData = this.tokenStorage.prepareTokenForStorage(userDataString);
      await this.storage.setItem(TokenManager.USER_DATA_KEY, encodedUserData);
      this.debug('User data stored successfully');
    } catch (error) {
      this.debug('Failed to store user data:', error);
      throw error;
    }
  }

  /**
   * Retrieve and decode user data from storage
   */
  async getUserData(): Promise<User | null> {
    try {
      const encodedUserData = await this.storage.getItem(TokenManager.USER_DATA_KEY);
      if (!encodedUserData) {
        this.debug('No user data found in storage');
        return null;
      }
      
      const userDataString = this.tokenStorage.retrieveTokenFromStorage(encodedUserData);
      const userData = JSON.parse(userDataString) as User;
      this.debug('User data retrieved:', {
        id: userData.id,
        email: userData.email,
        tokenExpiryDate: userData.tokenExpiryDate,
        exp: userData.exp
      });
      return userData;
    } catch (error) {
      this.debug('Failed to retrieve user data:', error);
      // Clear corrupted user data
      await this.clearUserData();
      return null;
    }
  }

  /**
   * Clear stored user data
   */
  async clearUserData(): Promise<void> {
    await this.storage.removeItem(TokenManager.USER_DATA_KEY);
  }

  /**
   * Parse user data from token with smart detection, preferring auth_user data when available
   */
  async parseUserFromToken(
    token: string, 
    alwaysFetchUser: boolean, 
    fetchUserData: () => Promise<User | null>,
    authUser?: User
  ): Promise<User | null> {
    try {
      // If we have auth_user data from exchange response, prefer it
      if (authUser) {
        this.debug('Using auth_user data from response:', {
          id: authUser.id,
          email: authUser.email,
          tokenExpiryDate: authUser.tokenExpiryDate
        });
        // Store the auth_user data for future use
        await this.storeUserData(authUser);
        return authUser;
      }

      // Smart token handling: detect JWT vs JWE
      if (TokenUtils.isJWE(token)) {
        // For JWE tokens, we need to call /me API to get user data
        this.debug('JWE token detected, fetching from /me');
        return await fetchUserData();
      } else if (TokenUtils.isValidJWTStructure(token)) {
        // For JWT tokens, parse directly unless alwaysFetchUser is enabled
        if (alwaysFetchUser) {
          this.debug('Fetching user from /me (alwaysFetchUser)');
          return await fetchUserData();
        } else {
          return TokenUtils.parseJWT(token);
        }
      }
      
      return null;
    } catch (error) {
      return null;
    }
  }


  /**
   * Validate if token/user is still valid
   */
  isTokenValid(user: User): boolean {
    const isExpired = TokenUtils.isTokenExpired(user);
    
    if (user.tokenExpiryDate || user.exp || user.expiresAt) {
      const expirationMs = TokenUtils.getTokenExpiration(user);
      this.debug('Token validation:', {
        isExpired,
        tokenExpiryDate: user.tokenExpiryDate,
        exp: user.exp,
        expiresAt: user.expiresAt,
        expirationTime: expirationMs ? new Date(expirationMs).toISOString() : null,
        currentTime: new Date().toISOString()
      });
    } else {
      this.debug('Token has no expiration set');
    }
    
    return !isExpired;
  }

  /**
   * Setup automatic token refresh
   */
  setupTokenRefresh(user: User): void {
    this.clearRefreshTimer();
    
    if (!user.exp) return;

    // Refresh token 5 minutes before expiration
    const timeUntilExpiration = TokenUtils.getTimeUntilExpiration(user);
    const refreshTime = timeUntilExpiration - (5 * 60 * 1000); // 5 minutes before expiration
    
    if (refreshTime > 0) {
      this.refreshTimer = window.setTimeout(() => {
        this.refreshToken();
      }, refreshTime);
      
    }
  }

  /**
   * Clear token refresh timer
   */
  clearRefreshTimer(): void {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }
  }

  /**
   * Attempt to refresh the current token
   */
  private async refreshToken(): Promise<void> {
    try {
      
      // This will be called by the main client with the actual refresh logic
      // For now, we notify that the token needs refreshing
      this.onTokenExpired();
    } catch (error) {
      this.debug('Token refresh failed');
      this.onTokenExpired();
    }
  }

  /**
   * Get token expiration info
   */
  getTokenInfo(user: User): {
    expiresAt: Date | null;
    expiresIn: number;
    isExpired: boolean;
  } {
    const expirationMs = TokenUtils.getTokenExpiration(user);
    const timeUntilExpiration = TokenUtils.getTimeUntilExpiration(user);
    
    return {
      expiresAt: expirationMs ? new Date(expirationMs) : null,
      expiresIn: timeUntilExpiration,
      isExpired: TokenUtils.isTokenExpired(user),
    };
  }

  /**
   * Cleanup resources
   */
  async destroy(): Promise<void> {
    this.clearRefreshTimer();
    await this.clearUserData();
  }
}