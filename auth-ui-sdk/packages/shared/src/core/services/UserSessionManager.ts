/**
 * User Session Manager Service
 * Manages user state, session lifecycle, and authentication status
 */

import { User, AuthEventMap } from '../types.js';
import { AuthEventEmitter } from '../events.js';
import { TokenManager } from './TokenManager.js';

export class UserSessionManager {
  private currentUser: User | null = null;

  constructor(
    private tokenManager: TokenManager,
    private events: AuthEventEmitter,
    private debug: (message: string, ...args: any[]) => void
  ) {}

  /**
   * Get current authenticated user
   */
  getCurrentUser(): User | null {
    return this.currentUser;
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return this.currentUser !== null && this.tokenManager.isTokenValid(this.currentUser);
  }

  /**
   * Set current user and update session state
   */
  async setUser(user: User): Promise<void> {
    const wasAuthenticated = this.isAuthenticated();
    const previousUser = this.currentUser;
    
    this.currentUser = user;
    
    // Setup token refresh for new user
    this.tokenManager.setupTokenRefresh(user);
    
    // Emit appropriate events
    if (!wasAuthenticated) {
      this.debug('User authenticated:', {
        id: user.id,
        email: user.email,
        tokenExpiryDate: user.tokenExpiryDate,
        exp: user.exp
      });
      this.events.emit('auth:login', user);
    } else if (previousUser?.id !== user.id) {
      this.debug('User switched:', {
        from: previousUser?.email,
        to: user.email
      });
      this.events.emit('auth:login', user);
    } else {
      this.debug('User data updated for:', user.email);
    }
  }

  /**
   * Clear current user and end session
   */
  async clearUser(): Promise<void> {
    if (this.currentUser) {
      this.debug('User session ended');
      this.currentUser = null;
      this.tokenManager.clearRefreshTimer();
      this.events.emit('auth:logout');
    }
  }

  /**
   * Update user data (for profile updates, etc.)
   */
  updateUserData(updates: Partial<User>): void {
    if (this.currentUser) {
      this.currentUser = {
        ...this.currentUser,
        ...updates,
      };
      
      // Silently update user data
      // Could emit a user:updated event if needed
    }
  }

  /**
   * Get user session information
   */
  getSessionInfo(): {
    isAuthenticated: boolean;
    user: User | null;
    tokenInfo: ReturnType<TokenManager['getTokenInfo']> | null;
  } {
    const tokenInfo = this.currentUser ? this.tokenManager.getTokenInfo(this.currentUser) : null;
    
    return {
      isAuthenticated: this.isAuthenticated(),
      user: this.currentUser,
      tokenInfo,
    };
  }

  /**
   * Check if UI should display content for specific role
   * WARNING: This is for UI display logic only - NOT security enforcement!
   * All authorization must be verified server-side.
   */
  shouldDisplayForRole(role: string): boolean {
    return this.currentUser?.roles?.includes(role) ?? false;
  }

  /**
   * Check if UI should display content for any of the specified roles
   * WARNING: This is for UI display logic only - NOT security enforcement!
   * All authorization must be verified server-side.
   */
  shouldDisplayForAnyRole(roles: string[]): boolean {
    if (!this.currentUser?.roles) return false;
    return roles.some(role => this.currentUser!.roles!.includes(role));
  }

  /**
   * Check if UI should display content for all of the specified roles
   * WARNING: This is for UI display logic only - NOT security enforcement!
   * All authorization must be verified server-side.
   */
  shouldDisplayForAllRoles(roles: string[]): boolean {
    if (!this.currentUser?.roles) return false;
    return roles.every(role => this.currentUser!.roles!.includes(role));
  }

  // ==================== BACKWARD COMPATIBILITY ALIASES ====================
  // These methods are deprecated - use shouldDisplayFor* methods instead
  
  /**
   * @deprecated Use shouldDisplayForRole() instead. This is UI logic only!
   */
  hasRole(role: string): boolean {
    return this.shouldDisplayForRole(role);
  }

  /**
   * @deprecated Use shouldDisplayForAnyRole() instead. This is UI logic only!
   */
  hasAnyRole(roles: string[]): boolean {
    return this.shouldDisplayForAnyRole(roles);
  }

  /**
   * @deprecated Use shouldDisplayForAllRoles() instead. This is UI logic only!
   */
  hasAllRoles(roles: string[]): boolean {
    return this.shouldDisplayForAllRoles(roles);
  }

  /**
   * Check if user email is verified
   */
  isEmailVerified(): boolean {
    return this.currentUser?.emailVerified ?? false;
  }

