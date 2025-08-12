/**
 * OneAuth Shared Package
 * Central hub for all common UI components, styles, and authentication logic
 * Used by all framework-specific packages (React, Angular, Next.js)
 */

// ==================== CORE AUTHENTICATION ====================
// Main client export - New refactored version
export { OneAuthClient } from './core/OneAuthClient.js';

// Legacy client for backward compatibility - temporarily disabled due to TS errors
// export { OneAuthClient as LegacyOneAuthClient } from './core/client.js';

// ==================== FRAMEWORK-AGNOSTIC TYPES ====================
// Core interfaces that work across React, Next.js, and Angular

export type {
  // Core configuration and state
  AuthConfig,
  AuthState,
  AuthActions,
  AuthContext,
  LoginCredentials,
  RegisterData,
  
  // Component interfaces
  AuthProviderConfig,
  AuthModalProps,
  UserButtonProps,
  AuthGuardProps,
  SignInButtonProps,
  SignOutButtonProps,
  SignedInProps,
  SignedOutProps,
  
  // Core types
  User,
  OAuthProvider,
  AuthEvent,
  AuthEventHandler,
  StorageAdapter,
  StorageType,
} from './core/types.js';

// ==================== LEGACY/BACKWARD COMPATIBILITY ====================
// Keep existing exports for backward compatibility

export type {
  OneAuthConfig,
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  VerifyEmailRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  OAuthOptions,
  ShowModalOptions,
  EmailContinuationResult,
  TokenPayload,
  OneAuthError,
  OAuthCallbackParams,
  ApiResponse,
  AuthFlowState,
  RegistrationResult,
  Theme as CoreTheme,
} from './core/types.js';

// Storage adapters
export {
  MemoryStorageAdapter,
  LocalStorageAdapter,
  SessionStorageAdapter,
  CookieStorageAdapter,
  createStorageAdapter,
} from './core/storage.js';

// Event system
export { AuthEventEmitter } from './core/events.js';

// Error handling utilities
export {
  AuthErrorHandler,
  createAuthError,
  getErrorMessage,
} from './core/errors.js';

// Token utilities  
export { TokenUtils } from './core/utils/TokenUtils.js';



// ==================== UI SYSTEM ====================
// Clean styling system
export {
  StyleManager,
  useStyles,
  cn,
  createThemeCSS,
  injectScopedTheme,
  generateThemeScopeId,
  type SimpleTheme,
  type ThemeVariables,
  type ThemeInput,
  defaultTheme,
  darkTheme,
  processThemeInput,
} from './ui/styles.js';

// Theme utilities
export {
  cssVarsToSimpleTheme,
  readRootCSSVars,
  cssVar,
  isDarkMode,
} from './ui/theme.js';

// AuthModal and component styling
export * from './ui/auth-modal.js';
export * from './ui/simple-components.js';



// Export services for advanced usage
export { TokenManager } from './core/services/TokenManager.js';
export { OAuthFlowHandler } from './core/services/OAuthFlowHandler.js';
export { AuthApiClient } from './core/services/AuthApiClient.js';
export { UserSessionManager } from './core/services/UserSessionManager.js';

// Token storage utilities
export { TokenStorageManager, TokenStorage } from './core/security.js';

// Default export for convenience
export { OneAuthClient as default } from './core/OneAuthClient.js';