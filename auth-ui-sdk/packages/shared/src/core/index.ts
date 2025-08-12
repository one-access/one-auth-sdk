/**
 * Core authentication components and utilities
 * Tree-shakeable exports for smaller bundle sizes
 */

// Main client
export { OneAuthClient } from './OneAuthClient.js';

// Legacy client removed - use OneAuthClient from OneAuthClient.js instead

// Core types
export type * from './types.js';

// Storage adapters
export {
  MemoryStorageAdapter,
  LocalStorageAdapter,
  SessionStorageAdapter,
  CookieStorageAdapter,
  createStorageAdapter,
} from './storage.js';

// Event system
export { AuthEventEmitter } from './events.js';

// Error handling
export {
  AuthErrorHandler,
  createAuthError,
  getErrorMessage,
} from './errors.js';

// Token utilities
export { TokenUtils } from './utils/TokenUtils.js';

// Token storage utilities
export {
  TokenStorageManager,
  TokenStorage,
} from './security.js';