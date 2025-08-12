/**
 * Refactored OneAuth Core Client
 * Main authentication client composed of focused service classes
 */

import { 
  OneAuthConfig, 
  User, 
  LoginRequest, 
  RegisterRequest,
  VerifyEmailRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  OAuthProvider,
  OAuthOptions,
  EmailContinuationResult,
  OneAuthError,
  OAuthCallbackParams,
  RegistrationResult,
  AuthEventHandler,
  AuthEventMap
} from './types.js';
import { AuthEventEmitter } from './events.js';
import { createStorageAdapter } from './storage.js';
import { TokenStorageManager } from './security.js';
import { TokenManager } from './services/TokenManager.js';
import { OAuthFlowHandler } from './services/OAuthFlowHandler.js';
import { AuthApiClient } from './services/AuthApiClient.js';
import { UserSessionManager } from './services/UserSessionManager.js';

export class OneAuthClient {
  public config: Required<OneAuthConfig>;
  
  // Core services
  private tokenStorage: TokenStorageManager;
  private tokenManager: TokenManager;
  private oauthHandler: OAuthFlowHandler;
  private apiClient: AuthApiClient;
  private sessionManager: UserSessionManager;
  private events: AuthEventEmitter;
  private initPromise: Promise<void>;

  constructor(config: OneAuthConfig) {
    // Merge with defaults for simplified configuration
    this.config = {
      apiUrl: config.apiUrl,
      appName: config.appName || 'OneAuth',
      authMode: config.authMode,
      alwaysFetchUser: config.alwaysFetchUser ?? false,
      enableVerificationInput: config.enableVerificationInput ?? false,
      providers: config.providers || ['github', 'google'],
      ui: {
        showUserEmail: config.ui?.showUserEmail ?? true,
        redirectUri: config.ui?.redirectUri || '/auth/callback',
        oauthDisplayMode: config.ui?.oauthDisplayMode || 'redirect',
        showSecuredBy: config.ui?.showSecuredBy ?? true,
        poweredByText: config.ui?.poweredByText || 'Secured by OneAuth',
      },
      advanced: {
        storage: config.advanced?.storage || createStorageAdapter('localStorage'),
        debug: config.advanced?.debug ?? false,
        security: {
          encryptTokens: config.advanced?.security?.encryptTokens ?? true,
        },
      }
    };

    if (this.config.advanced?.debug) {
      console.log('[OneAuth] Initializing with config:', {
        apiUrl: this.config.apiUrl,
        appName: this.config.appName,
        authMode: this.config.authMode,
        alwaysFetchUser: this.config.alwaysFetchUser,
        providers: this.config.providers,
        encryptTokens: this.config.advanced?.security?.encryptTokens
      });
    }

    // Initialize event system
    this.events = new AuthEventEmitter();

    // Initialize token storage manager
    this.tokenStorage = new TokenStorageManager({
      obfuscateTokens: this.config.advanced.security?.encryptTokens ?? true
    });

    // Initialize token manager
    this.tokenManager = new TokenManager(
      this.config.advanced.storage!,
      this.tokenStorage,
      (user: User) => this.handleTokenRefresh(user),
      () => this.handleTokenExpired(),
      (...args) => this.debug(...args)
    );

    // Initialize session manager
    this.sessionManager = new UserSessionManager(
      this.tokenManager,
      this.events,
      (...args) => this.debug(...args)
    );

    // Initialize API client
    this.apiClient = new AuthApiClient(
      this.config.apiUrl,
      this.tokenStorage,
      () => this.tokenManager.getToken(),
      (code, message, status) => this.createError(code, message, status),
      (...args) => this.debug(...args)
    );

    // Initialize OAuth handler
    this.oauthHandler = new OAuthFlowHandler(
      this.config.apiUrl,
      this.config.ui.redirectUri || '/auth/callback',
      (endpoint, options) => this.apiClient['apiRequest'](endpoint, options),
      (code, message, status) => this.createError(code, message, status),
      (...args) => this.debug(...args)
    );

    // Event methods are implemented directly in the class

    // Initialize client and store the promise
    this.initPromise = this.init();
  }

  // ==================== PUBLIC API ====================

  /**
   * Wait for initialization to complete
   */
  async waitForInit(): Promise<void> {
    await this.initPromise;
  }

  /**
   * Get current authenticated user
   */
  getCurrentUser(): User | null {
    return this.sessionManager.getCurrentUser();
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return this.sessionManager.isAuthenticated();
  }

