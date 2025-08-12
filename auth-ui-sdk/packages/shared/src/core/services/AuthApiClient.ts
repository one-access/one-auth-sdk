/**
 * Authentication API Client Service
 * Handles HTTP communication with authentication server
 */

import { 
  AuthResponse, 
  LoginResponse,
  LoginRequest, 
  RegisterRequest, 
  VerifyEmailRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  User,
  OneAuthError,
  RegistrationResult
} from '../types.js';
import { TokenStorageManager } from '../security.js';
import { AuthErrorHandler } from '../errors.js';

export class AuthApiClient {
  constructor(
    private apiUrl: string,
    private tokenStorage: TokenStorageManager,
    private getToken: () => Promise<string | null>,
    private createError: (code: string, message: string, status?: number) => OneAuthError,
    private debug: (message: string, ...args: any[]) => void
  ) {}

  /**
   * Authenticate with email and password
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    // Basic null check - server will handle comprehensive validation
    if (!credentials.email || !credentials.password) {
      throw this.createError('VALIDATION_ERROR', 'Email and password are required');
    }

    this.debug('Login request:', { email: credentials.email });
    
    const response = await this.apiRequest<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    this.debug('Login response:', {
      hasToken: !!response.token,
      hasAuthUser: !!response.auth_user,
      tokenExpiryDate: response.token_expiry_date,
      expiresIn: response.expires_in,
      userEmail: response.auth_user?.email
    });

    if (!response.token) {
      throw this.createError('INVALID_RESPONSE', 'No token received from server');
    }

    if (!response.auth_user) {
      throw this.createError('INVALID_RESPONSE', 'No user data received from server');
    }


    return response;
  }

  /**
   * Register new user account
   */
  async register(data: RegisterRequest): Promise<RegistrationResult> {
    const response = await this.apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    // Return server response with fallback defaults if server doesn't provide them
    return {
      message: response.message || 'Registration successful. Please check your email for verification.',
      requiresVerification: response.requiresVerification ?? true,
      ...response,
    };
  }

  /**
   * Verify email with verification code
   */
  async verifyEmail(data: VerifyEmailRequest): Promise<{ verified: boolean }> {
    await this.apiRequest('/auth/check-verification-code', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    return { verified: true };
  }

  /**
   * Send forgot password email
   */
  async forgotPassword(data: ForgotPasswordRequest): Promise<{ message: string }> {
    await this.apiRequest('/auth/send-forgot-password', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    return { message: 'Password reset email sent. Please check your inbox.' };
  }

  /**
   * Reset password with token
   */
  async resetPassword(data: ResetPasswordRequest): Promise<{ message: string }> {
    await this.apiRequest('/auth/process-password-reset', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    return { message: 'Password reset successfully. You can now sign in with your new password.' };
  }

  /**
   * Fetch current user data from /me endpoint
   */
  async getCurrentUser(): Promise<User> {
    return this.apiRequest<User>('/users/me', {
      method: 'GET',
    });
  }

  /**
   * Refresh authentication token
   */
  async refreshToken(): Promise<AuthResponse> {
    return this.apiRequest<AuthResponse>('/auth/refresh', {
      method: 'POST',
    });
  }

  /**
   * Exchange OAuth authorization code for token
   */
  async exchangeOAuthCode(code: string, codeVerifier: string, redirectUri: string): Promise<{ token: string }> {
    return this.apiRequest<{ token: string }>('/auth/exchange', {
      method: 'POST',
      body: JSON.stringify({
        code,
        code_verifier: codeVerifier,
        redirect_uri: redirectUri,
      })
    });
  }

  /**
   * Check if email exists in the system
   */
  async checkEmailExists(email: string): Promise<{ exists: boolean; verified: boolean }> {
    try {
      return await this.apiRequest(`/auth/check-email?email=${encodeURIComponent(email)}`, {
        method: 'GET',
      });
    } catch (error) {
      // If endpoint doesn't exist, assume email doesn't exist
      return { exists: false, verified: false };
    }
  }

  /**
   * Sign out (optional server-side logout)
   */
  async logout(): Promise<void> {
    try {
      await this.apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // Ignore logout endpoint errors - local logout is sufficient
    }
  }

  /**
   * Generic API request method with error handling and security
   */
  private async apiRequest<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.apiUrl}${endpoint}`;
    const token = await this.getToken();

    let headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> || {}),
    };

    // Add security headers
    headers = this.tokenStorage.createHeaders(headers);

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      this.debug(`API Request: ${options.method || 'GET'} ${endpoint}`, {
        headers: headers.Authorization ? { ...headers, Authorization: 'Bearer [REDACTED]' } : headers,
        body: options.body ? JSON.parse(options.body as string) : undefined
      });
      
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        // Parse error response body to extract API message
        let errorData: any = {};
        try {
          errorData = await response.json();
        } catch {
          // Response is not JSON
        }

        // Create error object with response context for AuthErrorHandler
        const errorResponse = {
          response: {
            status: response.status,
            statusText: response.statusText,
            data: errorData
          }
        };

        throw AuthErrorHandler.parseApiError(errorResponse);
      }

      try {
        const data = await response.json();
        this.debug(`API Response: ${endpoint}`, data);
        return data;
      } catch {
        // Empty response body
        this.debug(`API Response: ${endpoint} - Empty response`);
        return {} as T;
      }
    } catch (error) {
      this.debug(`API Error: ${endpoint}`, error);
      
      // If error is already an OneAuthError, re-throw it
      if (error && typeof error === 'object' && (error as OneAuthError).type) {
        throw error;
      }
      
      // Otherwise, create a network error
      throw AuthErrorHandler.createNetworkError((error as Error)?.message);
    }
  }

  /**
   * Check API health/connectivity
   */
  async healthCheck(): Promise<{ status: string; version?: string }> {
    try {
      return await this.apiRequest('/health', { method: 'GET' });
    } catch {
      return { status: 'unavailable' };
    }
  }

  /**
   * Get API configuration/features
   */
  async getConfig(): Promise<{ features: string[]; providers: string[] }> {
    try {
      return await this.apiRequest('/auth/config', { method: 'GET' });
    } catch {
      return { features: [], providers: [] };
    }
  }

  /**
   * Make a request to the API (for testing)
   */
  async makeRequest<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
    return this.apiRequest<T>(endpoint, options);
  }
}