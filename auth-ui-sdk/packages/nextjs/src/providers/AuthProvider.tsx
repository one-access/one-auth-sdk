/**
 * OneAuth Next.js AuthProvider
 * Framework-agnostic authentication provider with Next.js SSR implementation
 */

'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { OneAuthClient, CookieStorageAdapter, injectScopedTheme, processThemeInput, createOAuthProcessingStyles, defaultTheme, useStyles } from 'oneauth-shared';
import type { 
  AuthConfig,
  User,
  LoginCredentials,
  RegisterData,
  OAuthProvider,
  AuthContext as CoreAuthContext,
  RegistrationResult,
  ThemeVariables,
  ThemeInput
} from 'oneauth-shared';
import type { 
  AuthProviderProps,
  UseAuthReturn,
  NextAuthConfig 
} from '../types/index.js';

// ==================== NEXT.JS AUTH CONTEXT ====================

/** Next.js-specific auth context that extends core AuthContext */
interface NextAuthContext extends CoreAuthContext {
  // Next.js-specific client instance access
  client: OneAuthClient;
  
  // SSR compatibility
  isClient: boolean;
  
  // Modal state for Next.js UI components
  isModalOpen: boolean;
  showModal: (mode?: 'login' | 'register') => void;
  hideModal: () => void;
  
  // Next.js-specific utility methods
  refreshUser: () => Promise<void>;
  refreshFromServer: () => Promise<void>;
  
  // Theme configuration
  theme?: ThemeInput;
  themeScopeId: string;
}

const AuthContext = createContext<NextAuthContext | null>(null);

// ==================== AUTH PROVIDER COMPONENT ====================

