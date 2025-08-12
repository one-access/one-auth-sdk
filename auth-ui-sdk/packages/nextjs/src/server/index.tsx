/**
 * Next.js Server-Side Authentication Utilities
 * For App Router server components and API routes
 */

import React from 'react';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import type { ServerAuthConfig, ServerAuthUser, ServerAuthResult } from '../types/index.js';

/**
 * Get authentication state on the server
 * Use in App Router server components and API routes
 */
export async function getServerAuth(config?: ServerAuthConfig): Promise<ServerAuthResult> {
  const cookieName = config?.cookieSettings?.path || 'oneauth-token';
  
  try {
    // Try to get token from cookies first
    const cookieStore = await cookies();
    let token = cookieStore.get(cookieName)?.value;

    // If no cookie token, try Authorization header
    if (!token) {
      const headersList = await headers();
      const authHeader = headersList.get('authorization');
      if (authHeader?.startsWith('Bearer ')) {
        token = authHeader.substring(7);
      }
    }

    if (!token) {
      return {
        user: null,
        isAuthenticated: false,
        token: undefined,
      };
    }

    // Parse JWT token
    const user = parseJWT(token);
    if (!user) {
      return {
        user: null,
        isAuthenticated: false,
        token: undefined,
      };
    }

    // Check if token is expired
    if (user.exp && Date.now() >= user.exp * 1000) {
      return {
        user: null,
        isAuthenticated: false,
        token: undefined,
      };
    }

    return {
      user,
      isAuthenticated: true,
      token,
    };
  } catch (error) {
    console.error('Error getting server auth:', error);
    return {
      user: null,
      isAuthenticated: false,
      token: undefined,
    };
  }
}

/**
 * Require authentication on the server
 * Automatically redirects to login if not authenticated
 */
export async function requireServerAuth(config?: ServerAuthConfig): Promise<{
  user: ServerAuthUser;
  token: string;
}> {
  const authResult = await getServerAuth(config);
  
  if (!authResult.isAuthenticated || !authResult.user) {
    const loginPath = '/login';
    redirect(loginPath);
  }

  return {
    user: authResult.user,
    token: authResult.token!,
  };
}

/**
 * Check if user is authenticated on the server
 * Returns boolean without redirecting
 */
export async function isServerAuthenticated(config?: ServerAuthConfig): Promise<boolean> {
  const authResult = await getServerAuth(config);
  return authResult.isAuthenticated;
}

/**
 * Get user from server without authentication requirement
 * Returns null if not authenticated
 */
export async function getServerUser(config?: ServerAuthConfig): Promise<ServerAuthUser | null> {
  const authResult = await getServerAuth(config);
  return authResult.user;
}

/**
 * Create authenticated fetch for API calls from server
 */
export async function createServerFetch(config: ServerAuthConfig) {
  const authResult = await getServerAuth(config);
  
  return async function authenticatedFetch(
    input: RequestInfo | URL,
    init?: RequestInit
  ): Promise<Response> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...init?.headers,
    };

    if (authResult.token) {
      (headers as Record<string, string>).Authorization = `Bearer ${authResult.token}`;
    }

    return fetch(input, {
      ...init,
      headers,
    });
  };
}

/**
 * Verify token with server
 */
export async function verifyTokenWithServer(
  token: string,
  config: ServerAuthConfig
): Promise<{ valid: boolean; user?: ServerAuthUser }> {
  try {
    const response = await fetch(`${config.apiUrl}/auth/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      return { valid: false };
    }

    const data = await response.json();
    return {
      valid: true,
      user: data.user,
    };
  } catch (error) {
    console.error('Token verification failed:', error);
    return { valid: false };
  }
}

/**
 * Create API route handler with authentication
 */
export function createAuthenticatedRoute<T = any>(
  handler: (request: Request, context: { user: ServerAuthUser; token: string }) => Promise<Response>,
  config?: ServerAuthConfig
) {
  return async function authenticatedHandler(request: Request): Promise<Response> {
    try {
      const authResult = await getServerAuthFromRequest(request, config);
      
      if (!authResult.isAuthenticated || !authResult.user) {
        return new Response(
          JSON.stringify({ error: 'Unauthorized' }),
          {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }

      return handler(request, {
        user: authResult.user,
        token: authResult.token!,
      });
    } catch (error) {
      console.error('API route error:', error);
      return new Response(
        JSON.stringify({ error: 'Internal Server Error' }),
        {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }
  };
}

/**
 * Get auth from raw Request object (for API routes)
 */
async function getServerAuthFromRequest(
  request: Request,
  config?: ServerAuthConfig
): Promise<ServerAuthResult> {
  const cookieName = config?.cookieSettings?.path || 'oneauth-token';
  
  try {
    // Try Authorization header first
    const authHeader = request.headers.get('authorization');
    let token: string | null = null;

    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else {
      // Try to extract from cookies
      const cookieHeader = request.headers.get('cookie');
      if (cookieHeader) {
        const cookies = parseCookies(cookieHeader);
        token = cookies[cookieName] || null;
      }
    }

    if (!token) {
      return {
        user: null,
        isAuthenticated: false,
        token: undefined,
      };
    }

    const user = parseJWT(token);
    if (!user || (user.exp && Date.now() >= user.exp * 1000)) {
      return {
        user: null,
        isAuthenticated: false,
        token: undefined,
      };
    }

    return {
      user,
      isAuthenticated: true,
      token,
    };
  } catch (error) {
    return {
      user: null,
      isAuthenticated: false,
      token: undefined,
    };
  }
}

/**
 * Parse cookies from header string
 */
function parseCookies(cookieHeader: string): Record<string, string> {
  const cookies: Record<string, string> = {};
  
  cookieHeader.split(';').forEach(cookie => {
    const [name, ...rest] = cookie.trim().split('=');
    if (name && rest.length > 0) {
      cookies[name] = rest.join('=');
    }
  });
  
  return cookies;
}

/**
 * Parse JWT token (basic parsing without verification)
 */
function parseJWT(token: string): ServerAuthUser | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const payload = JSON.parse(
      Buffer.from(parts[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString()
    );

    return {
      id: payload.sub || payload.id,
      email: payload.email,
      name: payload.name,
      avatar: payload.picture,
      metadata: {
        emailVerified: payload.emailVerified,
        provider: payload.provider,
        roles: payload.roles,
        exp: payload.exp,
        iat: payload.iat,
        ...payload,
      },
    };
  } catch (error) {
    return null;
  }
}

/**
 * Higher-order component for server components that require auth
 */
export function withServerAuth<P extends Record<string, any>>(
  Component: React.ComponentType<P & { user: ServerAuthUser }>,
  config?: ServerAuthConfig
) {
  return async function AuthenticatedServerComponent(props: P) {
    const { user } = await requireServerAuth(config);
    
    return <Component {...props} user={user} />;
  };
}