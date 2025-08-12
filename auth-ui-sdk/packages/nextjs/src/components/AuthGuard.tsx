/**
 * Next.js AuthGuard Component
 * SSR-compatible route and content protection
 */

'use client';

import React from 'react';
import { useAuthState } from '../providers/AuthProvider.js';
import type { AuthGuardProps } from '../types/index.js';

/**
 * Component for conditional rendering based on auth state
 * Optimized for Next.js SSR
 */
export function AuthGuard({ 
  children, 
  fallback,
  requireAuth = true,
  loading
}: AuthGuardProps) {
  const { isAuthenticated, isLoading, isClient } = useAuthState();
  
  // Show loading during SSR or while checking auth
  if (!isClient || isLoading) {
    return loading || <div>Loading...</div>;
  }
  
  if (requireAuth && !isAuthenticated) {
    return fallback || null;
  }
  
  if (!requireAuth && isAuthenticated) {
    return fallback || null;
  }
  
  return <>{children}</>;
}