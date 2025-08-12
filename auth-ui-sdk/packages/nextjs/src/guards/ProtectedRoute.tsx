/**
 * Next.js Protected Route Component
 * Protects routes and redirects to login with original request URI
 */

'use client';

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../providers/AuthProvider.js';

export interface ProtectedRouteProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  redirectTo?: string;
}

/**
 * The `<ProtectedRoute>` component ensures that only authenticated users can access its children.
 * It redirects unauthenticated users to the login page with the original request URI.
 */
export function ProtectedRoute({
  children,
  fallback = null,
  redirectTo = '/auth/login',
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      // Build the login URL with the current path as original_request_uri
      const loginUrl = new URL(redirectTo, window.location.origin);
      loginUrl.searchParams.set('original_request_uri', pathname);
      
      router.push(loginUrl.toString());
    }
  }, [isAuthenticated, isLoading, pathname, redirectTo, router]);

  if (isLoading) {
    return <>{fallback}</>;
  }

  if (!isAuthenticated) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}