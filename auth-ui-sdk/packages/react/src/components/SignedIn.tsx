/**
 * SignedIn React Component
 * Renders children only when user is authenticated - OneAuth0 API compatible
 */

import React from 'react';
import { useAuth } from '../providers/AuthProvider.js';

export interface PendingSessionOptions {
  /**
   * Controls the treatment of pending sessions when determining sign-in status.
   * When `true` (default), pending sessions are treated as signed out.
   * When `false`, pending sessions are treated as signed in.
   */
  treatPendingAsSignedOut?: boolean;
}

export interface SignedInProps extends React.PropsWithChildren, PendingSessionOptions {
  /**
   * Optional fallback content to render while loading.
   */
  fallback?: React.ReactNode;
}

/**
 * The `<SignedIn>` component renders its children only when a user is signed in.
 * This component is useful for creating conditional rendering based on authentication status.
 * 
 * @example
 * ```tsx
 * <SignedIn>
 *   <p>This content is only visible when signed in</p>
 * </SignedIn>
 * ```
 * 
 * @example
 * ```tsx
 * <SignedIn fallback={<div>Loading...</div>}>
 *   <Dashboard />
 * </SignedIn>
 * ```
 */
export function SignedIn({ 
  children, 
  fallback,
  treatPendingAsSignedOut = true 
}: SignedInProps) {
  const { user, isLoading, isAuthenticated } = useAuth();

  // Show fallback while loading if provided
  if (isLoading) {
    if (treatPendingAsSignedOut) {
      return fallback ? (fallback as React.ReactElement) : null;
    }
    // If not treating pending as signed out, show children while loading
    return children as React.ReactElement;
  }

  // Only render children when user is authenticated
  if (isAuthenticated && user) {
    return children as React.ReactElement;
  }

  return fallback ? (fallback as React.ReactElement) : null;
}

SignedIn.displayName = 'SignedIn';