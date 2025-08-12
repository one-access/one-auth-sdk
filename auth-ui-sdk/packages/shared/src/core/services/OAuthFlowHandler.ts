/**
 * OAuth Flow Handler Service
 * Manages OAuth authentication flows, PKCE, and popup handling
 */

import { OAuthProvider, OAuthOptions, OAuthCallbackParams, User, OneAuthError, ExchangeResponse } from '../types.js';
import { TokenUtils } from '../utils/TokenUtils.js';
import { TokenStorage } from '../security.js';

export class OAuthFlowHandler {
  private static readonly STATE_KEY = 'oneauth_oauth_state';
  private static readonly VERIFIER_KEY = 'oneauth_pkce_verifier';
  private static readonly ORIGINAL_URI_KEY = 'oneauth_original_request_uri';

  constructor(
    private apiUrl: string,
    private redirectUri: string,
    private onApiRequest: <T>(endpoint: string, options: RequestInit) => Promise<T>,
    private createError: (code: string, message: string, status?: number) => OneAuthError,
    private debug: (message: string, ...args: any[]) => void
  ) {}

  /**
   * Start OAuth flow with social provider
   */
  async startOAuthFlow(provider: OAuthProvider, options: Partial<OAuthOptions> = {}): Promise<void> {
    try {
      const state = this.generateState();
      let redirectUri = options.redirectUri || this.redirectUri;
      
      // Convert relative redirect URI to absolute URL
      if (typeof window !== 'undefined' && redirectUri.startsWith('/')) {
        redirectUri = `${window.location.origin}${redirectUri}`;
      }

      // Server will validate redirect URI during OAuth flow
      
      // Generate PKCE parameters for security
      const { verifier, challenge } = await TokenUtils.generatePKCEPair();
      
      // Store PKCE verifier and state for verification during callback
      this.storeOAuthState(state, verifier);
      
      const params = this.buildOAuthParams(redirectUri, state, challenge, options);

      // Handle original request URI for post-auth redirect
      this.handleOriginalRequestUri(options.originalRequestUri);

      this.debug(`OAuth: Starting ${provider} flow`);
      const authUrl = `${this.apiUrl}/oauth2/authorize/${provider}?${params.toString()}`;
      
      if (options.popup) {
        return this.handleOAuthPopup(authUrl, options.popup);
      } else {
        // Full page redirect
        window.location.href = authUrl;
      }
    } catch (error) {
      throw error;
    }
  }

