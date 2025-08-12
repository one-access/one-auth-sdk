/**
 * Next.js API Route Handlers for OneAuth
 * Ready-to-use handlers for authentication endpoints
 */

import { NextRequest, NextResponse } from 'next/server';
import type { ApiHandlerConfig, ServerAuthUser } from '../types/index.js';

/**
 * Create OAuth callback handler
 * Use in app/api/auth/callback/route.ts
 */
export function createCallbackHandler(config: ApiHandlerConfig) {
  return async function callbackHandler(request: NextRequest): Promise<NextResponse> {
    try {
      const { searchParams } = request.nextUrl;
      const token = searchParams.get('token');
      const error = searchParams.get('error');
      const errorDescription = searchParams.get('error_description');
      const originalUri = searchParams.get('original_request_uri');

      const baseUrl = request.nextUrl.origin;
      const cookieConfig = {
        name: 'oneauth-token',
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax' as const,
        maxAge: 60 * 60 * 24 * 7, // 1 week
        ...config.cookieSettings,
      };

      if (error) {
        // Handle OAuth error
        const errorUrl = new URL('/login', baseUrl);
        errorUrl.searchParams.set('error', error);
        if (errorDescription) {
          errorUrl.searchParams.set('error_description', errorDescription);
        }
        
        return NextResponse.redirect(errorUrl);
      }

      if (!token) {
        // No token received
        const errorUrl = new URL('/login', baseUrl);
        errorUrl.searchParams.set('error', 'no_token');
        
        return NextResponse.redirect(errorUrl);
      }

      // Validate token by attempting to parse it
      if (!isValidJWT(token)) {
        const errorUrl = new URL('/login', baseUrl);
        errorUrl.searchParams.set('error', 'invalid_token');
        
        return NextResponse.redirect(errorUrl);
      }

      // Create success response
      const successUrl = new URL(
        originalUri || '/',
        baseUrl
      );
      
      const response = NextResponse.redirect(successUrl);

      // Set secure cookie
      const cookieValue = [
        `${cookieConfig.name}=${token}`,
        `Path=/`,
        `Max-Age=${cookieConfig.maxAge}`,
        `SameSite=${cookieConfig.sameSite}`,
      ];

      if (cookieConfig.secure) {
        cookieValue.push('Secure');
      }

      if (cookieConfig.domain) {
        cookieValue.push(`Domain=${cookieConfig.domain}`);
      }

      response.headers.set('Set-Cookie', cookieValue.join('; '));

      return response;
    } catch (error) {
      console.error('OAuth callback error:', error);
      
      const errorUrl = new URL('/login', request.nextUrl.origin);
      errorUrl.searchParams.set('error', 'callback_error');
      
      return NextResponse.redirect(errorUrl);
    }
  };
}

/**
 * Create logout handler
 * Use in app/api/auth/logout/route.ts
 */
export function createLogoutHandler(config?: ApiHandlerConfig) {
  return async function logoutHandler(request: NextRequest): Promise<NextResponse> {
    try {
      const cookieConfig = {
        name: 'oneauth-token',
        ...config?.cookieSettings,
      };

      // Optionally call logout endpoint on server
      if (config?.apiUrl) {
        try {
          const token = request.cookies.get(cookieConfig.name)?.value;
          if (token) {
            await fetch(`${config.apiUrl}/auth/logout`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
            });
          }
        } catch (error) {
          // Ignore server logout errors
          console.warn('Server logout failed:', error);
        }
      }

      // Create response
      const response = NextResponse.json({ success: true });

      // Clear auth cookie
      response.headers.set(
        'Set-Cookie',
        `${cookieConfig.name}=; Path=/; Max-Age=0; SameSite=lax`
      );

      return response;
    } catch (error) {
      console.error('Logout error:', error);
      
      return NextResponse.json(
        { error: 'Logout failed' },
        { status: 500 }
      );
    }
  };
}

/**
 * Create user info handler
 * Use in app/api/auth/user/route.ts
 */
