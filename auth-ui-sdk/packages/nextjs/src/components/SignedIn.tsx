/**
 * Next.js SignedIn Component
 * SSR-compatible conditional rendering for authenticated users
 */

'use client';

import React from 'react';
import { useAuthState } from '../providers/AuthProvider.js';
import type { SignedInProps } from 'oneauth-shared';

export interface NextSignedInProps extends SignedInProps {
  /** Loading component to show during SSR */
  loading?: React.ReactNode;
}

/**
 * Component that only renders children when user is authenticated
 * Optimized for Next.js SSR
 */
export function SignedIn({ children, loading }: NextSignedInProps) {
  const { isAuthenticated, isLoading, isClient } = useAuthState();
  
  // Show loading during SSR or while checking auth
  if (!isClient || isLoading) {
    return loading || null;
  }
  
  if (!isAuthenticated) {
    return null;
  }
  
  return <>{children}</>;
}

SignedIn.displayName = 'SignedIn';