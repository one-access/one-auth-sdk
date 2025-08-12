/**
 * OneAuth Next.js Package
 * Modern authentication for Next.js applications with SSR support
 */

// ==================== CORE PROVIDER & HOOKS ====================
export {
  AuthProvider,
  useAuth,
  useClientAuth,
} from './providers/AuthProvider.js';

export {
  useUser,
} from './hooks/useUser.js';

export {
  useAuthRouter,
} from './hooks/useAuthRouter.js';

// ==================== ROUTE PROTECTION ====================
export { ProtectedRoute } from './guards/ProtectedRoute.js';

// ==================== MIDDLEWARE ====================
export {
  createAuthMiddleware,
  NextAuthMiddleware,
} from './middleware/index.js';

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
  
  // Next.js specific
  ClientOnly,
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
  
  // Next.js-specific types
  AuthProviderProps,
  UseAuthReturn,
  UseUserReturn,
  AuthModalProps,
  UserButtonProps,
  SignedInProps,
  SignedOutProps,
  SignInButtonProps,
  SignOutButtonProps,
  NextAuthConfig,
  MiddlewareConfig,
} from './types/index.js';

// ==================== THEMING ====================
export type { SimpleTheme } from 'oneauth-shared';
export { defaultTheme, darkTheme } from 'oneauth-shared';