  /**
   * Handle OAuth callback from redirect or popup
   */
  async handleOAuthCallback(
    params: OAuthCallbackParams, 
    parseUserFromToken: (token: string, authUser?: User) => Promise<User | null>
  ): Promise<User | null> {
    try {
      this.debug('OAuth: Callback processing started:', {
        hasCode: !!params.code,
        hasState: !!params.state,
        hasError: !!params.error,
        hasToken: !!params.token
      });

      // Basic parameter check - server will handle comprehensive validation
      if (params.error) {
        this.debug('OAuth error:', params.error, params.error_description);
        throw this.createError('OAUTH_ERROR', params.error_description || params.error);
      }

      // Verify and clean up state
      this.validateAndCleanupState(params.state);

      let token: string;
      let authUser: User | undefined;

      // Handle authorization code flow (PKCE)
      if (params.code) {
        const exchangeResponse = await this.exchangeCodeForToken(params.code);
        token = exchangeResponse.token;
        authUser = exchangeResponse.auth_user;
        
        // Add token expiry date from exchange response
        if (exchangeResponse.token_expiry_date && authUser) {
          authUser.tokenExpiryDate = exchangeResponse.token_expiry_date;
        }
        
        this.debug('OAuth: Exchange complete:', {
          hasToken: !!token,
          hasAuthUser: !!authUser,
          tokenExpiryDate: exchangeResponse.token_expiry_date,
          userEmail: authUser?.email
        });
        
      } 
      // Handle legacy direct token flow (backward compatibility)
      else if (params.token) {
        token = params.token;
      } 
      else {
        return null;
      }

      // Parse user from token, with auth_user data if available
      const user = await parseUserFromToken(token, authUser);
      this.debug('OAuth: User parsed from token:', {
        id: user?.id,
        email: user?.email,
        tokenExpiryDate: user?.tokenExpiryDate
      });
      
      if (!user) {
        throw this.createError('INVALID_TOKEN', 'Unable to parse user from OAuth token');
      }

      // Always log successful OAuth login
      this.debug('OAuth: Login successful');

      // Handle post-auth redirect
      this.handlePostAuthRedirect();

      return user;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Handle OAuth popup flow
   */
  private async handleOAuthPopup(authUrl: string, popupOptions: OAuthOptions['popup'] = {}): Promise<void> {
    return new Promise((resolve, reject) => {
      const popup = window.open(
        authUrl,
        'oneauth-oauth',
        `width=${popupOptions.width || 500},height=${popupOptions.height || 600},scrollbars=yes,resizable=yes`
      );

      if (!popup) {
        reject(this.createError('POPUP_BLOCKED', 'OAuth popup was blocked'));
        return;
      }

      const checkClosed = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkClosed);
          reject(this.createError('POPUP_CLOSED', 'OAuth popup was closed'));
        }
      }, 1000);

      // Listen for OAuth callback
      const handleMessage = (event: MessageEvent) => {
        if (event.origin !== window.location.origin) return;
        
        if (event.data?.type === 'oneauth-oauth-callback') {
          clearInterval(checkClosed);
          popup.close();
          window.removeEventListener('message', handleMessage);

          if (event.data.error) {
            reject(this.createError('OAUTH_ERROR', event.data.error));
          } else {
            resolve();
          }
        }
      };

      window.addEventListener('message', handleMessage);
    });
  }

  /**
   * Build OAuth authorization parameters
   */
  private buildOAuthParams(
    redirectUri: string, 
    state: string, 
    challenge: string, 
    options: Partial<OAuthOptions>
  ): URLSearchParams {
    const params = new URLSearchParams({
      redirect_uri: redirectUri,
      state,
      code_challenge: challenge,
      code_challenge_method: 'S256',
      response_type: 'code',
    });

    if (options.scopes?.length) {
      params.set('scope', options.scopes.join(' '));
    }

    return params;
  }

  /**
   * Store OAuth state and PKCE verifier
   * Note: PKCE verifier is obfuscated to prevent casual inspection
   * This provides limited protection - XSS attacks can still access sessionStorage
   */
  private storeOAuthState(state: string, verifier: string): void {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(OAuthFlowHandler.STATE_KEY, state);
      // Obfuscate PKCE verifier to prevent casual inspection
      const obfuscatedVerifier = TokenStorage.encodeToken(verifier);
      sessionStorage.setItem(OAuthFlowHandler.VERIFIER_KEY, obfuscatedVerifier);
    }
  }

  /**
   * Validate state parameter and cleanup stored values
   */
  private validateAndCleanupState(receivedState?: string): void {
    const storedState = typeof window !== 'undefined' ? 
      sessionStorage.getItem(OAuthFlowHandler.STATE_KEY) : null;
    

    if (receivedState && storedState && receivedState !== storedState) {
      this.debug('OAuth: State mismatch detected');
      throw this.createError('INVALID_STATE', 'OAuth state mismatch - possible CSRF attack');
    }
    
    if (receivedState && storedState && receivedState === storedState) {
      this.debug('OAuth: State validation passed');
    }

    // Clean up stored state
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem(OAuthFlowHandler.STATE_KEY);
    }
  }

  /**
   * Exchange authorization code for access token and user data
   */
  private async exchangeCodeForToken(code: string): Promise<ExchangeResponse> {
    
    // Get stored PKCE verifier and decode it
    const storedVerifier = typeof window !== 'undefined' ? 
      sessionStorage.getItem(OAuthFlowHandler.VERIFIER_KEY) : null;
    
    if (!storedVerifier) {
      throw this.createError('MISSING_PKCE_VERIFIER', 'PKCE code verifier not found in storage');
    }

    // Decode the obfuscated PKCE verifier
    const codeVerifier = TokenStorage.decodeToken(storedVerifier);
    

    // Clean up stored PKCE verifier
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem(OAuthFlowHandler.VERIFIER_KEY);
    }

    // Exchange authorization code for token
    let redirectUri = this.redirectUri;
    
    // Convert relative redirect URI to absolute URL for token exchange
    if (typeof window !== 'undefined' && redirectUri.startsWith('/')) {
      redirectUri = `${window.location.origin}${redirectUri}`;
    }

    
    this.debug('OAuth: Exchanging code for token:', {
      codeLength: code.length,
      hasVerifier: !!codeVerifier,
      redirectUri
    });
    
    const exchangeResponse = await this.onApiRequest<ExchangeResponse>('/auth/exchange', {
      method: 'POST',
      body: JSON.stringify({
        code,
        code_verifier: codeVerifier,
        redirect_uri: redirectUri
      })
    });
    
    this.debug('OAuth: Token exchange response:', {
      hasToken: !!exchangeResponse.token,
      hasAuthUser: !!exchangeResponse.auth_user,
      tokenExpiryDate: exchangeResponse.token_expiry_date,
      expiresIn: exchangeResponse.expires_in
    });


    if (!exchangeResponse.token) {
      throw this.createError('TOKEN_EXCHANGE_FAILED', 'No token received from code exchange');
    }

    return exchangeResponse;
  }

  /**
   * Handle original request URI storage and retrieval
   */
  private handleOriginalRequestUri(originalRequestUri?: string): void {
    // Add original request URI - use provided value or auto-capture current path
    if (!originalRequestUri && typeof window !== 'undefined') {
      originalRequestUri = window.location.pathname + window.location.search;
    }
    
    if (originalRequestUri) {
      // Store it in session storage for later retrieval
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(OAuthFlowHandler.ORIGINAL_URI_KEY, originalRequestUri);
      }
    }
  }

  /**
   * Handle post-authentication redirect
   */
  private handlePostAuthRedirect(): void {
    if (typeof window !== 'undefined') {
      // Check both sessionStorage and URL parameters for original_request_uri
      let originalRequestUri = sessionStorage.getItem(OAuthFlowHandler.ORIGINAL_URI_KEY);
      
      // Also check URL parameters as fallback (for cases where server returns it in callback)
      if (!originalRequestUri) {
        const urlParams = new URLSearchParams(window.location.search);
        originalRequestUri = urlParams.get('original_request_uri');
      }
      
      // Clean up stored original request URI
      sessionStorage.removeItem(OAuthFlowHandler.ORIGINAL_URI_KEY);
      
      if (originalRequestUri && originalRequestUri !== window.location.pathname) {
        // Redirect to the original requested page
        this.debug('OAuth: Redirecting to', originalRequestUri);
        window.location.href = originalRequestUri;
      }
    }
  }

  /**
   * Generate cryptographically secure state parameter
   */
  private generateState(): string {
    return TokenUtils.generateRandomString(32);
  }

  /**
   * Cleanup OAuth flow resources
   */
  cleanup(): void {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem(OAuthFlowHandler.STATE_KEY);
      sessionStorage.removeItem(OAuthFlowHandler.VERIFIER_KEY);
      sessionStorage.removeItem(OAuthFlowHandler.ORIGINAL_URI_KEY);
    }
  }
}