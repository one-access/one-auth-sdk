/**
 * OneAuth UI Package
 * Simplified styling system focused on AuthModal-quality design
 */

// Core styling system (preserved for compatibility)
export {
  StyleManager,
  useStyles,
  cn,
  createThemeCSS,
  injectScopedTheme,
  generateThemeScopeId,
} from './styles.js';

// Simplified theme system
export {
  type SimpleTheme,
  type ThemeVariables,
  type ThemeInput,
  defaultTheme,
  darkTheme,
  cssVarsToSimpleTheme,
  readRootCSSVars,
  processThemeInput,
  cssVar,
  isDarkMode,
} from './theme.js';

// Simplified components system
export {
  createButtonStyles,
  createInputStyles,
  createModalStyles,
  createCardStyles,
  createSocialButtonStyles,
  createResponsiveStyles,
} from './simple-components.js';

// AuthModal-specific styling system
export {
  createAuthModalStyles,
  createEmailContinuationStyles,
  createSocialGridStyles,
  providerIcons,
  type AuthModalStylesConfig,
} from './auth-modal.js';

// Legacy component exports for framework packages
export {
  type ComponentBaseProps,
  type AuthModalProps,
  type SocialButtonProps,
  type EmailContinuationProps,
  type FormFieldProps,
} from './components.js';