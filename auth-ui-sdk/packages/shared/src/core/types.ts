/**
 * OneAuth SDK Core Types
 * Framework-agnostic interfaces used across React, Next.js, and Angular
 */

// ==================== CORE CONFIGURATION ====================

/** Main authentication configuration - same across all frameworks */
export interface AuthConfig {
  /** API endpoint for authentication server */
  apiUrl: string;
  
  /** Application name for UI display */
  appName?: string;
  
  /** Authentication method: password-based or passwordless */
  authMode: 'password' | 'passwordless';
  
  /** Always fetch user data from /me API (for JWE tokens or additional data) */
  alwaysFetchUser?: boolean;
  
  /** Show verification code input during signup flow */
  enableVerificationInput?: boolean;
  
  /** OAuth providers (when enabled server-side) */
  providers?: OAuthProvider[];
  
  /** UI behavior configuration */
  ui?: {
    /** Show user email in user button */
    showUserEmail?: boolean;
    /** OAuth redirect URI for callback */
    redirectUri?: string;
    /** OAuth display mode: 'popup' opens in popup window, 'redirect' navigates in same window */
    oauthDisplayMode?: 'popup' | 'redirect';
    /** Show/hide "Secured by OneAuth" footer */
    showSecuredBy?: boolean;
    /** Custom secured/powered by text (defaults to "Secured by OneAuth") */
    poweredByText?: string;
  };
  
  /** Advanced configuration options */
  advanced?: {
    /** Storage adapter for tokens */
    storage?: StorageAdapter;
    /** Enable debug mode */
    debug?: boolean;
    /** Token storage configuration */
    security?: {
      /** Enable simple token obfuscation in browser storage (NOT encryption) */
      encryptTokens?: boolean;
    };
  };
}

// Legacy alias for backward compatibility
export interface OneAuthConfig extends AuthConfig {}

// ==================== FRAMEWORK-AGNOSTIC STATE ====================

/** Core authentication state - same interface across all frameworks */
export interface AuthState {
  /** Current authenticated user */
  user: User | null;
  /** Whether user is currently authenticated */
  isAuthenticated: boolean;
  /** Whether authentication operation is in progress */
  isLoading: boolean;
  /** Current error state */
  error: Error | null;
}

/** Core authentication actions - same methods across all frameworks */
export interface AuthActions {
  /** Authenticate with email/password */
  login: (credentials: LoginCredentials) => Promise<void>;
  /** Authenticate with OAuth provider */
  loginWithProvider: (provider: OAuthProvider) => Promise<void>;
  /** Register new user account */
  register: (data: RegisterData) => Promise<RegistrationResult>;
  /** Sign out current user */
  logout: () => Promise<void>;
  /** Refresh authentication state */
  refreshAuth: () => Promise<void>;
  /** Clear error state */
  clearError: () => void;
}

/** Combined auth context - state + actions */
export interface AuthContext extends AuthState, AuthActions {}

// User data structure (matching OneAuthUser from backend)
export interface User {
  /** User ID */
  id: string;
  /** Email address */
  email: string;
  /** Full name */
  fullName?: string;
  /** Display name (computed from fullName) */
  displayName?: string;
  /** User unique identifier (usually email) */
  userUniqueId?: string;
  /** Profile image URL */
  imageUrl?: string;
  /** Account verification status (backend field: userVerified) */
  userVerified?: boolean;
  /** OAuth provider used for registration */
  registeredProviderName?: string;
  /** Whether user authentication is password-based (backend field: passwordBased) */
  passwordBased?: boolean;
  /** User roles/permissions */
  roles?: string[];
  /** JWT token expiration */
  exp?: number;
  /** JWT issued at */
  iat?: number;
  /** Token expiry date from backend (ISO string) */
  tokenExpiryDate?: string;
  
  /** Custom user attributes */
  [key: string]: any;
}

// Auth response from your Spring Boot /auth/login and /auth/register
export interface AuthResponse {
  /** JWT access token */
  token: string;
  /** Optional user data (if not embedded in token) */
  user?: User;
  /** Token type (usually 'Bearer') */
  tokenType?: string;
  /** Token expiration in seconds */
  expiresIn?: number;
}

// Complete authentication response from /auth/login and /auth/exchange endpoints
export interface LoginResponse {
  /** Token type (Bearer) */
  token_type: string;
  /** Token expiration in seconds */
  expires_in: number;
  /** JWT access token */
  token: string;
  /** JWT refresh token */
  refresh_token: string;
  /** Complete OneAuthUser data from backend */
  auth_user: User;
  /** Token expiry date (ISO string) */
  token_expiry_date: string;
  /** Original request URI for post-auth redirect */
  original_request_uri?: string;
}

// Legacy alias for OAuth exchange (now uses same structure as login)
export interface ExchangeResponse extends LoginResponse {}

// Legacy aliases for backward compatibility
export interface LoginRequest extends LoginCredentials {}
export interface RegisterRequest extends RegisterData {}

// Email verification request for /auth/check-verification-code
export interface VerifyEmailRequest {
  email: string;
  verificationCode: string;
}

// Password reset request for /auth/send-forgot-password
export interface ForgotPasswordRequest {
  email: string;
}

// Password reset completion for /auth/process-password-reset
export interface ResetPasswordRequest {
  email: string;
  resetToken: string;
  newPassword: string;
}

// OAuth provider types
export type OAuthProvider = 'github' | 'google' | 'facebook';

// ==================== COMPONENT INTERFACES ====================
// Standardized component props across all frameworks

/** Authentication Provider props - same across React/Next.js/Angular */
export interface AuthProviderConfig {
  /** Authentication configuration */
  config: AuthConfig;
  /** Children/content to wrap */
  children?: any; // Framework-specific: ReactNode | TemplateRef | ng-content
}

