/**
 * OneAuth Next.js Components
 * Next.js-optimized components with SSR support
 */

// Next.js-optimized core components
export { SignedIn, type NextSignedInProps } from './SignedIn.js';
export { SignedOut, type NextSignedOutProps } from './SignedOut.js';
export { SignInButton, type NextSignInButtonProps } from './SignInButton.js';
export { SignOutButton, type NextSignOutButtonProps } from './SignOutButton.js';
export { UserButton, type NextUserButtonProps } from './UserButton.js';

// Next.js-specific utility components
export { AuthGuard } from './AuthGuard.js';
export { ClientOnly } from './ClientOnly.js';

// Next.js-specific modal components
export { AuthModal, type AuthModalProps } from './AuthModal.js';
export { SettingsModal, type SettingsModalProps } from './SettingsModal.js';
export { AuthInline, type AuthInlineProps } from './AuthInline.js';
export { PasswordStrengthIndicator } from './PasswordStrengthIndicator.js';

export type {
  AuthGuardProps,
  ClientOnlyProps,
} from './types.js';