  /**
   * Sign in with email and password
   */
  async signIn(credentials: LoginRequest): Promise<User> {
    try {
      this.events.emit('auth:loading', true);

      const response = await this.apiClient.login(credentials);
      await this.tokenManager.storeToken(response.token);
      
      // Use auth_user data from login response, similar to OAuth flow
      const user = await this.parseUserFromToken(response.token, response.auth_user);
      if (!user) {
        throw this.createError('INVALID_TOKEN', 'Unable to parse user from token');
      }

      // Add token expiry date from response
      if (response.token_expiry_date) {
        user.tokenExpiryDate = response.token_expiry_date;
        this.debug('Token expiry date set:', response.token_expiry_date);
      }

      await this.sessionManager.setUser(user);
      this.events.emit('auth:loading', false);
      
      this.debug('Sign in successful:', {
        id: user.id,
        email: user.email,
        tokenExpiryDate: user.tokenExpiryDate
      });
      
      return user;
    } catch (error) {
      this.events.emit('auth:loading', false);
      this.events.emit('auth:error', error as OneAuthError);
      throw error;
    }
  }

  /**
   * Register new user
   */
  async register(data: RegisterRequest): Promise<RegistrationResult> {
    try {
      this.events.emit('auth:loading', true);

      const result = await this.apiClient.register(data);
      
      this.events.emit('auth:register', result);
      this.events.emit('auth:loading', false);
      

      return result;
    } catch (error) {
      this.events.emit('auth:loading', false);
      this.events.emit('auth:error', error as OneAuthError);
      throw error;
    }
  }

  /**
   * Verify email with code
   */
  async verifyEmail(data: VerifyEmailRequest): Promise<{ verified: boolean }> {
    try {
      this.events.emit('auth:loading', true);

      const result = await this.apiClient.verifyEmail(data);
      
      this.events.emit('auth:loading', false);
      return result;
    } catch (error) {
      this.events.emit('auth:loading', false);
      this.events.emit('auth:error', error as OneAuthError);
      throw error;
    }
  }

  /**
   * Send forgot password email
   */
  async forgotPassword(data: ForgotPasswordRequest): Promise<{ message: string }> {
    try {
      this.events.emit('auth:loading', true);

      const result = await this.apiClient.forgotPassword(data);
      
      this.events.emit('auth:loading', false);
      return result;
    } catch (error) {
      this.events.emit('auth:loading', false);
      this.events.emit('auth:error', error as OneAuthError);
      throw error;
    }
  }

  /**
   * Reset password with token
   */
  async resetPassword(data: ResetPasswordRequest): Promise<{ message: string }> {
    try {
      this.events.emit('auth:loading', true);

      const result = await this.apiClient.resetPassword(data);
      
      this.events.emit('auth:loading', false);
      return result;
    } catch (error) {
      this.events.emit('auth:loading', false);
      this.events.emit('auth:error', error as OneAuthError);
      throw error;
    }
  }

  /**
   * Start OAuth flow with social provider
   */
  async signInWithProvider(provider: OAuthProvider, options: Partial<OAuthOptions> = {}): Promise<void> {
    try {
      await this.oauthHandler.startOAuthFlow(provider, options);
    } catch (error) {
      this.events.emit('auth:error', error as OneAuthError);
      throw error;
    }
  }

  /**
   * Handle OAuth callback (for redirect flow or popup)
   */
  async handleOAuthCallback(params: OAuthCallbackParams): Promise<User | null> {
    try {
      const user = await this.oauthHandler.handleOAuthCallback(
        params,
        (token, authUser) => this.processOAuthToken(token, authUser)
      );

      return user;
    } catch (error) {
      this.events.emit('auth:error', error as OneAuthError);
      throw error;
    }
  }

  /**
   * Check if email exists (for continuation flow)
   */
  async checkEmailExists(email: string): Promise<EmailContinuationResult> {
    try {
      const response = await this.apiClient.checkEmailExists(email);
      
      // Based on server response, determine the flow
      if (response.exists && response.verified) {
        return 'login';
      } else if (response.exists && !response.verified) {
        return 'verify';
      } else {
        return 'register';
      }
    } catch (error) {
      // If endpoint doesn't exist, default to register flow
      return 'register';
    }
  }

  /**
   * Sign out user
   */
  async signOut(): Promise<void> {
    try {
      // Optional: Call logout endpoint on server
      await this.apiClient.logout();
      
      await this.tokenManager.clearToken();
      await this.sessionManager.clearUser();
    } catch (error) {
      this.events.emit('auth:error', error as OneAuthError);
      throw error;
    }
  }

  /**
   * Get the current authentication token
   */
  async getAuthToken(): Promise<string | null> {
    return this.tokenManager.getToken();
  }

  /**
   * Refresh user session data
   */
  async refreshAuth(): Promise<void> {
    await this.sessionManager.refreshSession(() => this.apiClient.getCurrentUser());
  }

  /**
   * Get session information
   */
  getSessionInfo() {
    return this.sessionManager.getSessionInfo();
  }

  /**
   * Check if UI should display content for specific role
   * WARNING: This is for UI display logic only - NOT security enforcement!
   * All authorization must be verified server-side.
   */
  shouldDisplayForRole(role: string): boolean {
    return this.sessionManager.shouldDisplayForRole(role);
  }

