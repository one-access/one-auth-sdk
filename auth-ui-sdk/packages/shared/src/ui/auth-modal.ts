/**
 * AuthModal Shared Styles
 * Extracted from React AuthModal - the authoritative AuthModal design
 * Single source of truth for AuthModal UI across all frameworks
 */

import type { SimpleTheme } from './theme.js';

export interface AuthModalStylesConfig {
  /**
   * Modal container width - AuthModal standard is 400px
   */
  modalWidth?: string;
  
  /**
   * Modal padding - AuthModal uses asymmetric padding
   */
  modalPadding?: string;
  
  /**
   * Enable responsive mobile layout
   */
  responsive?: boolean;
  
  /**
   * Social buttons layout
   */
  socialLayout?: 'grid' | 'stack';
}

const defaultConfig: Required<AuthModalStylesConfig> = {
  modalWidth: '400px',
  modalPadding: '24px',
  responsive: true,
  socialLayout: 'grid',
};

/**
 * Creates the complete AuthModal styling system
 * Based on the proven React AuthModal implementation
 * Now with CSS variable support for theming
 */
export function createAuthModalStyles(theme: SimpleTheme, config: AuthModalStylesConfig = {}) {
  const cfg = { ...defaultConfig, ...config };
  
  // Helper to create CSS variable with fallback
  const cssVar = (varName: string, fallback: string) => {
    return `var(${varName}, ${fallback})`;
  };
  
  return {
    // Modal backdrop and container
    overlay: {
      position: 'fixed',
      top: '0',
      left: '0',
      right: '0',
      bottom: '0',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: '999',
      opacity: '0',
      visibility: 'hidden',
      transition: 'opacity 0.2s ease, visibility 0.2s ease',
      
      '&.open': {
        opacity: '1',
        visibility: 'visible',
      },
    },
    
    modal: {
      backgroundColor: cssVar('--background', theme.colors.background),
      borderRadius: cssVar('--radius', '8px'),
      padding: cfg.modalPadding,
      width: cfg.modalWidth,
      maxWidth: 'min(425px, calc(100vw - 2rem))',
      maxHeight: 'calc(100vh - 4rem)',
      overflowY: 'auto',
      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
      position: 'relative',
      transform: 'scale(0.95) translateY(-4px)',
      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
      fontFamily: theme.font.family,
      border: `1px solid ${cssVar('--border', theme.colors.border)}`,
      
      '&.open': {
        transform: 'scale(1) translateY(0)',
      },
      
      ...(cfg.responsive && {
        '@media (max-width: 480px)': {
          padding: '24px',
          width: 'calc(100vw - 2rem)',
          margin: '1rem',
          borderRadius: '12px',
        },
      }),
    },
    
    // Header section
    header: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-start',
      marginBottom: '16px',
    },
    
    title: {
      margin: '0',
      textAlign: 'center',
      fontSize: '24px', // AuthModal title size
      fontWeight: '600',
      color: cssVar('--foreground', theme.colors.foreground),
      lineHeight: '1.3',
      letterSpacing: '-0.025em', // AuthModal letter spacing
    },
    
    closeButton: {
      position: 'absolute',
      top: '16px',
      right: '16px',
      backgroundColor: 'transparent',
      border: 'none',
      borderRadius: '4px',
      width: '24px',
      height: '24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      color: cssVar('--muted-foreground', theme.colors.mutedText),
      fontSize: '16px',
      opacity: '0.7',
      transition: 'opacity 0.2s ease, background-color 0.2s ease',
      
      ':hover': {
        opacity: '1',
        backgroundColor: cssVar('--muted', theme.colors.muted),
      },
      
      ':focus': {
        opacity: '1',
        outline: `2px solid ${cssVar('--ring', theme.colors.borderFocus)}`,
        outlineOffset: '2px',
      },
    },
    
    subtitle: {
      textAlign: 'center',
      color: cssVar('--muted-foreground', theme.colors.mutedText),
      margin: '0 0 24px 0',
      fontSize: theme.font.size,
      lineHeight: '1.4',
      fontWeight: '400',
    },
    
    // Social buttons section
    socialButtons: {
      display: cfg.socialLayout === 'grid' ? 'grid' : 'flex',
      ...(cfg.socialLayout === 'grid' ? {
        gridTemplateColumns: '1fr 1fr',
        gap: '12px', // AuthModal grid gap
      } : {
        flexDirection: 'column',
        gap: theme.spacing.sm,
      }),
      marginBottom: theme.spacing.lg,
      
      ...(cfg.responsive && {
        '@media (max-width: 480px)': {
          gridTemplateColumns: '1fr',
          gap: theme.spacing.sm,
        },
      }),
    },
    
    // Divider
    divider: {
      display: 'flex',
      alignItems: 'center',
      margin: `${theme.spacing.md} 0`,
      color: cssVar('--muted-foreground', '#9ca3af'),
      fontSize: theme.font.size,
      fontWeight: '400',
    },
    
    dividerLine: {
      flex: '1',
      height: '1px',
      backgroundColor: cssVar('--border', '#e5e7eb'), // Exact AuthModal divider line color
    },
    
    dividerText: {
      padding: '0 16px', // AuthModal divider text spacing
    },
    
    // Form section
    form: {
      marginBottom: theme.spacing.lg,
    },
    
    // Email input (AuthModal specific styling)
    emailInput: {
      width: '100%',
      padding: '12px 16px', // AuthModal input padding
      border: `1px solid ${cssVar('--border', '#d1d5db')}`, // AuthModal border color
      borderRadius: cssVar('--radius', theme.radius),
      fontSize: '16px', // AuthModal input font size
      backgroundColor: cssVar('--input', theme.colors.background),
      color: cssVar('--foreground', theme.colors.foreground),
      boxSizing: 'border-box',
      transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
      outline: 'none',
      
      ':focus': {
        borderColor: cssVar('--ring', '#6366f1'), // AuthModal focus color
        boxShadow: '0 0 0 3px rgba(99, 102, 241, 0.1)', // AuthModal focus shadow
      },
      
      '::placeholder': {
        color: cssVar('--muted-foreground', '#9ca3af'), // AuthModal placeholder color
      },
    },
    
    // Continue button (AuthModal primary button)
    continueButton: {
      width: '100%',
      backgroundColor: cssVar('--primary', theme.colors.primary),
      color: cssVar('--primary-foreground', '#ffffff'),
      border: 'none',
      borderRadius: cssVar('--radius', theme.radius),
      padding: '12px 16px', // AuthModal button padding
      fontSize: theme.font.size,
      fontWeight: theme.font.weight,
      cursor: 'pointer',
      transition: 'background-color 0.2s ease',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.sm,
      marginTop: '16px', // AuthModal button spacing
      
      ':hover': {
        filter: 'brightness(0.9)',
      },
      
      ':disabled': {
        opacity: '0.5',
        cursor: 'not-allowed',
      },
    },
    
    // Footer section
    footer: {
      textAlign: 'center',
      marginTop: '24px',
    },
    
    footerText: {
      margin: '12px 0 0 0',
      color: cssVar('--muted-foreground', theme.colors.mutedText),
      fontSize: theme.font.size,
    },
    
    footerLink: {
      background: 'none',
      border: 'none',
      color: cssVar('--primary', '#1c4280'), // AuthModal link color
      cursor: 'pointer',
      textDecoration: 'none',
      fontSize: 'inherit',
      fontWeight: theme.font.weight,
      
      ':hover': {
        filter: 'brightness(0.9)', // Link hover effect
        textDecoration: 'underline',
      },
    },
    
    // Secured by OneAuth section
    securedDivider: {
      display: 'flex',
      alignItems: 'center',
      margin: '12px 0 8px 0',
      color: cssVar('--muted-foreground', theme.colors.mutedText),
      fontSize: theme.font.size,
      fontWeight: '400',
    },
    
    securedDividerLine: {
      flex: '1',
      height: '1px',
      backgroundColor: cssVar('--border', theme.colors.border),
    },
    
    secured: {
      margin: '8px 0 0 0',
      color: cssVar('--muted-foreground', theme.colors.mutedText),
      fontSize: '11px',
      fontWeight: '400',
      textAlign: 'center',
    },
    
    // Error display
    error: {
      backgroundColor: 'rgba(239, 68, 68, 0.1)', // AuthModal error background
      border: '1px solid rgba(239, 68, 68, 0.2)', // AuthModal error border
      color: theme.colors.error,
      padding: `${theme.spacing.sm} ${theme.spacing.md}`,
      borderRadius: theme.radius,
      margin: `${theme.spacing.md} 0`,
      fontSize: '14px', // AuthModal error text size
    },
    
    // Verification success screen
    verificationScreen: {
      textAlign: 'center',
      padding: '20px 0',
    },
    
    verificationIcon: {
      fontSize: '48px', // AuthModal verification icon size
      marginBottom: '16px',
    },
    
    verificationText: {
      margin: '16px 0',
      color: theme.colors.mutedText,
    },
    
    verificationEmail: {
      fontWeight: '600',
      color: theme.colors.foreground,
    },
    
    // Verification code input (if enabled)
    verificationCodeSection: {
      margin: '24px 0',
    },
    
    verificationCodeInput: {
      width: '200px',
      padding: '12px',
      border: `1px solid ${theme.colors.border}`,
      borderRadius: theme.radius,
      textAlign: 'center',
      fontSize: '16px',
      letterSpacing: '2px', // AuthModal code input spacing
    },
    
    verificationCodeButton: {
      width: 'auto',
      padding: '12px 24px',
      marginTop: '16px',
    },
  };
}

