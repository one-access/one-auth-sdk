/**
 * OneAuth React AuthProvider
 * Framework-agnostic authentication provider with React implementation
 */

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { OneAuthClient, injectScopedTheme, processThemeInput, createOAuthProcessingStyles, defaultTheme, useStyles } from 'oneauth-shared';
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
  UseAuthReturn 
} from '../types/index.js';

// ==================== REACT AUTH CONTEXT ====================

/** React-specific auth context that extends core AuthContext */
interface ReactAuthContext extends CoreAuthContext {
  // React-specific client instance access
  client: OneAuthClient;
  
  // Modal state for React UI components
  isModalOpen: boolean;
  showModal: (mode?: 'login' | 'register') => void;
  hideModal: () => void;
  
  // React-specific utility methods
  refreshUser: () => Promise<void>;
  
  // Theme configuration
  theme?: ThemeInput;
  themeScopeId: string;
}

const AuthContext = createContext<ReactAuthContext | null>(null);

// ==================== AUTH PROVIDER COMPONENT ====================

export function AuthProvider({ children, config, theme }: AuthProviderProps) {
  // Core auth state
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [themeScopeId] = useState(() => 
    typeof window !== 'undefined' ? `theme-${Math.random().toString(36).substr(2, 9)}` : ''
  );
  
  // OAuth processing state - check URL params immediately
  const [isProcessingOAuth] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const hasOAuthParams = !!(params.get('code') || params.get('state') || params.get('error') || params.get('token'));
      // Only show overlay if we have OAuth params
      return hasOAuthParams && (
        window.location.pathname.includes('/auth/callback') || 
        window.location.pathname.includes('/callback') ||
        hasOAuthParams // Show for any path with OAuth params
      );
    }
    return false;
  });
  
  // Client instance (stable reference)
  const [client] = useState(() => new OneAuthClient(config));
  
  // Ref to prevent double OAuth callback processing in React StrictMode
  const oauthCallbackProcessed = useRef(false);

  // Initialize and listen to auth events
  useEffect(() => {
    // Initialize client and check for existing session
    const initializeAuth = async () => {
      // Wait for client initialization to complete
      await client.waitForInit();
      
      // Check for existing user after init
      const currentUser = client.getCurrentUser();
      if (currentUser) {
        if (config.advanced?.debug) {
          console.log('[OneAuth React] Existing user found on mount:', {
            userId: currentUser.id,
            email: currentUser.email,
            isAuthenticated: client.isAuthenticated()
          });
        }
        setUser(currentUser);
      } else if (config.advanced?.debug) {
        console.log('[OneAuth React] No existing user found on mount');
      }
      
      // Handle OAuth callback after checking session
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
      const state = urlParams.get('state');
      const error = urlParams.get('error');
      const token = urlParams.get('token'); // Legacy support

      // Handle OAuth callback if parameters are present (prevent double processing in React StrictMode)
      if ((code || token || error) && !oauthCallbackProcessed.current) {
        if (config.advanced?.debug) {
          console.log('[OneAuth React] OAuth callback processing:', {
            hasCode: !!code,
            hasState: !!state,
            hasError: !!error
          });
        }
        oauthCallbackProcessed.current = true;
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
            console.error('[OneAuth React] OAuth callback error:', callbackError);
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
  }, [client]);

  // Theme injection effect
  useEffect(() => {
    if (!theme || (theme as any) === false || typeof window === 'undefined') {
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
  }, [theme, themeScopeId]);

  // Framework-agnostic auth methods
  const login = useCallback(async (credentials: LoginCredentials): Promise<void> => {
    setError(null);
    await client.signIn(credentials);
  }, [client]);

  const register = useCallback(async (data: RegisterData): Promise<RegistrationResult> => {
    setError(null);
    return await client.register(data);
  }, [client]);

  const loginWithProvider = useCallback(async (provider: OAuthProvider): Promise<void> => {
    setError(null);
    
    // Use popup mode if explicitly configured, otherwise default to redirect (same window)
    const oauthOptions = config.ui?.oauthDisplayMode === 'popup' 
      ? { popup: { width: 500, height: 600 } }
      : undefined;
    
    return client.signInWithProvider(provider, oauthOptions);
  }, [client, config.ui?.oauthDisplayMode]);

  const logout = useCallback(async (): Promise<void> => {
    setError(null);
    return client.signOut();
  }, [client]);

  const refreshAuth = useCallback(async (): Promise<void> => {
    // Refresh authentication state from server
    const currentUser = client.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
  }, [client]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Modal methods (React-specific)
  const showModal = useCallback((mode?: 'login' | 'register') => {
    setIsModalOpen(true);
    setError(null);
  }, []);

  const hideModal = useCallback(() => {
    setIsModalOpen(false);
    setError(null);
  }, []);

  // Context value with framework-agnostic methods
  const contextValue: ReactAuthContext = {
    // Core AuthContext implementation
    user,
    isAuthenticated: user !== null && client.isAuthenticated(),
    isLoading,
    error,
    login,
    loginWithProvider,
    register,
    logout,
    refreshAuth,
    clearError,
    
    // React-specific extensions
    client,
    isModalOpen,
    showModal,
    hideModal,
    refreshUser: refreshAuth, // Alias for compatibility
    theme: (theme as any) === false ? undefined : theme,
    themeScopeId,
  };

  // Create OAuth processing overlay styles
  const processedTheme = theme ? processThemeInput(theme) : defaultTheme;
  const oauthStyles = useStyles(createOAuthProcessingStyles(processedTheme), processedTheme);

  return (
    <AuthContext.Provider value={contextValue}>
      {/* OAuth Processing Overlay */}
      {isProcessingOAuth && (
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
      
      {theme && (theme as any) !== false && themeScopeId ? (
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

