/**
 * OneAuth Next.js Guards
 * Route and content protection components
 */

import React from 'react';

// Main guards
export { AuthGuard } from '../components/AuthGuard.js';
export { ProtectedRoute } from './ProtectedRoute.js';

// Aliases for consistency
export { AuthGuard as RequireAuth } from '../components/AuthGuard.js';

// Guest guard (inverse of AuthGuard)
export function RequireGuest({ children, fallback }: { children: React.ReactNode; fallback?: React.ReactNode }) {
  return (
    <AuthGuard requireAuth={false} fallback={fallback}>
      {children}
    </AuthGuard>
  );
}

// Re-import AuthGuard for proper typing
import { AuthGuard } from '../components/AuthGuard.js';

export function GuestGuard({ children, fallback }: { children: React.ReactNode; fallback?: React.ReactNode }) {
  return (
    <AuthGuard requireAuth={false} fallback={fallback}>
      {children}
    </AuthGuard>
  );
}

// Re-export types
export type { AuthGuardProps } from '../types/index.js';