/**
 * Next.js-specific type extensions for OneAuth
 * Extends core framework-agnostic types with Next.js-specific types
 */

import { ReactNode } from 'react';
import type { 
  AuthProviderConfig,
  AuthModalProps as CoreAuthModalProps,
  UserButtonProps as CoreUserButtonProps,
  AuthGuardProps as CoreAuthGuardProps,
  SignInButtonProps as CoreSignInButtonProps,
  SignOutButtonProps as CoreSignOutButtonProps,
  SignedInProps as CoreSignedInProps,
  SignedOutProps as CoreSignedOutProps,
  AuthContext,
} from 'oneauth-shared';

// ==================== NEXT.JS-SPECIFIC EXTENSIONS ====================

/** Next.js-specific configuration */
export interface NextAuthConfig extends AuthProviderConfig {
  /** Use cookies instead of localStorage for SSR compatibility */
  useCookies?: boolean;
  /** Custom API base path for auth endpoints */
  apiBasePath?: string;
  /** Enable SSR mode */
  ssr?: boolean;
  /** Custom domain for cookies */
  cookieDomain?: string;
}

/** Next.js-specific AuthProvider props */
export interface AuthProviderProps extends Omit<NextAuthConfig, 'children'> {
  children: ReactNode;
  /** Optional theme configuration - pass CSS variables, 'inherit' to use root styles, or a SimpleTheme object */
  theme?: import('oneauth-shared').ThemeInput;
}

/** Next.js-specific AuthModal props */
export interface AuthModalProps extends CoreAuthModalProps {
  children?: ReactNode;
  loadingComponent?: ReactNode;
  errorComponent?: ReactNode;
}

/** Next.js-specific UserButton props */
export interface UserButtonProps extends CoreUserButtonProps {
  children?: ReactNode;
  avatar?: ReactNode;
  dropdownContent?: ReactNode;
}

/** Next.js-specific AuthGuard props */
export interface AuthGuardProps extends Omit<CoreAuthGuardProps, 'children' | 'loading' | 'fallback'> {
  children: ReactNode;
  loading?: ReactNode;
  fallback?: ReactNode;
  requireAuth?: boolean;
}

/** Next.js-specific button props */
export interface SignInButtonProps extends Omit<CoreSignInButtonProps, 'children'> {
  children?: ReactNode;
  className?: string;
  disabled?: boolean;
}

export interface SignOutButtonProps extends Omit<CoreSignOutButtonProps, 'children'> {
  children?: ReactNode;
  className?: string;
  disabled?: boolean;
}

/** Next.js-specific conditional rendering props */
export interface SignedInProps extends Omit<CoreSignedInProps, 'children'> {
  children: ReactNode;
}

export interface SignedOutProps extends Omit<CoreSignedOutProps, 'children'> {
  children: ReactNode;
}

// ==================== NEXT.JS HOOK RETURN TYPES ====================

/** Next.js useAuth hook return type - extends core AuthContext */
export interface UseAuthReturn extends AuthContext {
  /** Next.js-specific client instance access */
  client: import('oneauth-shared').OneAuthClient;
  
  /** Whether the component is running on the client */
  isClient: boolean;
  
  /** Next.js-specific modal state */
  isModalOpen: boolean;
  showModal: (mode?: 'login' | 'register') => void;
  hideModal: () => void;
  
  /** Next.js-specific utility methods */
  refreshUser: () => Promise<void>;
  refreshFromServer: () => Promise<void>;
  
  /** Theme configuration */
  theme?: import('oneauth-shared').ThemeInput;
  themeScopeId: string;
}

/** Next.js useUser hook return type - compatible */
export interface UseUserReturn {
  /** The current user object. Will be `null` if the user is not signed in. */
  user: import('oneauth-shared').User | null;
  /** Returns `true` if has finished loading. */
  isLoaded: boolean;
}

// ==================== SERVER-SIDE TYPES ====================

/** Server-side authentication configuration */
export interface ServerAuthConfig {
  apiUrl: string;
  appName?: string;
  jwtSecret?: string;
  cookieName?: string;
  cookieSettings?: {
    secure?: boolean;
    httpOnly?: boolean;
    sameSite?: 'strict' | 'lax' | 'none';
    maxAge?: number;
    domain?: string;
    path?: string;
  };
}

/** Server-side user representation */
export interface ServerAuthUser {
  id: string;
  email: string;
  name?: string;
  avatar?: string;
  exp?: number;
  metadata?: Record<string, any>;
}

/** Server-side authentication result */
export interface ServerAuthResult {
  user: ServerAuthUser | null;
  isAuthenticated: boolean;
  token?: string;
  refreshToken?: string;
}

// ==================== MIDDLEWARE TYPES ====================

/** Middleware configuration */
export interface MiddlewareConfig {
  /** Paths that require authentication */
  protectedPaths?: string[] | RegExp[];
  /** Paths that should redirect authenticated users */
  guestPaths?: string[] | RegExp[];
  /** Public paths that don't require auth checks */
  publicPaths?: string[] | RegExp[];
  /** Custom redirect URLs */
  redirects?: {
    signIn?: string;
    afterSignIn?: string;
    afterSignOut?: string;
  };
  /** API base path */
  apiBasePath?: string;
}

// ==================== API HANDLER TYPES ====================

/** API handler configuration */
export interface ApiHandlerConfig {
  apiUrl: string;
  jwtSecret?: string;
  cookieSettings?: ServerAuthConfig['cookieSettings'];
  cors?: {
    origin?: string | string[] | boolean;
    credentials?: boolean;
  };
}

// ==================== RE-EXPORTS ====================
// Re-export core types for convenience
export type {
  AuthConfig,
  AuthState,
  AuthActions,
  AuthContext,
  LoginCredentials,
  RegisterData,
  User,
  OAuthProvider,
} from 'oneauth-shared';