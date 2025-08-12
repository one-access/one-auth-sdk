/**
 * Simplified Theme System
 * Essential design tokens based on AuthModal's proven design
 */

export interface SimpleTheme {
  // Core colors - directly from AuthModal
  colors: {
    primary: string;       // #111827 - primary button background
    primaryHover: string;  // #1f2937 - primary button hover
    background: string;    // #ffffff - modal/card background
    foreground: string;    // #1f2937 - text color
    border: string;        // #d1d5db - input borders
    borderFocus: string;   // #6366f1 - focused input border
    muted: string;         // #f3f4f6 - disabled/secondary background
    mutedText: string;     // #6b7280 - secondary text
    error: string;         // #ef4444 - error color
    success: string;       // #10b981 - success color
  };
  
  // Essential spacing - AuthModal values
  spacing: {
    sm: string;  // 8px - small gaps
    md: string;  // 16px - standard padding
    lg: string;  // 24px - section spacing
  };
  
  // Single border radius - AuthModal standard
  radius: string;          // 8px - inputs, buttons
  
  // Single shadow - AuthModal modal shadow
  shadow: string;          // AuthModal's proven shadow
  
  // Single transition - AuthModal timing
  transition: string;      // 0.2s ease - AuthModal standard
  
  // Font settings - AuthModal values
  font: {
    family: string;        // AuthModal font stack
    size: string;          // 14px - standard size
    weight: string;        // 500 - medium weight
  };
}

/**
 * Standard CSS variables that can be passed for theming
 * Compatible with shadcn/ui and tailwind design systems
 */
export interface ThemeVariables {
  // Core colors (essential)
  '--primary'?: string;           // Primary brand color
  '--primary-foreground'?: string; // Text on primary
  '--background'?: string;         // Background color
  '--foreground'?: string;         // Main text color
  '--muted'?: string;             // Muted backgrounds
  '--muted-foreground'?: string;  // Muted text
  
  // UI essentials
  '--border'?: string;            // Border color
  '--input'?: string;             // Input background
  '--ring'?: string;              // Focus ring color
  '--radius'?: string;            // Border radius (e.g., "0.5rem")
  
  // Semantic colors
  '--destructive'?: string;       // Error/danger states
  '--destructive-foreground'?: string; // Text on destructive
  
  // Optional enhancement colors
  '--secondary'?: string;         // Secondary actions
  '--secondary-foreground'?: string;
  '--accent'?: string;            // Accent highlights
  '--accent-foreground'?: string;
  '--card'?: string;              // Card backgrounds
  '--card-foreground'?: string;
}

/**
 * Theme input can be CSS variables, 'inherit' to read from root, false to disable, or a SimpleTheme
 */
export type ThemeInput = ThemeVariables | 'inherit' | false | SimpleTheme;

// Default theme - exactly matching AuthModal
export const defaultTheme: SimpleTheme = {
  colors: {
    primary: '#111827',
    primaryHover: '#1f2937', 
    background: '#ffffff',
    foreground: '#1f2937',
    border: '#d1d5db',
    borderFocus: '#6366f1',
    muted: '#f3f4f6',
    mutedText: '#6b7280',
    error: '#ef4444',
    success: '#10b981',
  },
  spacing: {
    sm: '8px',
    md: '16px', 
    lg: '24px',
  },
  radius: '8px',
  shadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
  transition: '0.2s ease',
  font: {
    family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    size: '14px',
    weight: '500',
  },
};

// Dark theme variant
export const darkTheme: SimpleTheme = {
  ...defaultTheme,
  colors: {
    primary: '#6366f1',
    primaryHover: '#7c3aed',
    background: '#1e293b',
    foreground: '#f8fafc',
    border: '#374151',
    borderFocus: '#6366f1',
    muted: '#334155',
    mutedText: '#94a3b8',
    error: '#ef4444',
    success: '#10b981',
  },
};

/**
 * Convert CSS variables to SimpleTheme
 * Maps standard shadcn/tailwind variables to our theme structure
 */
