/**
 * Token Storage Test Suite
 * Tests simple token obfuscation (NOT encryption) functionality
 */

import { describe, it, expect } from 'vitest';
import {
  TokenStorage,
  TokenStorageManager,
} from '../core/security.js';

describe('TokenStorage', () => {
  describe('Token Obfuscation', () => {
    it('should encode tokens for storage', () => {
      const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test.token';
      const encoded = TokenStorage.encodeToken(token);
      
      expect(encoded).not.toBe(token);
      expect(encoded).toMatch(/^oa_/); // Should have obfuscation prefix
      expect(encoded.length).toBeGreaterThan(token.length);
    });

    it('should decode tokens from storage', () => {
      const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test.token';
      const encoded = TokenStorage.encodeToken(token);
      const decoded = TokenStorage.decodeToken(encoded);
      
      expect(decoded).toBe(token);
    });

    it('should handle non-obfuscated tokens (backward compatibility)', () => {
      const plainToken = 'plain-token-without-obfuscation';
      const result = TokenStorage.decodeToken(plainToken);
      
      expect(result).toBe(plainToken);
    });

    it('should handle empty/null tokens gracefully', () => {
      expect(TokenStorage.encodeToken('')).toBe('');
      expect(TokenStorage.decodeToken('')).toBe('');
    });

    it('should not fail with various token formats', () => {
      // Just make sure the method doesn't crash with various inputs
      expect(() => TokenStorage.decodeToken('oa_dmFsaWQtYmFzZTY0')).not.toThrow();
      expect(() => TokenStorage.decodeToken('regular-token')).not.toThrow();
    });
  });
});

describe('TokenStorageManager', () => {
  describe('Configuration', () => {
    it('should use obfuscation by default', () => {
      const manager = new TokenStorageManager();
      const token = 'test-token';
      
      const prepared = manager.prepareTokenForStorage(token);
      expect(prepared).not.toBe(token);
      expect(prepared).toMatch(/^oa_/);
    });

    it('should allow disabling obfuscation', () => {
      const manager = new TokenStorageManager({ obfuscateTokens: false });
      const token = 'test-token';
      
      const prepared = manager.prepareTokenForStorage(token);
      expect(prepared).toBe(token);
    });
  });

  describe('Token Storage Operations', () => {
    it('should prepare and retrieve tokens correctly with obfuscation', () => {
      const manager = new TokenStorageManager({ obfuscateTokens: true });
      const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test.token';
      
      const prepared = manager.prepareTokenForStorage(token);
      const retrieved = manager.retrieveTokenFromStorage(prepared);
      
      expect(retrieved).toBe(token);
      expect(prepared).not.toBe(token);
    });

    it('should prepare and retrieve tokens correctly without obfuscation', () => {
      const manager = new TokenStorageManager({ obfuscateTokens: false });
      const token = 'test-token';
      
      const prepared = manager.prepareTokenForStorage(token);
      const retrieved = manager.retrieveTokenFromStorage(prepared);
      
      expect(retrieved).toBe(token);
      expect(prepared).toBe(token);
    });
  });

  describe('HTTP Headers', () => {
    it('should create basic headers', () => {
      const manager = new TokenStorageManager();
      const headers = manager.createHeaders();
      
      expect(headers).toEqual({
        'X-Requested-With': 'XMLHttpRequest'
      });
    });

    it('should merge with existing headers', () => {
      const manager = new TokenStorageManager();
      const existingHeaders = { 'Content-Type': 'application/json' };
      const headers = manager.createHeaders(existingHeaders);
      
      expect(headers).toEqual({
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest'
      });
    });
  });

  describe('Cleanup', () => {
    it('should cleanup without errors', () => {
      const manager = new TokenStorageManager();
      expect(() => manager.cleanup()).not.toThrow();
    });
  });
});