/**
 * Creates email continuation styles for the email entry screen
 */
export function createEmailContinuationStyles(theme: SimpleTheme) {
  // Helper to create CSS variable with fallback
  const cssVar = (varName: string, fallback: string) => {
    return `var(${varName}, ${fallback})`;
  };
  
  return {
    container: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing.md,
    },
    
    label: {
      display: 'block',
      fontSize: theme.font.size,
      fontWeight: theme.font.weight,
      color: cssVar('--foreground', theme.colors.foreground),
      marginBottom: '6px', // AuthModal label spacing
    },
    
    inputContainer: {
      position: 'relative',
    },
    
    input: {
      width: '100%',
      padding: '12px 16px',
      border: `1px solid ${cssVar('--border', theme.colors.border)}`,
      borderRadius: cssVar('--radius', theme.radius),
      fontSize: '16px',
      backgroundColor: cssVar('--input', theme.colors.background),
      color: cssVar('--foreground', theme.colors.foreground),
      boxSizing: 'border-box',
      transition: theme.transition,
      outline: 'none',
      
      ':focus': {
        borderColor: cssVar('--ring', theme.colors.borderFocus),
        boxShadow: `0 0 0 3px ${cssVar('--ring', theme.colors.borderFocus)}33`,
      },
      
      '::placeholder': {
        color: cssVar('--muted-foreground', theme.colors.mutedText),
      },
    },
  };
}