export function AuthProvider({ children, theme, ...configProps }: AuthProviderProps) {
  // Core auth state
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [themeScopeId] = useState(() => 
    typeof window !== 'undefined' ? `theme-${Math.random().toString(36).substr(2, 9)}` : ''
  );
  
  // OAuth processing state - check URL params immediately
  const [isProcessingOAuth] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const hasOAuthParams = !!(params.get('code') || params.get('state') || params.get('error') || params.get('token'));
      // Only show overlay if we have OAuth params and we're on a callback-like path
      return hasOAuthParams && (
        window.location.pathname.includes('/auth/callback') || 
        window.location.pathname.includes('/callback') ||
        hasOAuthParams // Show for any path with OAuth params
      );
    }
    return false;
  });
  
  // Enhanced config for Next.js with SSR support
  const config: AuthConfig = {
    ...configProps.config,
    // Use cookies by default for SSR compatibility
    advanced: {
      ...configProps.config.advanced,
      storage: configProps.useCookies !== false 
        ? new CookieStorageAdapter({
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 60 * 24 * 7, // 1 week
            domain: configProps.cookieDomain,
          })
        : configProps.config.advanced?.storage,
    },
    // Default redirect for Next.js
    ui: {
      ...configProps.config.ui,
      redirectUri: configProps.config.ui?.redirectUri || (
        typeof window !== 'undefined' 
          ? `${window.location.origin}${configProps.apiBasePath || '/api/auth'}/callback`
          : `${configProps.config.ui?.redirectUri || 'http://localhost:3000/api/auth/callback'}`
      ),
    },
  };
  
  // Client instance (stable reference)
  const [client] = useState(() => new OneAuthClient(config));

  // Handle SSR/client hydration
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Initialize and listen to auth events
  useEffect(() => {
    if (!isClient) return;

    // Initialize client and check for existing session
    const initializeAuth = async () => {
      // Wait for client initialization to complete
      await client.waitForInit();
      
      // Check for existing user after init
      const currentUser = client.getCurrentUser();
      if (currentUser) {
        if (config.advanced?.debug) {
          console.log('[OneAuth Next.js] Existing user found on mount:', {
            userId: currentUser.id,
            email: currentUser.email,
            isAuthenticated: client.isAuthenticated()
          });
        }
        setUser(currentUser);
      } else if (config.advanced?.debug) {
        console.log('[OneAuth Next.js] No existing user found on mount');
      }
      
      // Handle OAuth callback after checking session
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
      const state = urlParams.get('state');
      const error = urlParams.get('error');
      const token = urlParams.get('token'); // Legacy support

      // Handle OAuth callback if parameters are present
      if (code || token || error) {
        if (config.advanced?.debug) {
          console.log('[OneAuth Next.js] OAuth callback processing:', {
            hasCode: !!code,
            hasState: !!state,
            hasError: !!error
          });
        }
        setIsLoading(true);
        try {
          if (error) {
            const errorMessage = urlParams.get('error_description') || error;
            throw new Error(`OAuth error: ${errorMessage}`);
          }

          // Handle authorization code or legacy token
          if (code && state) {
            await client.handleOAuthCallback({ code, state: state || undefined });
          } else if (token) {
            await client.handleOAuthCallback({ token, state: state || undefined });
          }

          // Clean up URL after successful callback
          if (typeof window !== 'undefined' && window.history.replaceState) {
            const cleanUrl = `${window.location.origin}${window.location.pathname}`;
            window.history.replaceState({}, document.title, cleanUrl);
          }
        } catch (callbackError) {
          if (config.advanced?.debug) {
            console.error('[OneAuth Next.js] OAuth callback error:', callbackError);
          }
          setError(callbackError instanceof Error ? callbackError : new Error('OAuth callback failed'));
        } finally {
          setIsLoading(false);
        }
      }
    };

    // Start initialization
    initializeAuth();

    // Listen to auth events
    const unsubscribeLogin = client.on('auth:login', (user: User) => {
      setUser(user);
      setError(null);
      setIsModalOpen(false);
    });

    const unsubscribeLogout = client.on('auth:logout', () => {
      setUser(null);
      setError(null);
      setIsModalOpen(false);
    });

    const unsubscribeError = client.on('auth:error', (error: Error) => {
      setError(error);
      setIsLoading(false);
    });

    const unsubscribeLoading = client.on('auth:loading', (loading: boolean) => {
      setIsLoading(loading);
    });

    const unsubscribeTokenRefresh = client.on('auth:token:refresh', (user: User) => {
      setUser(user);
    });

    // Cleanup on unmount
    return () => {
      unsubscribeLogin();
      unsubscribeLogout();
      unsubscribeError();
      unsubscribeLoading();
      unsubscribeTokenRefresh();
    };
  }, [client, isClient]);

  // Theme injection effect
  useEffect(() => {
    if (!theme || (theme as any) === false || typeof window === 'undefined' || !isClient) {
      return;
    }

    let cleanupTheme: (() => void) | undefined;

    // Handle theme injection based on type
    if (theme === 'inherit') {
      // Read CSS variables from root
      const rootVars = processThemeInput(theme);
      // We'll apply these as inline styles on components
    } else if (typeof theme === 'object' && !('colors' in theme)) {
      // It's ThemeVariables - inject as CSS variables
      cleanupTheme = injectScopedTheme(theme as ThemeVariables, themeScopeId);
    }
    // If it's a SimpleTheme, we'll use it directly in components

    return () => {
      if (cleanupTheme) {
        cleanupTheme();
      }
    };
  }, [theme, themeScopeId, isClient]);

  // Framework-agnostic auth methods
  const login = useCallback(async (credentials: LoginCredentials): Promise<void> => {
    if (!isClient) throw new Error('login is only available on client side');
    setError(null);
    await client.signIn(credentials);
  }, [client, isClient]);

  const register = useCallback(async (data: RegisterData): Promise<RegistrationResult> => {
    if (!isClient) throw new Error('register is only available on client side');
    setError(null);
    return await client.register(data);
  }, [client, isClient]);

  const loginWithProvider = useCallback(async (provider: OAuthProvider): Promise<void> => {
    if (!isClient) throw new Error('loginWithProvider is only available on client side');
    setError(null);
    
    // Use popup mode if explicitly configured, otherwise default to redirect (same window)
    const oauthOptions = config.ui?.oauthDisplayMode === 'popup' 
      ? { popup: { width: 500, height: 600 } }
      : undefined;
    
    return client.signInWithProvider(provider, oauthOptions);
  }, [client, config.ui?.oauthDisplayMode, isClient]);

  const logout = useCallback(async (): Promise<void> => {
    if (!isClient) throw new Error('logout is only available on client side');
    setError(null);
    
    try {
      // Call Next.js logout API if available
      const apiBasePath = configProps.apiBasePath || '/api/auth';
      await fetch(`${apiBasePath}/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch (apiError) {
      console.warn('API logout failed, falling back to client logout:', apiError);
    }
    
    // Always call client logout
    return client.signOut();
  }, [client, configProps.apiBasePath, isClient]);

  const refreshAuth = useCallback(async (): Promise<void> => {
    // Refresh authentication state from server
    const currentUser = client.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
  }, [client]);

  const refreshFromServer = useCallback(async (): Promise<void> => {
    if (!isClient) return;
    
    try {
      const apiBasePath = configProps.apiBasePath || '/api/auth';
      const response = await fetch(`${apiBasePath}/user`, {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        // The user state will be updated through the client
        // when the token is validated
        await refreshAuth();
      }
    } catch (error) {
      console.error('Failed to refresh from server:', error);
    }
  }, [configProps.apiBasePath, isClient, refreshAuth]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Modal methods (Next.js-specific)
  const showModal = useCallback((mode?: 'login' | 'register') => {
    if (!isClient) {
      console.warn('showModal is only available on client side');
      return;
    }
    setIsModalOpen(true);
    setError(null);
  }, [isClient]);

  const hideModal = useCallback(() => {
    setIsModalOpen(false);
    setError(null);
  }, []);

  // Context value with framework-agnostic methods
  const contextValue: NextAuthContext = {
    // Core AuthContext implementation
    user,
    isAuthenticated: user !== null && client.isAuthenticated(),
    isLoading: !isClient || isLoading, // Show loading during SSR
    error,
    login,
    loginWithProvider,
    register,
    logout,
    refreshAuth,
    clearError,
    
    // Next.js-specific extensions
    client,
    isClient,
    isModalOpen,
    showModal,
    hideModal,
    refreshUser: refreshAuth, // Alias for compatibility
    refreshFromServer,
    theme: (theme as any) === false ? undefined : theme,
    themeScopeId,
  };

  // Create OAuth processing overlay styles
  const processedTheme = theme ? processThemeInput(theme) : defaultTheme;
  const oauthStyles = useStyles(createOAuthProcessingStyles(processedTheme), processedTheme);

  return (
    <AuthContext.Provider value={contextValue}>
      {/* OAuth Processing Overlay */}
      {isProcessingOAuth && isClient && (
        <>
          <style dangerouslySetInnerHTML={{ __html: oauthStyles.keyframes }} />
          <div className={oauthStyles.overlay}>
            <div className={oauthStyles.container}>
              <div className={oauthStyles.spinner} />
              <p className={oauthStyles.text}>Processing authentication...</p>
              <p className={oauthStyles.subtext}>Please wait while we complete your sign in</p>
            </div>
          </div>
        </>
      )}
      
      {theme && (theme as any) !== false && themeScopeId && isClient ? (
        <div className={`oneauth-container-${themeScopeId}`} data-oneauth-theme={themeScopeId}>
          {children}
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
}

// ==================== HOOKS ====================

/**
 * Main authentication hook - framework-agnostic interface
 */
export function useAuth(): UseAuthReturn {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
}

/**
 * Hook to get just the authentication state (lightweight)
 */
export function useAuthState() {
  const { user, isLoading, isAuthenticated, error, isClient } = useAuth();
  
  return {
    user,
    isLoading,
    isAuthenticated,
    error,
    isClient,
  };
}


/**
 * Hook for client-side only operations
 */
export function useClientAuth() {
  const auth = useAuth();
  const { isClient } = auth;
  
  return {
    ...auth,
    // These operations only work on client
    login: isClient ? auth.login : async () => {
      throw new Error('login is only available on client side');
    },
    loginWithProvider: isClient ? auth.loginWithProvider : async () => {
      throw new Error('loginWithProvider is only available on client side');
    },
    logout: isClient ? auth.logout : async () => {
      throw new Error('logout is only available on client side');
    },
    showModal: isClient ? auth.showModal : () => {
      console.warn('showModal is only available on client side');
    },
  };
}