export function createUserHandler(config: ApiHandlerConfig) {
  return async function userHandler(request: NextRequest): Promise<NextResponse> {
    try {
      const cookieConfig = {
        name: 'oneauth-token',
        ...config.cookieSettings,
      };

      // Get token from cookie or Authorization header
      let token = request.cookies.get(cookieConfig.name)?.value;
      
      if (!token) {
        const authHeader = request.headers.get('authorization');
        if (authHeader?.startsWith('Bearer ')) {
          token = authHeader.substring(7);
        }
      }

      if (!token) {
        return NextResponse.json(
          { error: 'No token provided' },
          { status: 401 }
        );
      }

      // Parse user from JWT
      const user = parseJWT(token);
      if (!user) {
        return NextResponse.json(
          { error: 'Invalid token' },
          { status: 401 }
        );
      }

      // Check if token is expired
      if (user.metadata?.exp && Date.now() >= user.metadata.exp * 1000) {
        return NextResponse.json(
          { error: 'Token expired' },
          { status: 401 }
        );
      }

      return NextResponse.json({ user });
    } catch (error) {
      console.error('User handler error:', error);
      
      return NextResponse.json(
        { error: 'Failed to get user' },
        { status: 500 }
      );
    }
  };
}

/**
 * Create refresh token handler
 * Use in app/api/auth/refresh/route.ts
 */
export function createRefreshHandler(config: ApiHandlerConfig) {
  return async function refreshHandler(request: NextRequest): Promise<NextResponse> {
    try {
      const cookieConfig = {
        name: 'oneauth-token',
        ...config.cookieSettings,
      };

      const token = request.cookies.get(cookieConfig.name)?.value;
      
      if (!token) {
        return NextResponse.json(
          { error: 'No token provided' },
          { status: 401 }
        );
      }

      // Call refresh endpoint on server
      const response = await fetch(`${config.apiUrl}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        return NextResponse.json(
          { error: 'Token refresh failed' },
          { status: 401 }
        );
      }

      const data = await response.json();
      
      if (!data.token) {
        return NextResponse.json(
          { error: 'No new token received' },
          { status: 500 }
        );
      }

      // Create response with new token
      const result = NextResponse.json({
        token: data.token,
        user: data.user,
      });

      // Update cookie with new token
      const cookieValue = [
        `${cookieConfig.name}=${data.token}`,
        `Path=/`,
        `Max-Age=${cookieConfig.maxAge || 60 * 60 * 24 * 7}`,
        `SameSite=lax`,
      ];

      if (process.env.NODE_ENV === 'production') {
        cookieValue.push('Secure');
      }

      result.headers.set('Set-Cookie', cookieValue.join('; '));

      return result;
    } catch (error) {
      console.error('Refresh handler error:', error);
      
      return NextResponse.json(
        { error: 'Token refresh failed' },
        { status: 500 }
      );
    }
  };
}

/**
 * Create a complete auth handler (all-in-one)
 * Use in app/api/auth/[...oneauth]/route.ts
 */
export function createAuthHandler(config: ApiHandlerConfig) {
  const callbackHandler = createCallbackHandler(config);
  const logoutHandler = createLogoutHandler(config);
  const userHandler = createUserHandler(config);
  const refreshHandler = createRefreshHandler(config);

  return async function authHandler(
    request: NextRequest,
    { params }: { params: { oneauth: string[] } }
  ): Promise<NextResponse> {
    const [action] = params.oneauth;

    try {
      switch (action) {
        case 'callback':
          return callbackHandler(request);
        
        case 'logout':
          if (request.method !== 'POST') {
            return NextResponse.json(
              { error: 'Method not allowed' },
              { status: 405 }
            );
          }
          return logoutHandler(request);
        
        case 'user':
          if (request.method !== 'GET') {
            return NextResponse.json(
              { error: 'Method not allowed' },
              { status: 405 }
            );
          }
          return userHandler(request);
        
        case 'refresh':
          if (request.method !== 'POST') {
            return NextResponse.json(
              { error: 'Method not allowed' },
              { status: 405 }
            );
          }
          return refreshHandler(request);
        
        default:
          return NextResponse.json(
            { error: 'Invalid auth action' },
            { status: 404 }
          );
      }
    } catch (error) {
      console.error('Auth handler error:', error);
      
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  };
}

/**
 * Utility functions
 */

function isValidJWT(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    
    // Try to parse the payload
    JSON.parse(
      Buffer.from(parts[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString()
    );
    
    return true;
  } catch {
    return false;
  }
}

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
  } catch {
    return null;
  }
}