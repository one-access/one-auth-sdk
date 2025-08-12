/**
 * Scoped CSS-in-JS System
 * Clean system based on AuthModal design - no legacy code
 */

// Import and export theme system
import type { ThemeVariables } from './theme.js';
export type { SimpleTheme, ThemeVariables, ThemeInput } from './theme.js';
export { defaultTheme, darkTheme, processThemeInput } from './theme.js';

/**
 * Utility to combine class names (similar to clsx)
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

/**
 * Style Manager for scoped CSS injection
 * Handles dynamic style injection and cleanup
 */
export class StyleManager {
  private static instance: StyleManager;
  private injectedStyles = new Map<string, HTMLStyleElement>();
  private componentCounter = 0;

  static getInstance(): StyleManager {
    if (!StyleManager.instance) {
      StyleManager.instance = new StyleManager();
    }
    return StyleManager.instance;
  }

  /**
   * Generate unique component ID
   */
  generateComponentId(): string {
    return `oa-${++this.componentCounter}`;
  }

  /**
   * Generate unique ID for any purpose
   */
  generateId(prefix = 'oa'): string {
    return `${prefix}-${++this.componentCounter}`;
  }

  /**
   * Convert styles object to CSS string with scoping
   */
  private stylesToCSS(styles: Record<string, any>, componentId: string): string {
    const cssRules: string[] = [];

    const processStyles = (styleObj: any, selector: string) => {
      const rules: string[] = [];
      const nestedSelectors: Record<string, any> = {};

      for (const [key, value] of Object.entries(styleObj)) {
        if (typeof value === 'object' && value !== null) {
          // Handle pseudo-classes, pseudo-elements, and media queries
          if (key.startsWith(':') || key.startsWith('::') || key.startsWith('@') || key.startsWith('&')) {
            nestedSelectors[key] = value;
          } else {
            // Handle nested selectors
            nestedSelectors[` .${key}`] = value;
          }
        } else {
          // Convert camelCase to kebab-case
          const cssProperty = key.replace(/([A-Z])/g, '-$1').toLowerCase();
          rules.push(`  ${cssProperty}: ${value};`);
        }
      }

      if (rules.length > 0) {
        cssRules.push(`${selector} {\n${rules.join('\n')}\n}`);
      }

      // Process nested selectors
      for (const [nestedKey, nestedValue] of Object.entries(nestedSelectors)) {
        let nestedSelector: string;
        
        if (nestedKey.startsWith('@')) {
          // Media query
          nestedSelector = nestedKey;
          const mediaRules = this.stylesToCSS({ [selector]: nestedValue }, componentId);
          cssRules.push(`${nestedSelector} {\n${mediaRules}\n}`);
        } else if (nestedKey.startsWith('&')) {
          // Parent reference
          nestedSelector = selector + nestedKey.substring(1);
          processStyles(nestedValue, nestedSelector);
        } else if (nestedKey.startsWith(':') || nestedKey.startsWith('::')) {
          // Pseudo-class or pseudo-element
          nestedSelector = selector + nestedKey;
          processStyles(nestedValue, nestedSelector);
        } else {
          // Nested class
          nestedSelector = selector + nestedKey;
          processStyles(nestedValue, nestedSelector);
        }
      }
    };

    for (const [className, styleObj] of Object.entries(styles)) {
      const selector = `.${componentId}-${className}`;
      processStyles(styleObj, selector);
    }

    return cssRules.join('\n\n');
  }

  /**
   * Inject styles into the document head
   */
  injectStyles(css: string, componentId: string): void {
    if (typeof document === 'undefined') return;

    // Remove existing styles for this component
    this.removeStyles(componentId);

    const styleElement = document.createElement('style');
    styleElement.setAttribute('data-component', componentId);
    styleElement.textContent = css;
    document.head.appendChild(styleElement);

    this.injectedStyles.set(componentId, styleElement);
  }

  /**
   * Remove styles for a component
   */
  removeStyles(componentId: string): void {
    const existingStyle = this.injectedStyles.get(componentId);
    if (existingStyle && existingStyle.parentElement) {
      existingStyle.parentElement.removeChild(existingStyle);
      this.injectedStyles.delete(componentId);
    }
  }

  /**
   * Create scoped styles for a component
   */
  createStyles(styles: Record<string, any>, theme: any = {}): {
    css: string;
    classes: Record<string, string>;
  } {
    const componentId = this.generateComponentId();
    const classes: Record<string, string> = {};

    // Generate class names
    for (const className of Object.keys(styles)) {
      classes[className] = `${componentId}-${className}`;
    }

    // Generate CSS
    const css = this.stylesToCSS(styles, componentId);

    return { css, classes };
  }
}

/**
 * Hook-like function to create scoped styles
 */
export function useStyles<T extends Record<string, any>>(
  styles: T,
  theme: any = {}
): Record<keyof T, string> {
  const styleManager = StyleManager.getInstance();
  const { classes, css } = styleManager.createStyles(styles, theme);
  
  // Inject styles if in browser environment
  if (typeof document !== 'undefined') {
    const componentId = styleManager.generateComponentId();
    styleManager.injectStyles(css, componentId);
  }

  return classes as Record<keyof T, string>;
}

/**
 * Create theme CSS variables
 */
export function createThemeCSS(theme: any, selector = ':root'): string {
  const cssVariables: string[] = [];

  const flattenTheme = (obj: any, prefix = '') => {
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'object' && value !== null) {
        flattenTheme(value, `${prefix}${key}-`);
      } else {
        cssVariables.push(`  --${prefix}${key}: ${value};`);
      }
    }
  };

  flattenTheme(theme);
  return `${selector} {\n${cssVariables.join('\n')}\n}`;
}

/**
 * Inject scoped CSS variables for theme
 * Creates an isolated scope for OneAuth components
 */
export function injectScopedTheme(
  vars: ThemeVariables,
  scopeId: string
): () => void {
  if (typeof document === 'undefined') {
    return () => {};
  }
  
  // Create CSS with scoped class
  const cssVars = Object.entries(vars)
    .filter(([_, value]) => value !== undefined)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join('\n');
  
  const css = `
.oneauth-container-${scopeId} {
${cssVars}
}

/* Use CSS variables with fallbacks for all OneAuth components */
.oneauth-container-${scopeId} button,
.oneauth-container-${scopeId} input,
.oneauth-container-${scopeId} [data-oneauth-component] {
  /* Colors will use CSS variables with fallbacks */
  transition: all 0.2s ease;
}
`;
  
  // Create and inject style element
  const styleEl = document.createElement('style');
  styleEl.setAttribute('data-oneauth-theme', scopeId);
  styleEl.textContent = css;
  document.head.appendChild(styleEl);
  
  // Return cleanup function
  return () => {
    if (styleEl.parentNode) {
      styleEl.parentNode.removeChild(styleEl);
    }
  };
}

/**
 * Generate a unique scope ID for theme isolation
 */
export function generateThemeScopeId(): string {
  return `theme-${Math.random().toString(36).substr(2, 9)}`;
}