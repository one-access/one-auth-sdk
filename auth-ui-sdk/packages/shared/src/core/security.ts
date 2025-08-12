/**
 * Token storage utilities for OneAuth SDK
 * Provides simple token obfuscation for localStorage
 * 
 * IMPORTANT: This provides NO REAL SECURITY. Any JavaScript on the same domain
 * can access these tokens. This is only obfuscation to prevent casual inspection.
 * Real security must be implemented server-side.
 */

/**
 * Simple token obfuscation utilities for browser storage
 * 
 * WARNING: This is NOT encryption and provides NO security against:
 * - XSS attacks
 * - Malicious scripts on the same domain
 * - Developer tools inspection
 * 
 * This only prevents casual inspection of tokens in localStorage.
 */
export class TokenStorage {
  private static readonly OBFUSCATION_PREFIX = 'oa_';

  /**
   * Encode token for storage (simple base64 obfuscation)
   * This is NOT encryption - it's just obfuscation to prevent casual inspection
   */
  static encodeToken(token: string): string {
    if (!token) return token;
    
    try {
      // Simple base64 encoding with prefix
      const encoded = btoa(token);
      return this.OBFUSCATION_PREFIX + encoded;
    } catch (error) {
      console.warn('Token encoding failed, storing in plain text:', error);
      return token;
    }
  }

  /**
   * Decode token from storage
   */
  static decodeToken(encodedToken: string): string {
    if (!encodedToken) return encodedToken;
    
    try {
      // Check if token is obfuscated
      if (encodedToken.startsWith(this.OBFUSCATION_PREFIX)) {
        const encoded = encodedToken.slice(this.OBFUSCATION_PREFIX.length);
        return atob(encoded);
      }
      
      // Return as-is if not obfuscated (backward compatibility)
      return encodedToken;
    } catch (error) {
      console.warn('Token decoding failed:', error);
      throw new Error('Invalid or corrupted token');
    }
  }
}


/**
 * Token storage configuration
 */
export interface TokenStorageConfig {
  /** Enable simple token obfuscation in browser storage (NOT encryption) */
  obfuscateTokens?: boolean;
}

/**
 * Token storage manager - handles token encoding/decoding for localStorage
 * 
 * IMPORTANT: This class does NOT provide security. It only provides:
 * - Simple obfuscation to prevent casual inspection
 * - Basic HTTP headers for API requests
 * 
 * Real security must be implemented server-side.
 */
export class TokenStorageManager {
  private config: Required<TokenStorageConfig>;

  constructor(config: TokenStorageConfig = {}) {
    this.config = {
      obfuscateTokens: config.obfuscateTokens ?? true,
    };
  }

  /**
   * Prepare token for storage (simple obfuscation, NOT encryption)
   */
  prepareTokenForStorage(token: string): string {
    if (this.config.obfuscateTokens) {
      return TokenStorage.encodeToken(token);
    }
    return token;
  }

  /**
   * Retrieve token from storage
   */
  retrieveTokenFromStorage(storedToken: string): string {
    if (this.config.obfuscateTokens) {
      return TokenStorage.decodeToken(storedToken);
    }
    return storedToken;
  }

  /**
   * Create basic headers for API requests
   */
  createHeaders(baseHeaders: Record<string, string> = {}): Record<string, string> {
    return {
      ...baseHeaders,
      'X-Requested-With': 'XMLHttpRequest',
    };
  }

  /**
   * Clean up resources (placeholder for future cleanup needs)
   */
  cleanup(): void {
    // Currently no cleanup needed for simple obfuscation
  }
}