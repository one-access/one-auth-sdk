/**
 * ProtectedRoute React Component
 * HOC that protects routes and redirects to login with original request URI
 */

import React, { useEffect } from 'react';
import { useAuth } from '../providers/AuthProvider.js';

export interface ProtectedRouteProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  redirectTo?: string;
}

/**
 * The `<ProtectedRoute>` component ensures that only authenticated users can access its children.
 * It redirects unauthenticated users to the login page with the original request URI.
 * 
 * @example
 * ```tsx
 * <ProtectedRoute>
 *   <DashboardPage />
 * </ProtectedRoute>
 * ```
 */
export function ProtectedRoute({
  children,
  fallback = null,
  redirectTo = '/auth/login',
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated && typeof window !== 'undefined') {
      // Build the login URL with the current path as original_request_uri
      const currentPath = window.location.pathname;
      const loginUrl = new URL(redirectTo, window.location.origin);
      loginUrl.searchParams.set('original_request_uri', currentPath);
      
      window.location.href = loginUrl.toString();
    }
  }, [isAuthenticated, isLoading, redirectTo]);

  if (isLoading) {
    return <>{fallback}</>;
  }

  if (!isAuthenticated) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}