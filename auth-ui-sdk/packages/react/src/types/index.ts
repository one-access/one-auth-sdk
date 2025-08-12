/**
 * React-specific type extensions for OneAuth
 * Extends core framework-agnostic types with React-specific types
 */

import React, { ReactNode } from 'react';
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

// ==================== REACT-SPECIFIC EXTENSIONS ====================

/** React-specific AuthProvider props */
export interface AuthProviderProps extends Omit<AuthProviderConfig, 'children'> {
  children: ReactNode;
  /** Optional theme configuration - pass CSS variables, 'inherit' to use root styles, or a SimpleTheme object */
  theme?: import('oneauth-shared').ThemeInput;
}

/** React-specific AuthModal props */
export interface AuthModalProps extends CoreAuthModalProps {
  children?: ReactNode;
  loadingComponent?: ReactNode;
  errorComponent?: ReactNode;
}

/** React-specific UserButton props */
export interface UserButtonProps extends CoreUserButtonProps {
  children?: ReactNode;
  avatar?: ReactNode;
  dropdownContent?: ReactNode;
}

/** React-specific AuthGuard props */
export interface AuthGuardProps extends Omit<CoreAuthGuardProps, 'children' | 'loading' | 'fallback'> {
  children: ReactNode;
  loading?: ReactNode;
  fallback?: ReactNode;
}

/** React-specific button props */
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

/** React-specific conditional rendering props */
export interface SignedInProps extends Omit<CoreSignedInProps, 'children'> {
  children: ReactNode;
}

export interface SignedOutProps extends Omit<CoreSignedOutProps, 'children'> {
  children: ReactNode;
}


// ==================== REACT HOOK RETURN TYPES ====================

/** React useAuth hook return type - extends core AuthContext */
export interface UseAuthReturn extends AuthContext {
  /** React-specific client instance access */
  client: import('oneauth-shared').OneAuthClient;
  
  /** React-specific modal state */
  isModalOpen: boolean;
  showModal: (mode?: 'login' | 'register') => void;
  hideModal: () => void;
  
  /** React-specific utility methods */
  refreshUser: () => Promise<void>;
  
  /** Theme configuration */
  theme?: import('oneauth-shared').ThemeInput;
  themeScopeId: string;
}

/** React useUser hook return type - OneAuth0 compatible */
export interface UseUserReturn {
  /** The current user object. Will be `null` if the user is not signed in. */
  user: import('oneauth-shared').User | null;
  /** Returns `true` if OneAuth0 has finished loading. */
  isLoaded: boolean;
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