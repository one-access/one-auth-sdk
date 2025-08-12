/**
 * Next.js Logout Hook
 * Logout function that works with Next.js API routes
 */

import { useAuth } from '../providers/AuthProvider.js';

/**
 * Logout function that works with Next.js API routes
 */
export function useLogout(apiBasePath = '/api/auth') {
  const { logout: clientLogout, isClient } = useAuth();
  
  return async () => {
    if (!isClient) return;
    
    try {
      // Call Next.js logout API
      await fetch(`${apiBasePath}/logout`, {
        method: 'POST',
        credentials: 'include',
      });
      
      // Also call the client logout to clear client state
      await clientLogout();
      
      // Redirect to home page
      window.location.href = '/';
    } catch (error) {
      console.error('Logout failed:', error);
      // Fallback to client-only logout
      await clientLogout();
      window.location.href = '/';
    }
  };
}