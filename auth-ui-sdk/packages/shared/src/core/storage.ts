/**
 * Storage Adapters for Token Persistence
 * Provides abstraction for different storage mechanisms
 */

import { StorageAdapter } from './types.js';

/**
 * Memory storage adapter (not persistent)
 * Useful for testing or server-side rendering
 */
export class MemoryStorageAdapter implements StorageAdapter {
  private store = new Map<string, string>();

  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }
}

/**
 * LocalStorage adapter for persistent browser storage
 * Falls back to memory storage if localStorage is not available
 */
export class LocalStorageAdapter implements StorageAdapter {
  private fallback: MemoryStorageAdapter | null = null;

  private isAvailable(): boolean {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return false;
      }
      const testKey = '__oneauth_storage_test__';
      window.localStorage.setItem(testKey, 'test');
      window.localStorage.removeItem(testKey);
      return true;
    } catch {
      return false;
    }
  }

  private getFallback(): MemoryStorageAdapter {
    if (!this.fallback) {
      this.fallback = new MemoryStorageAdapter();
    }
    return this.fallback;
  }

  getItem(key: string): string | null {
    if (!this.isAvailable()) {
      return this.getFallback().getItem(key);
    }
    try {
      return window.localStorage.getItem(key);
    } catch {
      return this.getFallback().getItem(key);
    }
  }

  setItem(key: string, value: string): void {
    if (!this.isAvailable()) {
      this.getFallback().setItem(key, value);
      return;
    }
    try {
      window.localStorage.setItem(key, value);
    } catch {
      this.getFallback().setItem(key, value);
    }
  }

  removeItem(key: string): void {
    if (!this.isAvailable()) {
      this.getFallback().removeItem(key);
      return;
    }
    try {
      window.localStorage.removeItem(key);
    } catch {
      this.getFallback().removeItem(key);
    }
  }

  clear(): void {
    if (!this.isAvailable()) {
      this.getFallback().clear();
      return;
    }
    try {
      window.localStorage.clear();
    } catch {
      this.getFallback().clear();
    }
  }
}

/**
 * SessionStorage adapter for session-based browser storage
 * Falls back to memory storage if sessionStorage is not available
 */
export class SessionStorageAdapter implements StorageAdapter {
  private fallback: MemoryStorageAdapter | null = null;

  private isAvailable(): boolean {
    try {
      if (typeof window === 'undefined' || !window.sessionStorage) {
        return false;
      }
      const testKey = '__oneauth_session_test__';
      window.sessionStorage.setItem(testKey, 'test');
      window.sessionStorage.removeItem(testKey);
      return true;
    } catch {
      return false;
    }
  }

  private getFallback(): MemoryStorageAdapter {
    if (!this.fallback) {
      this.fallback = new MemoryStorageAdapter();
    }
    return this.fallback;
  }

  getItem(key: string): string | null {
    if (!this.isAvailable()) {
      return this.getFallback().getItem(key);
    }
    try {
      return window.sessionStorage.getItem(key);
    } catch {
      return this.getFallback().getItem(key);
    }
  }

  setItem(key: string, value: string): void {
    if (!this.isAvailable()) {
      this.getFallback().setItem(key, value);
      return;
    }
    try {
      window.sessionStorage.setItem(key, value);
    } catch {
      this.getFallback().setItem(key, value);
    }
  }

  removeItem(key: string): void {
    if (!this.isAvailable()) {
      this.getFallback().removeItem(key);
      return;
    }
    try {
      window.sessionStorage.removeItem(key);
    } catch {
      this.getFallback().removeItem(key);
    }
  }

  clear(): void {
    if (!this.isAvailable()) {
      this.getFallback().clear();
      return;
    }
    try {
      window.sessionStorage.clear();
    } catch {
      this.getFallback().clear();
    }
  }
}

/**
 * Cookie storage adapter for server-side compatibility
 * Useful for Next.js SSR scenarios
 */
export class CookieStorageAdapter implements StorageAdapter {
  private options: {
    secure?: boolean;
    sameSite?: 'strict' | 'lax' | 'none';
    domain?: string;
    path?: string;
    maxAge?: number;
  };

  constructor(options: CookieStorageAdapter['options'] = {}) {
    this.options = {
      secure: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 1 week
      ...options,
    };
  }

  getItem(key: string): string | null {
    if (typeof document === 'undefined') {
      return null;
    }
    
    const name = encodeURIComponent(key) + '=';
    const cookies = document.cookie.split(';');
    
    for (let cookie of cookies) {
      cookie = cookie.trim();
      if (cookie.indexOf(name) === 0) {
        return decodeURIComponent(cookie.substring(name.length));
      }
    }
    
    return null;
  }

  setItem(key: string, value: string): void {
    if (typeof document === 'undefined') {
      return;
    }

    const encodedKey = encodeURIComponent(key);
    const encodedValue = encodeURIComponent(value);
    
    let cookieString = `${encodedKey}=${encodedValue}`;
    
    if (this.options.maxAge) {
      const expires = new Date(Date.now() + this.options.maxAge * 1000);
      cookieString += `; expires=${expires.toUTCString()}`;
    }
    
    if (this.options.path) {
      cookieString += `; path=${this.options.path}`;
    }
    
    if (this.options.domain) {
      cookieString += `; domain=${this.options.domain}`;
    }
    
    if (this.options.secure) {
      cookieString += '; secure';
    }
    
    if (this.options.sameSite) {
      cookieString += `; samesite=${this.options.sameSite}`;
    }
    
    document.cookie = cookieString;
  }

  removeItem(key: string): void {
    if (typeof document === 'undefined') {
      return;
    }

    const encodedKey = encodeURIComponent(key);
    let cookieString = `${encodedKey}=; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
    
    if (this.options.path) {
      cookieString += `; path=${this.options.path}`;
    }
    
    if (this.options.domain) {
      cookieString += `; domain=${this.options.domain}`;
    }
    
    document.cookie = cookieString;
  }

  clear(): void {
    // Note: Cannot clear all cookies due to browser security
    // This would need to be implemented per-application
    console.warn('CookieStorageAdapter.clear() not implemented for security reasons');
  }
}

/**
 * Factory function to create storage adapters
 */
export function createStorageAdapter(type: 'localStorage' | 'sessionStorage' | 'memory' | 'cookie' = 'localStorage'): StorageAdapter {
  switch (type) {
    case 'localStorage':
      return new LocalStorageAdapter();
    case 'sessionStorage':
      return new SessionStorageAdapter();
    case 'memory':
      return new MemoryStorageAdapter();
    case 'cookie':
      return new CookieStorageAdapter();
    default:
      return new LocalStorageAdapter();
  }
}