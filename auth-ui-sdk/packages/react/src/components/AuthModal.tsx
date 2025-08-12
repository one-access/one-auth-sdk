/**
 * AuthModal React Component
 * Matches the UI reference design with React integration
 */

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../providers/AuthProvider.js';
import { createAuthModalStyles, defaultTheme, processThemeInput, cssVar, type SimpleTheme, useStyles } from 'oneauth-shared';
import type { OAuthProvider, AuthFlowState, RegistrationResult } from 'oneauth-shared';
import { getErrorMessage } from 'oneauth-shared';
import { PasswordStrengthIndicator } from './PasswordStrengthIndicator.js';

export interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (user: any) => void;
  onError?: (error: Error) => void;
  theme?: SimpleTheme;
  appName?: string;
  initialState?: AuthFlowState;
}

export function AuthModal({
  isOpen,
  onClose,
  onSuccess,
  onError,
  theme: propTheme,
  appName = 'OneAuth App',
  initialState = 'login',
}: AuthModalProps) {
  const { login, register, loginWithProvider, error, isLoading, clearError, client, theme: contextTheme, themeScopeId } = useAuth();
  
  // Use prop theme if provided, otherwise context theme, otherwise default
  const theme = propTheme || (contextTheme ? processThemeInput(contextTheme) : defaultTheme);
  const [state, setState] = useState<AuthFlowState>(initialState);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [localError, setLocalError] = useState<string>('');
  const [registrationResult, setRegistrationResult] = useState<RegistrationResult | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  // Use shared AuthModal styles
  const authModalStyles = createAuthModalStyles(theme, { responsive: true, socialLayout: 'grid' });
  
  const styles = useStyles({
    overlay: {
      ...authModalStyles.overlay,
      opacity: isOpen ? '1' : '0',
      visibility: isOpen ? 'visible' : 'hidden',
    },
    modal: {
      ...authModalStyles.modal,
      transform: isOpen ? 'scale(1)' : 'scale(0.9)',
    },
    header: authModalStyles.header,
    title: authModalStyles.title,
    closeButton: authModalStyles.closeButton,
    subtitle: authModalStyles.subtitle,
    socialButtons: authModalStyles.socialButtons,
    divider: authModalStyles.divider,
    dividerLine: authModalStyles.dividerLine,
    dividerText: authModalStyles.dividerText,
    form: authModalStyles.form,
    emailInput: authModalStyles.emailInput,
    continueButton: authModalStyles.continueButton,
    footer: authModalStyles.footer,
    footerText: authModalStyles.footerText,
    footerLink: authModalStyles.footerLink,
    securedDivider: authModalStyles.securedDivider,
    securedDividerLine: authModalStyles.securedDividerLine,
    secured: authModalStyles.secured,
    error: authModalStyles.error,
  }, theme);

  // Reset form when state changes
  useEffect(() => {
    setEmail('');
    setPassword('');
    setName('');
    setLocalError('');
    setRegistrationResult(null);
    clearError();
  }, [state, clearError]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Focus trap
  useEffect(() => {
    if (!isOpen || !modalRef.current) return;

    const focusableElements = modalRef.current.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            lastElement?.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === lastElement) {
            firstElement?.focus();
            e.preventDefault();
          }
        }
      }
    };

    firstElement?.focus();
    document.addEventListener('keydown', handleTabKey);
    return () => document.removeEventListener('keydown', handleTabKey);
  }, [isOpen, state]);

  const handleSocialSignIn = async (provider: OAuthProvider) => {
    try {
      setLocalError('');
      await loginWithProvider(provider);
      onSuccess?.(null); // User will be available in context
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setLocalError(errorMessage);
      onError?.(err instanceof Error ? err : new Error(errorMessage));
    }
  };

  const handleForgotPassword = () => {
    setState('forgot-password');
  };

  const handleBackToLogin = () => {
    setState('login');
    setLocalError('');
    clearError();
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');

    if (!email.trim()) {
      setLocalError('Please enter your email address');
      return;
    }

    try {
      if (state === 'register') {
        if (!name.trim()) {
          setLocalError('Please enter your full name');
          return;
        }
        if (!password) {
          setLocalError('Please enter a password');
          return;
        }
        
        const result = await register({
          email: email.trim(),
          password,
          fullName: name.trim(),
        });
        
        // Store registration result to display server message
        setRegistrationResult(result);
        
        // Transition to verification state if server indicates verification is required
        if (result.requiresVerification) {
          setState('verification');
        } else {
          // Registration complete, user can proceed to login
          setState('login');
        }
        
      } else if (state === 'login') {
        if (!password) {
          setLocalError('Please enter your password');
          return;
        }
        
        const user = await login({
          email: email.trim(),
          password,
        });
        
        onSuccess?.(user);
        
      } else if (state === 'forgot-password') {
        const result = await client.forgotPassword({ email: email.trim() });
        setRegistrationResult({ message: result.message, requiresVerification: false });
        setState('verification');
      }
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setLocalError(errorMessage);
      onError?.(err instanceof Error ? err : new Error(errorMessage));
    }
  };

  const getTitle = () => {
    switch (state) {
      case 'register':
        return `Sign up for ${appName}`;
      case 'login':
        return `Sign in to ${appName}`;
      case 'verification':
        return `Check your email`;
      case 'forgot-password':
        return `Reset your password`;
      default:
        return `Sign in to ${appName}`;
    }
  };

  const getSubtitle = () => {
    switch (state) {
      case 'register':
        return 'Create your account to get started';
      case 'login':
        return 'Welcome back! Please sign in to continue';
      case 'verification':
        return registrationResult?.message || 'Please check your email for verification instructions';
      case 'forgot-password':
        return 'Enter your email to receive a password reset link';
      default:
        return 'Welcome back! Please sign in to continue';
    }
  };

  if (!isOpen) return null;

  const modalContent = (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal} ref={modalRef}>
        <div className={styles.header}>
          <h3 className={styles.title}>{getTitle()}</h3>
          <button className={styles.closeButton} onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <p className={styles.subtitle}>{getSubtitle()}</p>

        {(error || localError) && (
          <div className={styles.error}>
            {localError || error?.message}
          </div>
        )}

        {state === 'verification' ? (
          <>
            {/* Verification Success Message */}
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📧</div>
              <p style={{ margin: '16px 0', color: cssVar('--muted-foreground', '#6b7280') }}>
                We've sent a verification link to <strong>{email}</strong>
              </p>
              
              {client.config?.enableVerificationInput && (
                <>
                  <div style={{ margin: '24px 0' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                      Or enter verification code:
                    </label>
                    <input
                      type="text"
                      placeholder="Enter 6-digit code"
                      style={{
                        width: '200px',
                        padding: '12px',
                        border: '1px solid #d1d5db',
                        borderRadius: '8px',
                        textAlign: 'center',
                        fontSize: '16px',
                        letterSpacing: '2px'
                      }}
                      maxLength={6}
                    />
                  </div>
                  <button
                    type="button"
                    className={styles.continueButton}
                    style={{ width: 'auto', padding: '12px 24px' }}
                  >
                    Verify Code
                  </button>
                </>
              )}
              
              <div style={{ marginTop: '24px' }}>
                <button
                  type="button"
                  onClick={() => setState('email-entry')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#6366f1',
                    textDecoration: 'underline',
                    cursor: 'pointer'
                  }}
                >
                  Back to sign in
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Social OAuth Buttons - only show for login/register states */}
            {(state === 'login' || state === 'register') && (
              <>
                <div className={styles.socialButtons}>
                  <button
                    type="button"
                    onClick={() => handleSocialSignIn('github')}
                    disabled={isLoading}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      backgroundColor: cssVar('--background', '#ffffff'),
                      color: cssVar('--foreground', '#374151'),
                      fontSize: '14px',
                      fontWeight: '500',
                      cursor: isLoading ? 'default' : 'pointer',
                      opacity: isLoading ? 0.6 : 1,
                      transition: 'all 0.2s'
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                    </svg>
                    Github
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSocialSignIn('google')}
                    disabled={isLoading}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      backgroundColor: cssVar('--background', '#ffffff'),
                      color: cssVar('--foreground', '#374151'),
                      fontSize: '14px',
                      fontWeight: '500',
                      cursor: isLoading ? 'default' : 'pointer',
                      opacity: isLoading ? 0.6 : 1,
                      transition: 'all 0.2s'
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24">
                      <path fill="#4285f4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34a853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#fbbc05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#ea4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Google
                  </button>
                </div>

                {/* Divider */}
                <div className={styles.divider}>
                  <div className={styles.dividerLine} />
                  <span className={styles.dividerText}>or</span>
                  <div className={styles.dividerLine} />
                </div>
              </>
            )}

            {/* Email/Password Form for login/register/forgot-password */}
            <form className={styles.form} onSubmit={handleFormSubmit}>
              {state === 'register' && (
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500', color: cssVar('--foreground', '#374151') }}>
                    Full name
                  </label>
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    autoComplete="name"
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '16px',
                      backgroundColor: cssVar('--input', '#ffffff'),
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
              )}
              
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500', color: '#374151' }}>
                  Email address
                </label>
                <input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '16px',
                    backgroundColor: '#ffffff',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
              
              {(state === 'login' || state === 'register') && (
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500', color: cssVar('--foreground', '#374151') }}>
                    Password
                  </label>
                  <input
                    type="password"
                    placeholder={state === 'register' ? 'Set a secure password' : 'Enter your password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete={state === 'register' ? 'new-password' : 'current-password'}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '16px',
                      backgroundColor: cssVar('--input', '#ffffff'),
                      boxSizing: 'border-box'
                    }}
                  />
                  {state === 'register' && (
                    <PasswordStrengthIndicator 
                      password={password} 
                      showText={true}
                    />
                  )}
                </div>
              )}

              <button
                type="submit"
                className={styles.continueButton}
                disabled={isLoading}
              >
                {isLoading ? 'Loading...' : 
                 state === 'register' ? 'Create Account' : 
                 state === 'forgot-password' ? 'Send Reset Link' : 'Continue'}
              </button>
            </form>
          </>
        )}

        {/* Footer */}
        <div className={styles.footer}>
          {state === 'login' && (
            <>
              <p className={styles.footerText}>
                Don't have an account?{' '}
                <button
                  className={styles.footerLink}
                  onClick={() => setState('register')}
                  type="button"
                >
                  Sign up
                </button>
              </p>
              <p className={styles.footerText}>
                <button
                  className={styles.footerLink}
                  onClick={handleForgotPassword}
                  type="button"
                >
                  Forgot password?
                </button>
              </p>
            </>
          )}
          {state === 'register' && (
            <p className={styles.footerText}>
              Already have an account?{' '}
              <button
                className={styles.footerLink}
                onClick={() => setState('login')}
                type="button"
              >
                Sign in
              </button>
            </p>
          )}
          {state === 'forgot-password' && (
            <p className={styles.footerText}>
              Remember your password?{' '}
              <button
                className={styles.footerLink}
                onClick={handleBackToLogin}
                type="button"
              >
                Back to sign in
              </button>
            </p>
          )}
          
          {/* Divider */}
          <div className={styles.securedDivider}>
            <div className={styles.securedDividerLine} />
          </div>

          {state !== 'verification' && client.config.ui?.showSecuredBy !== false && (
            <p className={styles.secured}>
              {client.config.ui?.poweredByText || 'Secured by OneAuth'}
            </p>
          )}

        </div> 
      </div>
    </div>
  );

  // Render in portal to avoid z-index issues
  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : null;
}