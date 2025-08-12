/**
 * useUser Hook
 * OneAuth0 API compatible user hook
 */

import { useAuth } from '../providers/AuthProvider.js';
import type { User } from 'oneauth-shared';

export interface UseUserReturn {
  /**
   * The current user object. Will be `null` if the user is not signed in.
   */
  user: User | null;
  
  /**
   * Returns `true` if OneAuth0 has finished loading.
   */
  isLoaded: boolean;
}

/**
 * The `useUser()` hook provides access to the current user object and loading state.
 * This hook is compatible with OneAuth0's useUser() API.
 * 
 * @example
 * ```tsx
 * const { user, isLoaded } = useUser();
 * 
 * if (!isLoaded) {
 *   return <div>Loading...</div>;
 * }
 * 
 * if (!user) {
 *   return <div>Please sign in</div>;
 * }
 * 
 * return (
 *   <div>
 *     <p>Welcome, {user.name || user.email}!</p>
 *     <img src={user.picture} alt="Profile" />
 *   </div>
 * );
 * ```
 */
export function useUser(): UseUserReturn {
  const { user, isLoading } = useAuth();

  return {
    user,
    isLoaded: !isLoading,
  };
}