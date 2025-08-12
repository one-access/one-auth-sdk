/**
 * OneAuth React Package
 * Modern authentication for React applications
 */

// ==================== CORE PROVIDER & HOOKS ====================
export {
  AuthProvider,
  useAuth,
} from './providers/AuthProvider.js';

export {
  useUser,
} from './hooks/useUser.js';

// ==================== ROUTE PROTECTION ====================
export { ProtectedRoute } from './guards/ProtectedRoute.js';

// ==================== UI COMPONENTS ====================
export {
  // Authentication components
  AuthModal,
  AuthInline,
  UserButton,
  
  // Conditional rendering
  SignedIn,
  SignedOut,
  
  // Button components
  SignInButton,
  SignOutButton,
} from './components/index.js';

// ==================== TYPES ====================
export type {
  // Core types from shared package
  AuthConfig,
  AuthState,
  AuthActions,
  LoginCredentials,
  RegisterData,
  User,
  OAuthProvider,
  
  // React-specific types
  AuthProviderProps,
  UseAuthReturn,
  UseUserReturn,
  AuthModalProps,
  UserButtonProps,
  SignedInProps,
  SignedOutProps,
  SignInButtonProps,
  SignOutButtonProps,
} from './types/index.js';

// ==================== THEMING ====================
export type { SimpleTheme } from 'oneauth-shared';
export { defaultTheme, darkTheme } from 'oneauth-shared';