/** Authentication Modal props - same interface across frameworks */
export interface AuthModalProps {
  /** Whether modal is open */
  isOpen: boolean;
  /** Close modal callback */
  onClose: () => void;
  /** Success callback */
  onSuccess?: () => void;
  /** Modal mode */
  mode?: 'login' | 'register';
  /** Custom title */
  title?: string;
}

/** User Button props - consistent across frameworks */
export interface UserButtonProps {
  /** Show user email in button */
  showEmail?: boolean;
  /** Show user avatar */
  showAvatar?: boolean;
  /** Custom user name display */
  userName?: string;
  /** Logout callback */
  onLogout?: () => void;
}

/** Auth Guard props - route/content protection */
export interface AuthGuardProps {
  /** Content to protect */
  children?: any;
  /** Redirect path for unauthenticated users */
  redirectTo?: string;
  /** Loading component */
  loading?: any;
  /** Fallback component for unauthenticated state */
  fallback?: any;
}

/** Sign In/Out button props */
export interface SignInButtonProps {
  /** Button text */
  children?: any;
  /** Click handler override */
  onClick?: () => void;
  /** Button mode */
  mode?: 'modal' | 'redirect';
}

export interface SignOutButtonProps {
  /** Button text */
  children?: any;
  /** Click handler override */
  onClick?: () => void;
  /** Redirect after logout */
  redirectTo?: string;
}

/** Conditional rendering props */
export interface SignedInProps {
  /** Content to show when authenticated */
  children?: any;
}

export interface SignedOutProps {
  /** Content to show when not authenticated */
  children?: any;
}

// ==================== REQUEST/RESPONSE TYPES ====================

/** Login credentials - standardized across frameworks */
export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

/** Registration data - standardized across frameworks */
export interface RegisterData {
  email: string;
  password: string;
  fullName: string;
  acceptTerms?: boolean;
}

// Authentication events with typed payloads
export type AuthEventMap = {
  'auth:login': User;
  'auth:logout': void;
  'auth:register': RegistrationResult;
  'auth:token:refresh': User;
  'auth:error': OneAuthError;
  'auth:loading': boolean;
};

// Authentication event names
export type AuthEvent = keyof AuthEventMap;

// Strongly typed event handler
export type AuthEventHandler<K extends AuthEvent> = (data: AuthEventMap[K]) => void;

// Storage adapter interface for token persistence
export interface StorageAdapter {
  getItem(key: string): Promise<string | null> | string | null;
  setItem(key: string, value: string): Promise<void> | void;
  removeItem(key: string): Promise<void> | void;
  clear?(): Promise<void> | void;
}

// Built-in storage adapters
export type StorageType = 'localStorage' | 'sessionStorage' | 'memory' | 'cookie';

// OAuth flow options
export interface OAuthOptions {
  provider: OAuthProvider;
  /** Custom redirect URI for this flow */
  redirectUri?: string;
  /** Additional OAuth scopes */
  scopes?: string[];
  /** OAuth state parameter */
  state?: string;
  /** Popup window dimensions */
  popup?: {
    width?: number;
    height?: number;
  };
  /** Original request URI to redirect back to after auth */
  originalRequestUri?: string;
}

// Email continuation flow result
export type EmailContinuationResult = 'login' | 'register' | 'verify';

// Authentication flow state machine
export type AuthFlowState = 
  | 'email-entry'      // Initial email input
  | 'login'            // Login with password (if authMode: 'password')
  | 'register'         // Registration form
  | 'verification'     // Email verification step
  | 'forgot-password'; // Password reset flow

// Enhanced error types with context preservation
export interface OneAuthError extends Error {
  readonly type: 'network' | 'auth' | 'validation' | 'server';
  readonly code: string;
  readonly status?: number;
  readonly context?: Record<string, any>;
  readonly retryable: boolean;
}

// Registration result from API
export interface RegistrationResult {
  message: string;
  requiresVerification?: boolean;
  user?: User;
}

// Client options for modal/popup behavior
export interface ShowModalOptions {
  /** Initial authentication flow state */
  initialState?: AuthFlowState;
  /** Specific provider to use */
  provider?: OAuthProvider;
  /** Email to pre-fill */
  email?: string;
  /** Custom callback URL */
  redirectUri?: string;
}

// Theme interface reference (actual implementation in @oneauth/ui)
export interface Theme {
  colors: Record<string, string>;
  spacing: Record<string, string>;
  fontSize: Record<string, string>;
  fontWeight: Record<string, string>;
  borderRadius: Record<string, string>;
  shadows: Record<string, string>;
  zIndex: Record<string, number>;
  [key: string]: any;
}

// JWT token payload structure
export interface TokenPayload extends User {
  /** Issuer */
  iss?: string;
  /** Subject (user ID) */
  sub?: string;
  /** Audience */
  aud?: string;
  /** Expiration time (Unix timestamp) */
  exp: number;
  /** Issued at (Unix timestamp) */
  iat: number;
  /** Not before (Unix timestamp) */
  nbf?: number;
}

// API response wrapper (matching your Spring Boot GenericResponseDTO)
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  timestamp?: string;
}

// OAuth callback parameters (from your server redirect)
export interface OAuthCallbackParams {
  /** Authorization code from OAuth2 authorization code flow */
  code?: string;
  /** Direct JWT token (legacy support for implicit flow) */
  token?: string;
  /** OAuth2 error code */
  error?: string;
  /** Human-readable error description */
  error_description?: string;
  /** CSRF protection state parameter */
  state?: string;
  /** Original request URI for debugging */
  original_request_uri?: string;
}