/**
 * Creates social button grid styles matching AuthModal layout
 */
export function createSocialGridStyles(theme: SimpleTheme, responsive = true) {
  return {
    grid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '12px',
      
      ...(responsive && {
        '@media (max-width: 480px)': {
          gridTemplateColumns: '1fr',
          gap: theme.spacing.sm,
        },
      }),
    },
    
    button: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.sm,
      padding: '12px 16px',
      backgroundColor: theme.colors.background,
      color: theme.colors.foreground,
      border: `1px solid ${theme.colors.border}`,
      borderRadius: theme.radius,
      fontSize: theme.font.size,
      fontWeight: theme.font.weight,
      fontFamily: theme.font.family,
      cursor: 'pointer',
      transition: theme.transition,
      textDecoration: 'none',
      
      ':hover:not(:disabled)': {
        backgroundColor: theme.colors.muted,
      },
      
      ':disabled': {
        opacity: '0.5',
        cursor: 'not-allowed',
      },
    },
    
    icon: {
      width: '16px',
      height: '16px',
      flexShrink: '0',
    },
  };
}

/**
 * Creates OAuth processing overlay styles
 */
export function createOAuthProcessingStyles(theme: SimpleTheme) {
  // Helper to create CSS variable with fallback
  const cssVar = (varName: string, fallback: string) => {
    return `var(${varName}, ${fallback})`;
  };
  
  return {
    overlay: {
      position: 'fixed',
      top: '0',
      left: '0',
      right: '0',
      bottom: '0',
      backgroundColor: cssVar('--background', theme.colors.background),
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: '99999',
      opacity: '0.98',
    },
    
    container: {
      textAlign: 'center',
      padding: '2rem',
    },
    
    spinner: {
      width: '40px',
      height: '40px',
      margin: '0 auto 1rem',
      border: `3px solid ${cssVar('--muted', theme.colors.muted)}`,
      borderTopColor: cssVar('--primary', theme.colors.primary),
      borderRadius: '50%',
      animation: 'spin 1s linear infinite',
    },
    
    text: {
      fontSize: '16px',
      color: cssVar('--foreground', theme.colors.foreground),
      margin: '0.5rem 0',
      fontFamily: theme.font.family,
    },
    
    subtext: {
      fontSize: '14px',
      color: cssVar('--muted-foreground', theme.colors.mutedText),
      margin: '0.5rem 0',
      fontFamily: theme.font.family,
    },
    
    // Keyframes for spinner animation
    keyframes: `
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `,
  };
}

/**
 * Provider icons used in AuthModal social buttons
 */
export const providerIcons = {
  github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>',
  google: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>',
  microsoft: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.4 24H0V12.6h11.4V24zM24 24H12.6V12.6H24V24zM11.4 11.4H0V0h11.4v11.4zM24 11.4H12.6V0H24v11.4z"/></svg>',
  apple: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>',
  twitter: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/></svg>',
};