  /**
   * Get user's OAuth provider (if applicable)
   */
  getAuthProvider(): string | null {
    return this.currentUser?.provider || null;
  }

  /**
   * Check if session is nearing expiration
   */
  isSessionNearExpiration(warningMinutes: number = 10): boolean {
    if (!this.currentUser) return false;
    
    const tokenInfo = this.tokenManager.getTokenInfo(this.currentUser);
    if (!tokenInfo.expiresAt) return false;
    
    const warningTime = warningMinutes * 60 * 1000; // Convert to milliseconds
    const timeUntilExpiration = tokenInfo.expiresAt.getTime() - Date.now();
    
    return timeUntilExpiration <= warningTime && timeUntilExpiration > 0;
  }

  /**
   * Get time until session expires
   */
  getTimeUntilExpiration(): {
    milliseconds: number;
    minutes: number;
    seconds: number;
    humanReadable: string;
  } {
    if (!this.currentUser) {
      return {
        milliseconds: 0,
        minutes: 0,
        seconds: 0,
        humanReadable: 'Not authenticated',
      };
    }

    const tokenInfo = this.tokenManager.getTokenInfo(this.currentUser);
    const ms = Math.max(0, tokenInfo.expiresIn);
    const minutes = Math.floor(ms / (60 * 1000));
    const seconds = Math.floor((ms % (60 * 1000)) / 1000);

    let humanReadable: string;
    if (ms === Infinity) {
      humanReadable = 'Never expires';
    } else if (ms === 0) {
      humanReadable = 'Expired';
    } else if (minutes > 0) {
      humanReadable = `${minutes}m ${seconds}s`;
    } else {
      humanReadable = `${seconds}s`;
    }

    return {
      milliseconds: ms,
      minutes,
      seconds,
      humanReadable,
    };
  }

  /**
   * Initialize session from stored token
   */
  async initializeFromToken(
    alwaysFetchUser: boolean,
    fetchUserData: () => Promise<User | null>
  ): Promise<boolean> {
    try {

      const token = await this.tokenManager.getToken();
      if (!token) {
        this.debug('No token found in storage');
        return false;
      }
      
      this.debug('Token found in storage, initializing session');

      // First try to load stored user data
      let user = await this.tokenManager.getUserData();
      
      // If no stored user data or we always fetch, parse from token  
      if (!user || alwaysFetchUser) {
        this.debug('Parsing user from token (alwaysFetch:', alwaysFetchUser, ')');
        user = await this.tokenManager.parseUserFromToken(token, alwaysFetchUser, fetchUserData);
        if (user) {
          this.debug('Parsed user from token:', {
            id: user.id,
            email: user.email,
            tokenExpiryDate: user.tokenExpiryDate
          });
        }
      } else {
        this.debug('Using stored user data:', {
          id: user.id,
          email: user.email,
          tokenExpiryDate: user.tokenExpiryDate
        });
      }
      
      if (!user) {
        this.debug('Failed to get user data');
        await this.tokenManager.clearToken();
        return false;
      }
      
      const isValid = this.tokenManager.isTokenValid(user);
      
      if (isValid) {
        this.debug('Token valid, setting up session for:', {
          email: user.email,
          tokenExpiryDate: user.tokenExpiryDate,
          exp: user.exp
        });
        await this.setUser(user);
        return true;
      } else {
        this.debug('Token expired, clearing session for:', user.email);
        await this.tokenManager.clearToken();
        return false;
      }
    } catch (error) {
      this.debug('Session init failed:', error);
      return false;
    }
  }

  /**
   * Refresh user session data
   */
  async refreshSession(fetchUserData: () => Promise<User | null>): Promise<void> {
    if (!this.isAuthenticated()) {
      throw new Error('User not authenticated');
    }

    const updatedUser = await fetchUserData();
    if (updatedUser) {
      await this.setUser(updatedUser);
    }
  }

  /**
   * Extend session by refreshing token
   */
  async extendSession(refreshToken: () => Promise<{ user: User; token: string }>): Promise<void> {
    if (!this.isAuthenticated()) {
      throw new Error('User not authenticated');
    }

    try {
      const { user, token } = await refreshToken();
      await this.tokenManager.storeToken(token);
      await this.setUser(user);
      
      this.events.emit('auth:token:refresh', user);
      // Session extended
    } catch (error) {
      this.debug('Session extension failed');
      // Clear session on refresh failure
      await this.clearUser();
      await this.tokenManager.clearToken();
      throw error;
    }
  }

  /**
   * Cleanup session resources
   */
  destroy(): void {
    this.currentUser = null;
    this.tokenManager.clearRefreshTimer();
  }
}