/**
 * Simplified UI Components
 * All shared components in one file - focused on AuthModal quality
 */

import type { SimpleTheme } from './theme.js';

// Helper to create CSS variable with fallback
const cssVar = (varName: string, fallback: string) => {
  return `var(${varName}, ${fallback})`;
};

// ==================== BUTTON STYLES ====================

export function createButtonStyles(variant: 'primary' | 'secondary' | 'ghost' = 'primary', theme: SimpleTheme) {
  const baseButton = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    padding: `12px ${theme.spacing.md}`,
    borderRadius: cssVar('--radius', theme.radius),
    fontSize: theme.font.size,
    fontWeight: theme.font.weight,
    fontFamily: theme.font.family,
    cursor: 'pointer',
    transition: theme.transition,
    textDecoration: 'none',
    border: 'none',
    outline: 'none',
    
    ':disabled': {
      opacity: '0.5',
      cursor: 'not-allowed',
    },
    
    ':focus': {
      boxShadow: `0 0 0 2px ${cssVar('--ring', theme.colors.borderFocus)}33`,
    },
  };

  const variants = {
    primary: {
      ...baseButton,
      backgroundColor: cssVar('--primary', theme.colors.primary),
      color: cssVar('--primary-foreground', '#ffffff'),
      ':hover:not(:disabled)': {
        filter: 'brightness(0.9)',
      },
    },
    secondary: {
      ...baseButton,
      backgroundColor: cssVar('--secondary', theme.colors.background),
      color: cssVar('--secondary-foreground', theme.colors.foreground),
      border: `1px solid ${cssVar('--border', theme.colors.border)}`,
      ':hover:not(:disabled)': {
        backgroundColor: cssVar('--muted', theme.colors.muted),
        borderColor: cssVar('--border', theme.colors.border),
      },
    },
    ghost: {
      ...baseButton,
      backgroundColor: 'transparent',
      color: cssVar('--foreground', theme.colors.foreground),
      ':hover:not(:disabled)': {
        backgroundColor: cssVar('--muted', theme.colors.muted),
      },
    },
  };

  return {
    button: variants[variant],
    icon: {
      width: '16px',
      height: '16px',
      flexShrink: '0',
    },
  };
}

// ==================== INPUT STYLES ====================

export function createInputStyles(state: 'default' | 'error' | 'success' = 'default', theme: SimpleTheme) {
  const baseInput = {
    width: '100%',
    padding: `12px ${theme.spacing.md}`,
    borderRadius: cssVar('--radius', theme.radius),
    fontSize: theme.font.size,
    fontFamily: theme.font.family,
    color: cssVar('--foreground', theme.colors.foreground),
    backgroundColor: cssVar('--input', theme.colors.background),
    border: `1px solid ${cssVar('--border', theme.colors.border)}`,
    transition: theme.transition,
    outline: 'none',
    
    ':focus': {
      borderColor: cssVar('--ring', theme.colors.borderFocus),
      boxShadow: `0 0 0 2px ${cssVar('--ring', theme.colors.borderFocus)}33`,
    },
    
    ':disabled': {
      backgroundColor: cssVar('--muted', theme.colors.muted),
      opacity: '0.5',
      cursor: 'not-allowed',
    },
    
    '::placeholder': {
      color: cssVar('--muted-foreground', theme.colors.mutedText),
    },
  };

  const stateStyles = {
    default: baseInput,
    error: {
      ...baseInput,
      borderColor: cssVar('--destructive', theme.colors.error),
      ':focus': {
        borderColor: cssVar('--destructive', theme.colors.error),
        boxShadow: `0 0 0 2px ${cssVar('--destructive', theme.colors.error)}33`,
      },
    },
    success: {
      ...baseInput,
      borderColor: theme.colors.success,
      ':focus': {
        borderColor: theme.colors.success,
        boxShadow: `0 0 0 2px ${theme.colors.success}33`,
      },
    },
  };

  return {
    container: {
      marginBottom: theme.spacing.md,
    },
    label: {
      display: 'block',
      marginBottom: theme.spacing.sm,
      fontSize: theme.font.size,
      fontWeight: theme.font.weight,
      color: state === 'error' ? cssVar('--destructive', theme.colors.error) : cssVar('--foreground', theme.colors.foreground),
    },
    input: stateStyles[state],
    helperText: {
      marginTop: theme.spacing.sm,
      fontSize: '12px',
      color: cssVar('--muted-foreground', theme.colors.mutedText),
    },
    errorText: {
      marginTop: theme.spacing.sm,
      fontSize: '12px',
      color: cssVar('--destructive', theme.colors.error),
    },
  };
}

// ==================== MODAL STYLES ====================

export function createModalStyles(theme: SimpleTheme) {
  return {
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
      transition: theme.transition,
      
      '&.open': {
        opacity: '1',
        visibility: 'visible',
      },
    },
    modal: {
      backgroundColor: cssVar('--background', theme.colors.background),
      borderRadius: cssVar('--radius', '8px'),
      padding: '24px',
      width: '400px',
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
      
      '@media (max-width: 480px)': {
        padding: '20px',
        width: 'calc(100vw - 2rem)',
        borderRadius: '12px',
      },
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
  };
}

// ==================== CARD STYLES ====================

export function createCardStyles(theme: SimpleTheme) {
  return {
    card: {
      backgroundColor: cssVar('--card', theme.colors.background),
      borderRadius: cssVar('--radius', '8px'),
      padding: '24px',
      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
      fontFamily: theme.font.family,
      border: `1px solid ${cssVar('--border', theme.colors.border)}`,
      
      '@media (max-width: 480px)': {
        padding: '20px',
        borderRadius: '12px',
      },
    },
    title: {
      margin: '0 0 8px 0',
      textAlign: 'center',
      fontSize: '24px', // AuthModal title size
      fontWeight: '600',
      color: cssVar('--card-foreground', theme.colors.foreground),
      lineHeight: '1.3',
    },
    subtitle: {
      textAlign: 'center',
      color: cssVar('--muted-foreground', theme.colors.mutedText),
      margin: `0 0 ${theme.spacing.lg} 0`,
      fontSize: theme.font.size,
      lineHeight: '1.4',
    },
    divider: {
      display: 'flex',
      alignItems: 'center',
      margin: `${theme.spacing.lg} 0`,
      color: cssVar('--muted-foreground', theme.colors.mutedText),
      fontSize: theme.font.size,
      
      '::before': {
        content: '""',
        flex: '1',
        height: '1px',
        backgroundColor: cssVar('--border', theme.colors.border),
        marginRight: theme.spacing.md,
      },
      
      '::after': {
        content: '""',
        flex: '1',
        height: '1px',
        backgroundColor: cssVar('--border', theme.colors.border),
        marginLeft: theme.spacing.md,
      },
    },
  };
}

// ==================== SOCIAL BUTTON STYLES ====================

export function createSocialButtonStyles(theme: SimpleTheme) {
  const baseStyles = createButtonStyles('secondary', theme);
  
  return {
    ...baseStyles,
    button: {
      ...baseStyles.button,
      width: '100%', // Social buttons are full width in AuthModal
    },
  };
}

// ==================== UTILITY FUNCTIONS ====================

export function createResponsiveStyles(styles: Record<string, any>, breakpoint = '480px') {
  return {
    ...styles,
    [`@media (max-width: ${breakpoint})`]: {
      ...styles[`@media (max-width: ${breakpoint})`],
    },
  };
}