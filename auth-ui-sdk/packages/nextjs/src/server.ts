/**
 * OneAuth Next.js Server-Side Entry Point
 * For App Router server components and API routes only
 * Import from '@oneauth/nextjs/server' to avoid client bundle issues
 */

// ==================== SERVER-SIDE UTILITIES ====================
// Server-side authentication for App Router and API routes

export {
  getServerAuth,
  requireServerAuth,
  isServerAuthenticated,
  getServerUser,
  createServerFetch,
  verifyTokenWithServer,
  createAuthenticatedRoute,
  withServerAuth,
} from './server/index.js';

// ==================== API HANDLERS ====================
// Ready-to-use API route handlers

export {
  createCallbackHandler,
  createLogoutHandler,
  createUserHandler,
  createRefreshHandler,
  createAuthHandler,
} from './server/api-handlers.js';

// ==================== SERVER-SIDE TYPES ====================
// Types for server-side authentication

export type {
  ServerAuthConfig,
  ServerAuthUser,
  ServerAuthResult,
  ApiHandlerConfig,
} from './types/index.js';