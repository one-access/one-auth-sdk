/**
 * Next.js Middleware for OneAuth Route Protection
 * Handles authentication at the edge with cookie-based sessions
 */

import { NextRequest, NextResponse } from 'next/server';
import type { MiddlewareConfig } from '../types/index.js';

interface AuthUser {
  id: string;
  email: string;
  name?: string;
  exp?: number;
  [key: string]: any;
}

export class NextAuthMiddleware {
  private config: Required<MiddlewareConfig>;

  constructor(config: MiddlewareConfig) {
    this.config = {
      protectedPaths: [],
      guestPaths: ['/login', '/register'],
      publicPaths: ['/api/auth', '/auth'],
      redirects: {
        signIn: '/login',
        afterSignIn: '/dashboard',
        afterSignOut: '/',
      },
      apiBasePath: '/api/auth',
      ...config,
    };
  }

  /**
   * Main middleware handler
   */
  async handle(request: NextRequest): Promise<NextResponse> {
    const { pathname } = request.nextUrl;

    // Skip middleware for static files and Next.js internals
    if (this.shouldSkipMiddleware(pathname)) {
      return NextResponse.next();
    }

    // Handle OAuth callback
    if (pathname === `${this.config.apiBasePath}/callback`) {
      return this.handleOAuthCallback(request);
    }

    // Check if route requires authentication
    const requiresAuth = this.requiresAuthentication(pathname);
    const isPublicRoute = this.isPublicRoute(pathname);
    const isGuestRoute = this.isGuestRoute(pathname);

    if (!requiresAuth && !isPublicRoute && !isGuestRoute) {
      // Route is neither explicitly protected nor public - allow
      return NextResponse.next();
    }

    // Get authentication status
    const authResult = await this.getAuthUser(request);

    if (requiresAuth && !authResult.isAuthenticated) {
      // Protected route but not authenticated - redirect to login
      return this.redirectToLogin(request);
    }

    if (isGuestRoute && authResult.isAuthenticated) {
      // Guest route but authenticated - redirect to dashboard
      return this.redirectToDashboard(request);
    }

    // Add auth headers for API routes
    if (pathname.startsWith('/api') && authResult.user) {
      const response = NextResponse.next();
      response.headers.set('x-oneauth-user', JSON.stringify(authResult.user));
      return response;
    }

    return NextResponse.next();
  }

  /**
   * Handle OAuth callback
   */
  private async handleOAuthCallback(request: NextRequest): Promise<NextResponse> {
    const { searchParams } = request.nextUrl;
    const token = searchParams.get('token');
    const error = searchParams.get('error');
    const originalUri = searchParams.get('original_request_uri');

    if (error) {
      // Redirect to login with error
      const loginUrl = new URL(this.config.redirects!.signIn!, request.url);
      loginUrl.searchParams.set('error', error);
      return NextResponse.redirect(loginUrl);
    }

    if (!token) {
      // No token - redirect to login
      return NextResponse.redirect(new URL(this.config.redirects!.signIn!, request.url));
    }

    // Validate token by parsing JWT (basic validation)
    const user = this.parseJWT(token);
    if (!user) {
      const loginUrl = new URL(this.config.redirects!.signIn!, request.url);
      loginUrl.searchParams.set('error', 'invalid_token');
      return NextResponse.redirect(loginUrl);
    }

    // Create response with redirect
    const redirectUrl = originalUri || this.config.redirects!.afterSignIn!;
    const response = NextResponse.redirect(new URL(redirectUrl, request.url));

    // Set secure cookie with token
    this.setAuthCookie(response, token);

    return response;
  }

  /**
   * Get authenticated user from request
   */
  private async getAuthUser(request: NextRequest): Promise<{
    isAuthenticated: boolean;
    user: AuthUser | null;
  }> {
    const token = this.getTokenFromRequest(request);

    if (!token) {
      return { isAuthenticated: false, user: null };
    }

    // Parse and validate JWT token
    const user = this.parseJWT(token);
    if (!user) {
      return { isAuthenticated: false, user: null };
    }

    // Check if token is expired
    if (user.exp && Date.now() >= user.exp * 1000) {
      return { isAuthenticated: false, user: null };
    }

    return { isAuthenticated: true, user };
  }