  /**
   * Check if UI should display content for any of the specified roles
   * WARNING: This is for UI display logic only - NOT security enforcement!
   * All authorization must be verified server-side.
   */
  shouldDisplayForAnyRole(roles: string[]): boolean {
    return this.sessionManager.shouldDisplayForAnyRole(roles);
  }

  // ==================== BACKWARD COMPATIBILITY ALIASES ====================
  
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
   * Subscribe to authentication events with strong typing
   */
  on<K extends keyof AuthEventMap>(
    event: K, 
    handler: AuthEventHandler<K>
  ): () => void {
    return this.events.on(event, handler);
  }

  once<K extends keyof AuthEventMap>(
    event: K, 
    handler: AuthEventHandler<K>
  ): () => void {
    return this.events.once(event, handler);
  }

  off(event: keyof AuthEventMap): void {
    return this.events.off(event);
  }

  // ==================== PRIVATE METHODS ====================

  /**
   * Initialize the client - check for existing token and set up session
   */
  private async init(): Promise<void> {
    try {
      this.debug('Starting client initialization');
      
      const initialized = await this.sessionManager.initializeFromToken(
        this.config.alwaysFetchUser,
        () => this.apiClient.getCurrentUser()
      );
      
      if (initialized) {
        const user = this.sessionManager.getCurrentUser();
        if (user) {
          this.debug('Session restored successfully:', {
            id: user.id,
            email: user.email,
            tokenExpiryDate: user.tokenExpiryDate,
            isAuthenticated: true
          });
        }
      } else {
        this.debug('No existing session found during initialization');
      }
    } catch (error) {
      this.debug('Initialization error:', error);
    }
  }

  /**
   * Parse user data from token using token manager
   */
  private async parseUserFromToken(token: string, authUser?: User): Promise<User | null> {
    return this.tokenManager.parseUserFromToken(
      token,
      this.config.alwaysFetchUser,
      () => this.apiClient.getCurrentUser(),
      authUser
    );
  }

  /**
   * Process OAuth token and set up user session
   */
  private async processOAuthToken(token: string, authUser?: User): Promise<User | null> {
    await this.tokenManager.storeToken(token);
    const user = await this.parseUserFromToken(token, authUser);
    
    if (user) {
      await this.sessionManager.setUser(user);
    }
    
    return user;
  }

  /**
   * Handle token refresh callback
   */
  private async handleTokenRefresh(_user: User): Promise<void> {
    try {
      const response = await this.apiClient.refreshToken();
      await this.tokenManager.storeToken(response.token);
      
      const refreshedUser = await this.parseUserFromToken(response.token);
      if (refreshedUser) {
        await this.sessionManager.setUser(refreshedUser);
        this.events.emit('auth:token:refresh', refreshedUser);
      }
    } catch (error) {
      this.debug('Token refresh failed');
      await this.handleTokenExpired();
    }
  }

  /**
   * Handle token expiration
   */
  private async handleTokenExpired(): Promise<void> {
    await this.signOut();
  }

  /**
   * Create error with consistent format
   */
  private createError(code: string, message: string, status?: number): OneAuthError {
    return {
      name: 'OneAuthError',
      message,
      type: 'auth',
      code,
      status,
      retryable: false
    };
  }

  /**
   * Debug logging
   */
  private debug(...args: any[]): void {
    if (this.config.advanced?.debug) {
      console.log('[OneAuth]', ...args);
    }
  }

  /**
   * Cleanup resources and security tokens
   */
  destroy(): void {
    this.tokenManager.destroy();
    this.sessionManager.destroy();
    this.oauthHandler.cleanup();
    this.tokenStorage.cleanup();
    this.events.removeAllListeners();
  }

  // ==================== TEST METHODS ====================
  // These methods are exposed for testing purposes

  /**
   * Set token directly (for testing)
   */
  async setToken(token: string): Promise<void> {
    await this.tokenManager.storeToken(token);
  }

  /**
   * Get token directly (for testing)
   */
  async getToken(): Promise<string | null> {
    return this.tokenManager.getToken();
  }

  /**
   * Setup token refresh (for testing)
   */
  setupTokenRefresh(user: User): void {
    this.tokenManager.setupTokenRefresh(user);
  }

  /**
   * Refresh token manually (for testing)
   */
  async refreshToken(): Promise<void> {
    await this.apiClient.refreshToken();
  }

  /**
   * Make API request directly (for testing)
   */
  async apiRequest(url: string, options: RequestInit = {}): Promise<any> {
    return this.apiClient.makeRequest(url, options);
  }

  /**
   * Clear token directly (for testing)
   */
  async clearToken(): Promise<void> {
    await this.tokenManager.clearToken();
  }
}