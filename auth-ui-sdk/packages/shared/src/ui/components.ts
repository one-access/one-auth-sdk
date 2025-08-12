/**
 * Legacy component type definitions
 * For backward compatibility with framework packages
 */

// Base component props interface
export interface ComponentBaseProps {
  className?: string;
  style?: Record<string, any>;
  children?: any;
}

// Auth modal props
export interface AuthModalProps extends ComponentBaseProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  mode?: 'login' | 'register';
  title?: string;
}

// Social button props
export interface SocialButtonProps extends ComponentBaseProps {
  provider: 'google' | 'github' | 'facebook';
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
}

// Email continuation props
export interface EmailContinuationProps extends ComponentBaseProps {
  email: string;
  onContinue: (action: 'login' | 'register' | 'verify') => void;
  loading?: boolean;
}

// Form field props
export interface FormFieldProps extends ComponentBaseProps {
  label: string;
  type?: 'text' | 'email' | 'password';
  value?: string;
  onChange?: (value: string) => void;
  error?: string;
  placeholder?: string;
  required?: boolean;
}