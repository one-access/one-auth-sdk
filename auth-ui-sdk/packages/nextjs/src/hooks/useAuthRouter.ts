/**
 * Next.js Auth Router Hook
 * Programmatic navigation with auth checks
 */

import { useAuthState } from '../providers/AuthProvider.js';

/**
 * Hook for programmatic navigation with auth checks
 * Compatible with Next.js router
 */
export function useAuthRouter() {
  const { isAuthenticated, isClient } = useAuthState();
  
  const navigateIfAuthenticated = (href: string) => {
    if (!isClient) return;
    
    if (isAuthenticated) {
      window.location.href = href;
    }
  };
  
  const navigateIfGuest = (href: string) => {
    if (!isClient) return;
    
    if (!isAuthenticated) {
      window.location.href = href;
    }
  };
  
  const requireAuthAndNavigate = (href: string, loginUrl = '/login') => {
    if (!isClient) return;
    
    if (isAuthenticated) {
      window.location.href = href;
    } else {
      window.location.href = loginUrl;
    }
  };
  
  return {
    navigateIfAuthenticated,
    navigateIfGuest,
    requireAuthAndNavigate,
  };
}