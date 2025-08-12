/**
 * SignedOut React Component
 * Renders children only when user is NOT authenticated - OneAuth0 API compatible
 */

import React from 'react';
import { useAuth } from '../providers/AuthProvider.js';
import type { PendingSessionOptions } from './SignedIn.js';

export interface SignedOutProps extends React.PropsWithChildren, PendingSessionOptions {
  /**
   * Optional fallback content to render while loading.
   */
  fallback?: React.ReactNode;
}

/**
 * The `<SignedOut>` component renders its children only when a user is signed out.
 * This component is useful for creating conditional rendering based on authentication status.
 * 
 * @example
 * ```tsx
 * <SignedOut>
 *   <SignInButton>Please sign in</SignInButton>
 * </SignedOut>
 * ```
 * 
 * @example
 * ```tsx
 * <SignedOut fallback={<div>Loading...</div>}>
 *   <LandingPage />
 * </SignedOut>
 * ```
 */
export function SignedOut({ 
  children, 
  fallback,
  treatPendingAsSignedOut = true 
}: SignedOutProps) {
  const { user, isLoading, isAuthenticated } = useAuth();

  // Show fallback while loading if provided
  if (isLoading) {
    if (treatPendingAsSignedOut) {
      // Treat pending as signed out, so show children while loading
      return children as React.ReactElement;
    }
    // If not treating pending as signed out, show fallback while loading
    return fallback ? (fallback as React.ReactElement) : null;
  }

  // Only render children when user is NOT authenticated
  if (!isAuthenticated || !user) {
    return children as React.ReactElement;
  }

  return fallback ? (fallback as React.ReactElement) : null;
}

SignedOut.displayName = 'SignedOut';