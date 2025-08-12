/**
 * SignOutButton React Component
 * OneAuth0 API compatible sign-out button
 */

import React from 'react';
import { useAuth } from '../providers/AuthProvider.js';

export interface SignOutOptions {
  /**
   * Optional session ID to sign out from. If not provided, all sessions will be signed out.
   */
  sessionId?: string;
  
  /**
   * Callback to execute before the sign-out process begins.
   */
  beforeSignOut?: () => void | Promise<void>;
  
  /**
   * Additional options for the sign-out process.
   */
  [key: string]: any;
}

export interface SignOutButtonProps extends React.PropsWithChildren {
  /**
   * The URL to redirect to after the user signs out.
   */
  redirectUrl?: string;
  
  /**
   * Additional options for the sign-out process.
   */
  logoutOptions?: SignOutOptions;
  
  /**
   * Additional CSS class names to apply to the button element.
   */
  className?: string;
  
  /**
   * Additional props to pass to the underlying button element.
   */
  [key: string]: any;
}

/**
 * The `<SignOutButton>` component renders a button that when clicked, signs the user out.
 * 
 * @example
 * ```tsx
 * <SignOutButton>
 *   Sign out
 * </SignOutButton>
 * ```
 * 
 * @example
 * ```tsx
 * <SignOutButton redirectUrl="/" logoutOptions={{ sessionId: 'sess_123' }}>
 *   <button className="my-button">Sign out of this session</button>
 * </SignOutButton>
 * ```
 */
export function SignOutButton({
  children,
  redirectUrl,
  logoutOptions,
  className,
  ...props
}: SignOutButtonProps) {
  const { logout, isAuthenticated } = useAuth();

  // Don't render if user is not authenticated
  if (!isAuthenticated) {
    return null;
  }

  const handleClick = async (event: React.MouseEvent) => {
    event.preventDefault();
    
    try {
      // Execute beforeSignOut callback if provided
      if (logoutOptions?.beforeSignOut) {
        await logoutOptions.beforeSignOut();
      }
      
      // Sign out the user
      await logout();
      
      // Redirect if URL is provided
      if (redirectUrl && typeof window !== 'undefined') {
        window.location.href = redirectUrl;
      }
    } catch (error) {
      console.error('Sign out failed:', error);
      // You might want to show an error message to the user here
    }
  };

  // If children is provided, clone it and add click handler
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