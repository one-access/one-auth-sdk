/**
 * Next.js User Hook
 * compatible user hook for easier migration
 */

import { useAuthState } from '../providers/AuthProvider.js';
import type { User } from 'oneauth-shared';

export interface UseUserReturn {
  isLoaded: boolean;
  isSignedIn: boolean;
  user: User | null;
}

/**
 * Hook to get user information
 */
export function useUser(): UseUserReturn {
  const { user, isLoading, isAuthenticated, isClient } = useAuthState();
  
  return {
    isLoaded: isClient && !isLoading,
    isSignedIn: isAuthenticated,
    user,
  };
}