  /**
   * Extract token from request (cookie or Authorization header)
   */
  private getTokenFromRequest(request: NextRequest): string | null {
    // Try cookie first
    const cookieToken = request.cookies.get('oneauth-token')?.value;
    if (cookieToken) {
      return cookieToken;
    }

    // Try Authorization header
    const authHeader = request.headers.get('authorization');
    if (authHeader?.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }

    return null;
  }

  /**
   * Parse JWT token (basic parsing - server should validate)
   */
  private parseJWT(token: string): AuthUser | null {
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
        exp: payload.exp,
        ...payload,
      };
    } catch {
      return null;
    }
  }

  /**
   * Set authentication cookie
   */
  private setAuthCookie(response: NextResponse, token: string): void {
    const cookieOptions = [
      `oneauth-token=${token}`,
      `Path=/`,
      `Max-Age=${60 * 60 * 24 * 7}`, // 1 week
      `SameSite=lax`,
    ];

    if (process.env.NODE_ENV === 'production') {
      cookieOptions.push('Secure');
    }

    response.headers.set('Set-Cookie', cookieOptions.join('; '));
  }

  /**
   * Check if pathname requires authentication
   */
  private requiresAuthentication(pathname: string): boolean {
    if (!this.config.protectedPaths || this.config.protectedPaths.length === 0) {
      return false;
    }

    return this.matchesPatterns(pathname, this.config.protectedPaths);
  }

  /**
   * Check if pathname is a public route
   */
  private isPublicRoute(pathname: string): boolean {
    return this.matchesPatterns(pathname, this.config.publicPaths || []);
  }

  /**
   * Check if pathname is a guest route
   */
  private isGuestRoute(pathname: string): boolean {
    return this.matchesPatterns(pathname, this.config.guestPaths || []);
  }

  /**
   * Check if pathname matches any of the patterns
   */
  private matchesPatterns(pathname: string, patterns: (string | RegExp)[]): boolean {
    return patterns.some(pattern => {
      if (pattern instanceof RegExp) {
        return pattern.test(pathname);
      }
      if (pattern.endsWith('*')) {
        return pathname.startsWith(pattern.slice(0, -1));
      }
      return pathname === pattern || pathname.startsWith(pattern + '/');
    });
  }

  /**
   * Check if middleware should be skipped
   */
  private shouldSkipMiddleware(pathname: string): boolean {
    return (
      pathname.startsWith('/_next') ||
      pathname.startsWith('/api/_next') ||
      pathname.includes('.') || // Static files
      pathname === '/favicon.ico' ||
      pathname === '/robots.txt' ||
      pathname === '/sitemap.xml'
    );
  }

  /**
   * Redirect to login page
   */
  private redirectToLogin(request: NextRequest): NextResponse {
    const loginUrl = new URL(this.config.redirects!.signIn!, request.url);
    
    // Add return URL for post-login redirect
    if (request.nextUrl.pathname !== this.config.redirects!.signIn!) {
      loginUrl.searchParams.set('returnTo', request.nextUrl.pathname + request.nextUrl.search);
    }

    return NextResponse.redirect(loginUrl);
  }

  /**
   * Redirect to dashboard (or specified page)
   */
  private redirectToDashboard(request: NextRequest): NextResponse {
    const { searchParams } = request.nextUrl;
    const returnTo = searchParams.get('returnTo') || this.config.redirects!.afterSignIn!;
    
    return NextResponse.redirect(new URL(returnTo, request.url));
  }
}

/**
 * Create OneAuth middleware for Next.js
 */
export function createAuthMiddleware(config: MiddlewareConfig) {
  const middleware = new NextAuthMiddleware(config);
  
  return async function authMiddleware(request: NextRequest) {
    return middleware.handle(request);
  };
}

/**
 * Default matcher configuration for middleware
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};