export function cssVarsToSimpleTheme(vars: ThemeVariables): SimpleTheme {
  // Start with default theme as base
  const theme = { ...defaultTheme };
  
  // Map CSS variables to theme properties
  if (vars['--primary']) {
    theme.colors.primary = vars['--primary'];
  }
  if (vars['--primary-foreground']) {
    // Use primary-foreground for hover state (slightly modified)
    theme.colors.primaryHover = vars['--primary-foreground'];
  }
  if (vars['--background']) {
    theme.colors.background = vars['--background'];
  }
  if (vars['--foreground']) {
    theme.colors.foreground = vars['--foreground'];
  }
  if (vars['--border']) {
    theme.colors.border = vars['--border'];
  }
  if (vars['--ring']) {
    theme.colors.borderFocus = vars['--ring'];
  }
  if (vars['--muted']) {
    theme.colors.muted = vars['--muted'];
  }
  if (vars['--muted-foreground']) {
    theme.colors.mutedText = vars['--muted-foreground'];
  }
  if (vars['--destructive']) {
    theme.colors.error = vars['--destructive'];
  }
  if (vars['--radius']) {
    // Convert rem to px if needed for consistency
    theme.radius = vars['--radius'];
  }
  
  return theme;
}

/**
 * Read CSS variables from document root
 * Used when theme='inherit' is passed
 */
export function readRootCSSVars(): ThemeVariables {
  if (typeof window === 'undefined') {
    return {};
  }
  
  const computedStyle = getComputedStyle(document.documentElement);
  const vars: ThemeVariables = {};
  
  // Read standard CSS variables
  const varNames: (keyof ThemeVariables)[] = [
    '--primary',
    '--primary-foreground',
    '--background',
    '--foreground',
    '--muted',
    '--muted-foreground',
    '--border',
    '--input',
    '--ring',
    '--radius',
    '--destructive',
    '--destructive-foreground',
    '--secondary',
    '--secondary-foreground',
    '--accent',
    '--accent-foreground',
    '--card',
    '--card-foreground',
  ];
  
  varNames.forEach(varName => {
    const value = computedStyle.getPropertyValue(varName).trim();
    if (value) {
      vars[varName] = value;
    }
  });
  
  return vars;
}

/**
 * Detect if dark mode is active based on background color luminance
 */
export function isDarkMode(backgroundColor: string): boolean {
  // If it's a CSS variable reference, we can't determine darkness
  if (backgroundColor.startsWith('var(')) {
    return false;
  }
  
  // Convert hex to RGB
  let r = 0, g = 0, b = 0;
  
  if (backgroundColor.startsWith('#')) {
    const hex = backgroundColor.slice(1);
    if (hex.length === 3) {
      r = parseInt(hex[0] + hex[0], 16);
      g = parseInt(hex[1] + hex[1], 16);
      b = parseInt(hex[2] + hex[2], 16);
    } else if (hex.length === 6) {
      r = parseInt(hex.slice(0, 2), 16);
      g = parseInt(hex.slice(2, 4), 16);
      b = parseInt(hex.slice(4, 6), 16);
    }
  } else if (backgroundColor.startsWith('rgb')) {
    const values = backgroundColor.match(/\d+/g);
    if (values && values.length >= 3) {
      r = parseInt(values[0]);
      g = parseInt(values[1]);
      b = parseInt(values[2]);
    }
  }
  
  // Calculate relative luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  
  // Consider dark if luminance is less than 0.5
  return luminance < 0.5;
}

/**
 * Helper to create CSS variable with fallback
 */
export function cssVar(varName: string, fallback: string) {
  return `var(${varName}, ${fallback})`;
}

/**
 * Process theme input and return a SimpleTheme
 */
export function processThemeInput(theme: ThemeInput | undefined): SimpleTheme {
  if (!theme || (theme as any) === false) {
    return defaultTheme;
  }
  
  if (theme === 'inherit') {
    const rootVars = readRootCSSVars();
    return cssVarsToSimpleTheme(rootVars);
  }
  
  // Check if it's already a SimpleTheme
  if ('colors' in theme && 'spacing' in theme) {
    return theme as SimpleTheme;
  }
  
  // It's ThemeVariables
  return cssVarsToSimpleTheme(theme as ThemeVariables);
}

