/**
 * Next.js SignInButton Component  
 * SSR-compatible authentication button with Next.js optimizations
 */

'use client';

import React from 'react';
import { useAuth } from '../providers/AuthProvider.js';
import { useRouter } from 'next/navigation';

export interface NextSignInButtonProps extends React.PropsWithChildren {
  /**
   * Controls whether clicking the button will open the modal or redirect to the page.
   * @default 'modal'
   */
  mode?: 'redirect' | 'modal';
  
  /**
   * The authentication flow type to trigger.
   * @default 'login'
   */
  authMode?: 'login' | 'register';
  
  /**
   * The URL to redirect to after authentication.
   */
  fallbackRedirectUrl?: string;
  
  /**
   * If provided, this URL will always be redirected to after authentication, regardless of configured redirect URLs.
   */
  forceRedirectUrl?: string;
  
  /**
   * By default, users can switch between the sign-in and sign-up forms. To disable this behavior, set this to `false`.
   * @default true
   */
  signUpFallback?: boolean;
  
  
  /**
   * Additional CSS class names to apply to the button element.
   */
  className?: string;
  
  /**
   * Inline styles to apply to the button element.
   */
  style?: React.CSSProperties;
  
  /**
   * Whether the button should be disabled.
   */
  disabled?: boolean;
  
  /**
   * Loading state for the button.
   */
  loading?: boolean;
  
  /**
   * Use Next.js router for navigation instead of window.location
   * @default true
   */
  useNextRouter?: boolean;
  
  /**
   * Additional props to pass to the underlying button element.
   */
  [key: string]: any;
}

/**
 * The `<SignInButton>` component renders a button that when clicked, opens the authentication modal or redirects to the authentication page.
 * Optimized for Next.js with SSR support and Next.js router integration.
 */

export function SignInButton({
  children,
  mode = 'modal',
  authMode = 'login',
  fallbackRedirectUrl,
  forceRedirectUrl,
  className,
  style,
  disabled = false,
  loading = false,
  useNextRouter = true,
  ...props
}: NextSignInButtonProps) {
  const { showModal, isAuthenticated } = useAuth();
  const router = useRouter();

  // Don't render if user is already authenticated
  if (isAuthenticated) {
    return null;
  }

  const handleClick = (event: React.MouseEvent) => {
    if (disabled || loading) return;
    
    event.preventDefault();
    
    if (mode === 'modal') {
      showModal(authMode);
    } else {
      // Redirect mode - use Next.js router or window navigation
      const redirectUrl = forceRedirectUrl || fallbackRedirectUrl || '/dashboard';
      const authUrl = authMode === 'login' 
        ? `/auth/login?redirect_url=${encodeURIComponent(redirectUrl)}`
        : `/auth/register?redirect_url=${encodeURIComponent(redirectUrl)}`;
      
      if (useNextRouter && router) {
        router.push(authUrl);
      } else if (typeof window !== 'undefined') {
        window.location.href = authUrl;
      }
    }
  };

  // If children is provided and is a React element, clone it and add click handler
  if (React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<any>, {
      onClick: handleClick,
      style,
      className,
      disabled: disabled || loading,
      ...props,
    });
  }

  // Default button implementation - uses app's CSS classes
  const defaultText = authMode === 'login' ? 'Sign in' : 'Sign up';
  
  return (
    <button
      type="button"
      className={className}
      style={style}
      onClick={handleClick}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span style={{ marginRight: '8px' }}>
          {/* Simple loading spinner */}
          <span style={{ 
            display: 'inline-block', 
            width: '12px', 
            height: '12px', 
            border: '2px solid currentColor', 
            borderTop: '2px solid transparent', 
            borderRadius: '50%', 
            animation: 'spin 1s linear infinite' 
          }} />
        </span>
      )}
      {children || defaultText}
    </button>
  );
}

SignInButton.displayName = 'SignInButton';