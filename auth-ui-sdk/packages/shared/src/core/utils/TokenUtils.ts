/**
 * Token Utilities for JWT/JWE handling
 * Reusable utilities for token parsing and validation
 */

import { User, TokenPayload } from '../types.js';

export class TokenUtils {
  /**
   * Detect if token is JWE (encrypted) by checking header
   * JWE tokens have 5 parts separated by dots and header contains "enc" field
   */
  static isJWE(token: string): boolean {
    try {
      const parts = token.split('.');
      if (parts.length !== 5) return false; // JWE has 5 parts, JWT has 3
      
      const header = JSON.parse(this.base64UrlDecode(parts[0]));
      return header.enc !== undefined; // JWE header contains "enc" field
    } catch {
      return false;
    }
  }

  /**
   * Parse JWT token to extract user data
   * Returns null if token is invalid or cannot be parsed
   */
  static parseJWT(token: string): User | null {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return null; // JWT must have 3 parts

      const payload = JSON.parse(this.base64UrlDecode(parts[1])) as TokenPayload;
      
      return {
        ...payload,
        id: payload.sub || payload.id || payload.userId,
      };
    } catch {
      return null;
    }
  }

  /**
   * Check if JWT token is expired
   */
  static isTokenExpired(user: User): boolean {
    // Check for tokenExpiryDate from backend first (ISO string)
    if (user.tokenExpiryDate) {
      return Date.now() >= new Date(user.tokenExpiryDate).getTime();
    }
    
    // Check for standard JWT exp field (Unix timestamp in seconds)
    if (user.exp) {
      return Date.now() >= user.exp * 1000;
    }
    
    // Check for expiresAt field (could be ISO string or milliseconds timestamp)
    if (user.expiresAt) {
      const expiresAtMs = typeof user.expiresAt === 'string' 
        ? new Date(user.expiresAt).getTime()
        : user.expiresAt;
      return Date.now() >= expiresAtMs;
    }
    
    // No expiration means token doesn't expire
    return false;
  }

  /**
   * Base64URL decode (RFC 4648 Section 5)
   * Used for JWT header and payload decoding
   */
  static base64UrlDecode(str: string): string {
    // Add padding if needed
    const padded = str + '='.repeat((4 - (str.length % 4)) % 4);
    // Convert base64url to base64
    const base64 = padded.replace(/-/g, '+').replace(/_/g, '/');
    // Decode
    return atob(base64);
  }

  /**
   * Base64URL encode (RFC 4648 Section 5)
   * Used for generating WebAuth challenges and state parameters
   */
  static base64UrlEncode(str: string): string {
    // Encode to base64 then convert to base64url
    return btoa(str)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');
  }

  /**
   * Generate random string for state parameters, nonces, etc.
   * Returns Base64 URL-encoded string to match backend format
   */
  static generateRandomString(length: number = 32): string {
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    return btoa(String.fromCharCode(...array))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');
  }

  /**
   * Validate JWT structure without parsing payload
   */
  static isValidJWTStructure(token: string): boolean {
    const parts = token.split('.');
    return parts.length === 3 && parts.every(part => part.length > 0);
  }

  /**
   * Extract token expiration time in milliseconds
   */
  static getTokenExpiration(user: User): number | null {
    // Check for tokenExpiryDate from backend first (ISO string)
    if (user.tokenExpiryDate) {
      return new Date(user.tokenExpiryDate).getTime();
    }
    
    // Check for standard JWT exp field (Unix timestamp in seconds)
    if (user.exp) {
      return user.exp * 1000;
    }
    
    // Check for expiresAt field (could be ISO string or milliseconds timestamp)
    if (user.expiresAt) {
      return typeof user.expiresAt === 'string' 
        ? new Date(user.expiresAt).getTime()
        : user.expiresAt;
    }
    
    return null;
  }

  /**
   * Calculate time until token expires
   */
  static getTimeUntilExpiration(user: User): number {
    const expiration = this.getTokenExpiration(user);
    return expiration ? Math.max(0, expiration - Date.now()) : Infinity;
  }

  /**
   * PKCE (Proof Key for Code Exchange) Utilities
   * Used for secure OAuth2 authorization code flow
   */

  /**
   * Generate PKCE code verifier (RFC 7636)
   * Returns a cryptographically random string using unreserved characters
   */
  static generateCodeVerifier(length: number = 128): string {
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
    return Array.from(array, byte => chars[byte % chars.length]).join('');
  }

  /**
   * Generate PKCE code challenge from verifier (RFC 7636)
   * Uses SHA256 hash and base64url encoding
   */
  static async generateCodeChallenge(verifier: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(verifier);
    const digest = await crypto.subtle.digest('SHA-256', data);
    const base64String = btoa(String.fromCharCode(...new Uint8Array(digest)));
    return base64String.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  }

  /**
   * Generate PKCE parameter pair
   * Returns both code verifier and challenge for OAuth2 flow
   */
  static async generatePKCEPair(): Promise<{ verifier: string; challenge: string }> {
    const verifier = this.generateCodeVerifier();
    const challenge = await this.generateCodeChallenge(verifier);
    return { verifier, challenge };
  }

  /**
   * Get detailed token expiration information for debugging
   */
  static getTokenExpirationInfo(user: User): {
    isExpired: boolean;
    expiresAt: string | null;
    humanReadable: string;
  } {
    const expirationMs = this.getTokenExpiration(user);
    const isExpired = this.isTokenExpired(user);
    
    let humanReadable: string;
    if (!user.tokenExpiryDate && !user.exp && !user.expiresAt) {
      humanReadable = 'No expiration';
    } else if (isExpired) {
      humanReadable = 'Expired';
    } else {
      const timeUntilExpiration = this.getTimeUntilExpiration(user);
      const minutes = Math.floor(timeUntilExpiration / (60 * 1000));
      humanReadable = `${minutes} minutes remaining`;
    }
    
    return {
      isExpired,
      expiresAt: expirationMs ? new Date(expirationMs).toISOString() : null,
      humanReadable
    };
  }
}