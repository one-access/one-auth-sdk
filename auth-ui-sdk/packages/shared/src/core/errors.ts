/**
 * OneAuth Error Handling System
 * Centralized error processing with API response context preservation
 */

import { OneAuthError } from './types.js';

export class AuthErrorHandler {
  /**
   * Parse API error responses to extract meaningful messages
   * Handles various API response formats and provides fallbacks
   */
  static parseApiError(error: any): OneAuthError {
    let message = 'Authentication failed';
    let code = 'UNKNOWN_ERROR';
    let type: OneAuthError['type'] = 'auth';
    let status: number | undefined;
    let context: Record<string, any> | undefined;
    let retryable = false;

    try {
      // Handle fetch Response objects
      if (error.response) {
        status = error.response.status;
        const responseData = error.response.data;

        // Extract message from various API response formats
        if (responseData) {
          // Priority order for message extraction
          message = responseData.response ||        // "This email isn't available"
                   responseData.message ||          // Generic message field
                   responseData.error ||            // Error field
                   message;                         // Fallback

          code = responseData.messageCode ||        // "Invalid request"
                responseData.code ||
                `HTTP_${status}`;

          // Store full response context for debugging
          context = responseData;
        }

        // Determine error type based on status code
        if (status) {
          if (status >= 400 && status < 500) {
            type = status === 401 ? 'auth' : 'validation';
          } else if (status >= 500) {
            type = 'server';
            retryable = true;
          }
        }
      }
      // Handle network errors
      else if (error.name === 'TypeError' && error.message.includes('fetch')) {
        message = 'Network connection failed. Please check your internet connection.';
        code = 'NETWORK_ERROR';
        type = 'network';
        retryable = true;
      }
      // Handle other error types
      else if (error.message) {
        message = error.message;
        code = error.code || 'CLIENT_ERROR';
      }
    } catch (parseError) {
      // If parsing fails, use generic error
      message = 'An unexpected error occurred';
      code = 'PARSE_ERROR';
      type = 'server';
    }

    return {
      name: 'OneAuthError',
      message,
      type,
      code,
      status,
      context,
      retryable
    };
  }

  /**
   * Create a validation error for client-side validation failures
   */
  static createValidationError(message: string, field?: string): OneAuthError {
    return {
      name: 'OneAuthError',
      message,
      type: 'validation',
      code: 'VALIDATION_ERROR',
      context: field ? { field } : undefined,
      retryable: false
    };
  }

  /**
   * Create a network error for connection issues
   */
  static createNetworkError(message?: string): OneAuthError {
    return {
      name: 'OneAuthError',
      message: message || 'Network connection failed',
      type: 'network',
      code: 'NETWORK_ERROR',
      retryable: true
    };
  }

  /**
   * Check if an error is retryable (network or server errors)
   */
  static isRetryable(error: OneAuthError): boolean {
    return error.retryable === true;
  }

  /**
   * Get user-friendly error message for display
   */
  static getUserMessage(error: OneAuthError): string {
    // Return the extracted API message or a user-friendly fallback
    switch (error.type) {
      case 'network':
        return 'Connection failed. Please check your internet and try again.';
      case 'auth':
        return error.message || 'Authentication failed. Please try again.';
      case 'validation':
        return error.message || 'Please check your input and try again.';
      case 'server':
        return 'Server error. Please try again in a moment.';
      default:
        return error.message || 'An unexpected error occurred.';
    }
  }
}

/**
 * Create an OneAuthError from any error object
 * Convenience function for consistent error handling
 */
export function createAuthError(error: any): OneAuthError {
  if (error && typeof error === 'object' && error.type && error.code) {
    // Already an OneAuthError
    return error as OneAuthError;
  }
  
  return AuthErrorHandler.parseApiError(error);
}

/**
 * Helper to extract error message for UI display
 */
export function getErrorMessage(error: any): string {
  const authError = createAuthError(error);
  return AuthErrorHandler.getUserMessage(authError);
}