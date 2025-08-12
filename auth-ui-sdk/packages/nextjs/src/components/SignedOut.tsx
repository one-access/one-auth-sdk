/**
 * Next.js SignedOut Component
 * SSR-compatible conditional rendering for unauthenticated users
 */

'use client';

import React from 'react';
import { useAuthState } from '../providers/AuthProvider.js';
import type { SignedOutProps } from 'oneauth-shared';

export interface NextSignedOutProps extends SignedOutProps {
  /** Loading component to show during SSR */
  loading?: React.ReactNode;
}

/**
 * Component that only renders children when user is NOT authenticated
 * Optimized for Next.js SSR
 */
export function SignedOut({ children, loading }: NextSignedOutProps) {
  const { isAuthenticated, isLoading, isClient } = useAuthState();
  
  // Show loading during SSR or while checking auth
  if (!isClient || isLoading) {
    return loading || null;
  }
  
  if (isAuthenticated) {
    return null;
  }
  
  return <>{children}</>;
}

SignedOut.displayName = 'SignedOut';