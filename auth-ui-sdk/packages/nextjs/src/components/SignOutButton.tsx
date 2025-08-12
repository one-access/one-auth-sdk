/**
 * Next.js SignOutButton Component
 * SSR-compatible sign out button with Next.js optimizations
 */

'use client';

import React from 'react';
import { useAuth } from '../providers/AuthProvider.js';
import { useRouter } from 'next/navigation';
import type { SignOutButtonProps as BaseSignOutButtonProps } from 'oneauth-shared';

export interface NextSignOutButtonProps extends Omit<BaseSignOutButtonProps, 'children'> {
  /** Button content */
  children?: React.ReactNode;
  /** CSS class name */
  className?: string;
  /** Use Next.js router for navigation */
  useNextRouter?: boolean;
}

/**
 * The `<SignOutButton>` component renders a button that when clicked, signs out the current user.
 * Optimized for Next.js with SSR support and Next.js router integration.
 */
export function SignOutButton({
  children,
  redirectTo,
  useNextRouter = true,
  className,
  ...props
}: NextSignOutButtonProps) {
  const { logout, isAuthenticated } = useAuth();
  const router = useRouter();

  // Don't render if user is not authenticated
  if (!isAuthenticated) {
    return null;
  }

  const handleClick = async (event: React.MouseEvent) => {
    event.preventDefault();
    
    try {
      await logout();
      
      // Handle redirect after logout
      if (redirectTo) {
        if (useNextRouter && router) {
          router.push(redirectTo);
        } else if (typeof window !== 'undefined') {
          window.location.href = redirectTo;
        }
      }
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  // If children is provided and is a React element, clone it and add click handler
  if (React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<any>, {
      onClick: handleClick,
      ...props,
    });
  }

  // Default button implementation
  return (
    <button
      type="button"
      className={className}
      onClick={handleClick}
      {...props}
    >
      {children || 'Sign out'}
    </button>
  );
}

SignOutButton.displayName = 'SignOutButton';